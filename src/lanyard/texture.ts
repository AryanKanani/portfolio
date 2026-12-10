import { useEffect, useState } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { cardSize } from './layout'
const textureScale = 4
export function useCardTexture(
  canvas: HTMLCanvasElement,
  dark: boolean,
  onFailure: () => void,
) {
  const [texture, setTexture] = useState<CanvasTexture | null>(null)
  useEffect(() => {
    let cancelled = false
    let result: CanvasTexture | undefined
    const face = canvas
      .closest('.badge-stage')
      ?.querySelector('.still-badge>svg')
    if (!face) {
      onFailure()
      return
    }
    const image = new Image()
    async function paint() {
      const svg = face!.cloneNode(true) as SVGSVGElement
      // Decode the artwork at texture resolution so the browser rasterizes the
      // lettering and thin lines at full detail before drawing to the canvas.
      const width = cardSize.width * textureScale
      const height = cardSize.height * textureScale
      svg.setAttribute('width', String(width))
      svg.setAttribute('height', String(height))
      const photo = svg.querySelector('image')
      if (photo) {
        const response = await fetch(photo.getAttribute('href')!)
        if (!response.ok) throw Error('Card photograph unavailable')
        const reader = new FileReader()
        const data = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = reject
          response
            .blob()
            .then((blob) => reader.readAsDataURL(blob))
            .catch(reject)
        })
        photo.setAttribute('href', data)
      }
      image.src =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(new XMLSerializer().serializeToString(svg))
      await image.decode()
      if (cancelled) return
      const surface = document.createElement('canvas')
      surface.width = width
      surface.height = height
      const context = surface.getContext('2d')
      if (!context) throw Error('Canvas unavailable')
      context.drawImage(image, 0, 0, surface.width, surface.height)
      result = new CanvasTexture(surface)
      result.colorSpace = SRGBColorSpace
      setTexture(result)
    }
    paint().catch(() => {
      if (!cancelled) onFailure()
    })
    return () => {
      cancelled = true
      result?.dispose()
    }
  }, [canvas, dark, onFailure])
  return texture
}
