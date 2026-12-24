import { useEffect, useRef } from 'react'
import type { Effect } from './scene'

type Props = { effect: Effect; density: number; wind: number; paused: boolean }

// Pontos reproduzíveis no primeiro quadro e em redimensionamentos.
function seed(n: number) {
  const value = Math.sin(n * 53.247) * 19331.73
  return value - Math.floor(value)
}
function wrap(value: number, size: number) {
  return ((value % size) + size) % size
}

export default function Particles({ effect, density, wind, paused }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const elapsed = useRef(0)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const stars = effect === 'stars'
    const snow = effect === 'snow'
    let width = 0,
      height = 0,
      frame = 0,
      last = 0
    let points: { x: number; y: number; z: number; phase: number }[] = []
    function draw(context: CanvasRenderingContext2D) {
      const time = elapsed.current
      context.clearRect(0, 0, width, height)
      context.strokeStyle = '#d2eaff'
      context.fillStyle = '#f7fbff'
      context.lineCap = 'round'
      for (const p of points) {
        const depth = 0.35 + 0.65 * p.z
        if (stars) {
          context.globalAlpha =
            0.24 + depth * (0.43 + 0.25 * Math.sin(p.phase + time * 1.4))
          context.beginPath()
          context.arc(p.x, p.y * 0.58, depth * 1.55, 0, 2 * Math.PI)
          context.fill()
          continue
        }
        const fall = (snow ? 68 : 710) * depth
        const sideways = wind * (snow ? 1.3 : 3.4) * depth
        const x =
          wrap(
            p.x + time * sideways + (snow ? 16 * Math.sin(time + p.phase) : 0),
            width + 32,
          ) - 16
        const y = wrap(p.y + time * fall, height + 48) - 24
        context.globalAlpha = (snow ? 0.9 : 0.58) * depth
        context.beginPath()
        if (snow) {
          context.arc(x, y, depth * 3.2, 0, Math.PI * 2)
          context.fill()
        } else {
          context.lineWidth = 0.45 + depth
          context.moveTo(x, y)
          context.lineTo(x + sideways * 0.029, y + fall * 0.029)
          context.stroke()
        }
      }
    }
    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.round(
        Math.min(520, Math.max(120, (width * height) / 2300)) * density,
      )
      points = Array.from({ length: count }, (_, i) => ({
        x: seed(i * 4 + 1) * width,
        y: seed(i * 4 + 2) * height,
        z: seed(i * 4 + 3),
        phase: seed(i * 4 + 4) * 2 * Math.PI,
      }))
      draw(ctx)
    }
    const tick = (stamp: number) => {
      if (!last) last = stamp
      if (stamp - last >= 32) {
        elapsed.current += Math.min(stamp - last, 80) / 1000
        last = stamp
        draw(ctx)
      }
      frame = requestAnimationFrame(tick)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    if (!paused) frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [effect, density, wind, paused])
  return <canvas ref={ref} className="particles" data-effect={effect} />
}
