import { useEffect, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from '@react-three/rapier'
import * as THREE from 'three'
import { useCardTexture } from './texture'
import {
  anchorHeight,
  attach,
  bottomPadding,
  cardSize,
  halfHeight,
  halfWidth,
  minimumFrameWidth,
  segmentLength,
  sidePadding,
  suspension,
} from './layout'
type Body = RefObject<RapierRigidBody>
type Props = {
  dark: boolean
  visible: boolean
  onReady: () => void
  onFailure: () => void
}
const restY = suspension[3] - attach
const artScale = (2 * halfHeight) / cardSize.height
const slotY = halfHeight - 15.5 * artScale
// Punch the opening in the backing at the same coordinates as the printed face.
const backing = new THREE.Shape()
const radius = cardSize.radius * artScale
const cx = halfWidth - radius
const cy = halfHeight - radius
backing.absarc(cx, -cy, radius, -Math.PI / 2, 0, false)
backing.absarc(cx, cy, radius, 0, Math.PI / 2, false)
backing.absarc(-cx, cy, radius, Math.PI / 2, Math.PI, false)
backing.absarc(-cx, -cy, radius, Math.PI, 1.5 * Math.PI, false)
backing.closePath()
const slot = new THREE.Path()
const slotRadius = 3.5 * artScale
const slotEnd = 20.5 * artScale
slot.absarc(slotEnd, slotY, slotRadius, -Math.PI / 2, Math.PI / 2, false)
slot.absarc(-slotEnd, slotY, slotRadius, Math.PI / 2, 3 * Math.PI / 2, false)
slot.closePath()
backing.holes.push(slot)
const material = {
  linearDamping: 1.5,
  angularDamping: 2.8,
  colliders: false as const,
}
function linkPosition(body: Body) {
  const v = body.current.translation()
  return new THREE.Vector3(v.x, v.y, v.z)
}
function Strap({ points, dark }: { points: THREE.Vector3[]; dark: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!)
  // A flat woven ribbon follows the same points as the rope constraints.
  const [geometry] = useState(() => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(26 * 3), 3),
    )
    geometry.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute(
        Array.from({ length: 13 }, (_, i) => [0, i / 12, 1, i / 12]).flat(),
        2,
      ),
    )
    const indices = []
    for (let i = 0; i < 12; i++) {
      const j = i * 2
      indices.push(j, j + 1, j + 2, j + 2, j + 1, j + 3)
    }
    geometry.setIndex(indices)
    return geometry
  })
  useEffect(() => () => geometry.dispose(), [geometry])
  const weave = useState(() => {
    const data = new Uint8Array(16 * 16 * 4)
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const shade = x === 0 || x === 15 ? 44 : (x + y) % 5 === 0 ? 85 : 55
        data.set([shade, shade, shade - 3, 255], (y * 16 + x) * 4)
      }
    const map = new THREE.DataTexture(data, 16, 16)
    map.wrapT = THREE.RepeatWrapping
    map.repeat.y = 12
    map.colorSpace = THREE.SRGBColorSpace
    map.needsUpdate = true
    return map
  })[0]
  useEffect(() => () => weave.dispose(), [weave])
  useFrame(() => {
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
    const vertices = geometry.getAttribute('position')
    for (let i = 0; i <= 12; i++) {
      const pt = curve.getPoint(i / 12),
        t = curve.getTangent(i / 12)
      const side = new THREE.Vector3(t.y, -t.x, 0)
        .normalize()
        .multiplyScalar(0.078)
      vertices.setXYZ(i * 2, pt.x - side.x, pt.y - side.y, pt.z)
      vertices.setXYZ(i * 2 + 1, pt.x + side.x, pt.y + side.y, pt.z)
    }
    vertices.needsUpdate = true
  })
  return (
    <mesh ref={mesh} geometry={geometry} frustumCulled={false}>
      <meshBasicMaterial
        map={weave}
        color={dark ? '#ffffff' : '#ccccbf'}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
function Rig({
  dark,
  hit,
  onReady,
  onFailure,
  visible,
}: Props & { hit: RefObject<HTMLDivElement | null> }) {
  const anchor = useRef<RapierRigidBody>(null!),
    a = useRef<RapierRigidBody>(null!),
    b = useRef<RapierRigidBody>(null!),
    end = useRef<RapierRigidBody>(null!),
    card = useRef<RapierRigidBody>(null!)
  useRopeJoint(anchor, a, [[0, 0, 0], [0, 0, 0], segmentLength])
  useRopeJoint(a, b, [[0, 0, 0], [0, 0, 0], segmentLength])
  useRopeJoint(b, end, [[0, 0, 0], [0, 0, 0], segmentLength])
  useSphericalJoint(end, card, [
    [0, 0, 0],
    [0, attach, 0],
  ])
  const [points] = useState(() =>
    suspension.map((y) => new THREE.Vector3(0, y, 0)),
  )
  const { camera, size, gl } = useThree()
  const texture = useCardTexture(gl.domElement, dark, onFailure)
  const dragging = useRef(false)
  const target = useRef(new THREE.Vector3())
  const ready = useRef(false)
  const sustainedSlow = useRef(0)
  useEffect(() => {
    const canvas = gl.domElement
    const lost = (event: Event) => {
      event.preventDefault()
      onFailure()
    }
    canvas.addEventListener('webglcontextlost', lost)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [gl, onFailure])
  useEffect(() => {
    if (!visible || !hit.current || !texture) return
    const node = hit.current,
      parent = node.parentElement!
    const offset = new THREE.Vector3()
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const ray = new THREE.Raycaster()
    function world(e: PointerEvent) {
      const r = parent.getBoundingClientRect()
      ray.setFromCamera(
        new THREE.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          1 - ((e.clientY - r.top) / r.height) * 2,
        ),
        camera,
      )
      const point = new THREE.Vector3()
      ray.ray.intersectPlane(plane, point)
      return point
    }
    function move(e: PointerEvent) {
      if (!dragging.current || !node.hasPointerCapture(e.pointerId)) return
      target.current.copy(world(e)).sub(offset)
      target.current.x = THREE.MathUtils.clamp(target.current.x, -1.12, 1.12)
      // Leave room above the grab target for a rotated corner and spring overshoot.
      const maxLift = anchorHeight - Math.hypot(halfHeight, halfWidth) - 0.6
      target.current.y = THREE.MathUtils.clamp(target.current.y, restY - 0.2, maxLift)
      target.current.z = 0
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return
      node.setPointerCapture(e.pointerId)
      dragging.current = true
      node.dataset.dragging = 'true'
      target.current.copy(linkPosition(card))
      offset.copy(world(e)).sub(target.current)
      card.current.wakeUp()
    }
    function release() {
      dragging.current = false
      delete node.dataset.dragging
    }
    node.addEventListener('pointerdown', down)
    node.addEventListener('pointermove', move)
    node.addEventListener('pointerup', release)
    node.addEventListener('lostpointercapture', release)
    node.addEventListener('pointercancel', release)
    return () => {
      release()
      node.removeEventListener('pointerdown', down)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerup', release)
      node.removeEventListener('lostpointercapture', release)
      node.removeEventListener('pointercancel', release)
    }
  }, [hit, camera, texture, visible])
  useFrame((_, dt) => {
    if (!card.current || !visible) return
    const pos = linkPosition(card),
      rot = card.current.rotation()
    const q = new THREE.Quaternion(rot.x, rot.y, rot.z, rot.w)
    const twist = new THREE.Euler().setFromQuaternion(q).z
    if (dragging.current) {
      // A damped spring pulls the real body, preserving release velocity.
      const vel = card.current.linvel()
      const force = target.current
        .clone()
        .sub(pos)
        .multiplyScalar(90)
        .sub(new THREE.Vector3(vel.x, vel.y, vel.z).multiplyScalar(12))
      card.current.applyImpulse(
        force.clampLength(0, 32).multiplyScalar(Math.min(dt, 1 / 30)),
        true,
      )
    }
    ;[anchor, a, b].forEach((body, i) => points[i].copy(linkPosition(body)))
    points[3].set(0, attach, 0).applyQuaternion(q).add(pos)
    // Keep the suspension point on the navbar while fitting the rotated card
    // and strap into the space reserved for them. Ease back to resting zoom.
    if (camera instanceof THREE.OrthographicCamera) {
      const sin = Math.abs(Math.sin(twist)), cos = Math.abs(Math.cos(twist))
      const reachX = Math.max(Math.abs(pos.x) + halfWidth * cos + halfHeight * sin, 3 * segmentLength + 0.08)
      const drop = anchorHeight - pos.y + halfHeight * cos + halfWidth * sin
      const fit = Math.min(
        size.width / Math.max(minimumFrameWidth, 2 * reachX + sidePadding),
        size.height / Math.max(3.65, drop + bottomPadding),
      )
      camera.zoom = ready.current ? Math.min(fit, THREE.MathUtils.damp(camera.zoom, fit, 4, dt)) : fit
      camera.position.y = anchorHeight - size.height / (2 * camera.zoom)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }
    if (hit.current) {
      const center = pos.clone().project(camera)
      const scale =
        (size.height /
          ((camera as THREE.OrthographicCamera).top -
            (camera as THREE.OrthographicCamera).bottom)) *
        (camera as THREE.OrthographicCamera).zoom
      Object.assign(hit.current.style, {
        width: halfWidth * 2 * scale + 'px',
        height: halfHeight * 2 * scale + 'px',
        left: ((center.x + 1) * size.width) / 2 + 'px',
        top: ((1 - center.y) * size.height) / 2 + 'px',
        transform: 'translate(-50%,-50%) rotate(' + -twist + 'rad)',
      })
    }
    if (texture && !ready.current) {
      ready.current = true
      onReady()
    }
    if (ready.current) {
      sustainedSlow.current = dt > 0.12 ? sustainedSlow.current + 1 : 0
      if (sustainedSlow.current > 25) onFailure()
    }
  })
  return (
    <>
      <RigidBody
        ref={anchor}
        type="fixed"
        colliders={false}
        position={[0, anchorHeight, 0]}
      >
        <CuboidCollider args={[4, 0.1, 0.4]} position={[0, -0.12, 0]} />
      </RigidBody>
      {[a, b, end].map((r, i) => (
        <RigidBody
          ref={r}
          key={i}
          {...material}
          enabledTranslations={[true, true, false]}
          position={[0, suspension[i + 1], 0]}
        >
          <BallCollider args={[0.045]} mass={0.055} sensor />
        </RigidBody>
      ))}
      <RigidBody
        ref={card}
        {...material}
        enabledTranslations={[true, true, false]}
        enabledRotations={[false, false, true]}
        position={[0, restY, 0]}
      >
        <CuboidCollider args={[halfWidth, halfHeight, 0.027]} mass={0.8} />
        <mesh position={[0, 0, -0.024]}>
          <extrudeGeometry args={[backing, { depth: 0.048, bevelEnabled: false, curveSegments: 8 }]} />
          <meshStandardMaterial color={dark ? '#9a9c91' : '#d7d6cb'} />
        </mesh>
        {texture && (
          <mesh position={[0, 0, 0.026]}>
            <planeGeometry args={[halfWidth * 2, halfHeight * 2]} />
            <meshBasicMaterial map={texture} alphaTest={0.5} toneMapped={false} />
          </mesh>
        )}
        {/* The strap folds over a pin. The tilted wire loop passes through
            the printed slot and returns behind the badge. */}
        <mesh position={[0, attach, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.026, 0.026, 0.19, 12]} />
          <meshStandardMaterial color="#bbbbaf" metalness={0.52} roughness={0.28} />
        </mesh>
        <mesh position={[0, (attach + slotY) / 2, 0]} rotation={[0, 0.92, 0]}
          scale={[0.077, (attach - slotY) / 2, 0.077]}>
          <torusGeometry args={[1, 0.13, 12, 40]} />
          <meshStandardMaterial color="#c1c3b7" metalness={0.55} roughness={0.24} />
        </mesh>
      </RigidBody>
      <Strap points={points} dark={dark} />
    </>
  )
}
export default function Scene(props: Props) {
  const hit = useRef<HTMLDivElement>(null)
  return (
    <div className="live-scene" aria-hidden="true">
      <Canvas
        orthographic
        camera={{
          position: [0, 0, 7],
          rotation: [0, 0, 0],
          zoom: 90,
          near: 0.1,
          far: 20,
        }}
        dpr={[1, 2]}
        frameloop={props.visible ? 'always' : 'never'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={props.dark ? 1.8 : 2} />
        <directionalLight position={[-3, 4, 5]} intensity={2} />
        <Physics
          gravity={[0, -13, 0]}
          paused={!props.visible}
          timeStep={1 / 60}
        >
          <Rig {...props} hit={hit} />
        </Physics>
      </Canvas>
      <div ref={hit} className="drag-area" />
    </div>
  )
}
