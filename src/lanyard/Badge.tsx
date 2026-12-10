import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Face } from './Face'
import { fallbackPlacement } from './layout'
const Scene = lazy(() => import('./Scene'))
class Boundary extends Component<
  { children: ReactNode; fallback: () => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.fallback()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export function Badge({ dark }: { dark: boolean }) {
  const frame = useRef<HTMLDivElement>(null)
  const [eligible, setEligible] = useState(false)
  const [visible, setVisible] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const [manualStart, setManualStart] = useState(false)
  const [started, setStarted] = useState(false)
  const showCard = useCallback(() => setReady(true), [])
  const showFallback = useCallback(() => setFailed(true), [])
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const compact = matchMedia('(pointer: coarse), (max-width: 630px)')
    let onScreen = false
    const refresh = () => {
      const canSeeCard = onScreen && !document.hidden
      setEligible(!media.matches)
      setManualStart(compact.matches)
      if (media.matches) setReady(false)
      setVisible(canSeeCard)
      if (canSeeCard && !media.matches && !compact.matches) setStarted(true)
    }
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      refresh()
    })
    observer.observe(frame.current!)
    media.addEventListener('change', refresh)
    compact.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    refresh()
    return () => {
      observer.disconnect()
      media.removeEventListener('change', refresh)
      compact.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  const live = eligible && started && !failed
  const active = live && ready
  return (
    <figure
      className="badge-frame"
      ref={frame}
      aria-label="Suspended student identification card"
    >
      <div className="badge-stage" style={fallbackPlacement as CSSProperties}>
        <div
          aria-hidden="true"
          className={'still-badge' + (active ? ' concealed' : '')}
        >
          <div className="still-strap" />
          <div className="still-clip" />
          <Face dark={dark} />
        </div>
        {manualStart && eligible && !started && (
          <button className="activate-card" aria-label="Try the 3D card" onClick={() => setStarted(true)} />
        )}
        {live && (
          <Boundary fallback={showFallback}>
            <Suspense fallback={null}>
              <Scene
                dark={dark}
                visible={visible}
                onReady={showCard}
                onFailure={showFallback}
              />
            </Suspense>
          </Boundary>
        )}
      </div>
    </figure>
  )
}
