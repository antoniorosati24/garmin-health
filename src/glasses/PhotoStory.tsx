import { useEffect, useMemo, useState } from 'react'
import { photoChapters, photoSrc, photoSrcSet, type PhotoCallout, type PhotoChapter } from './photos'

type Rect = { left: number; top: number; width: number; height: number }

function transformRect(rect: Rect, paneW: number, paneH: number, scale: number, shift: number): Rect {
  const cx = paneW / 2
  const cy = paneH / 2
  return {
    left: cx + (rect.left - cx) * scale,
    top: cy + (rect.top - cy) * scale + shift,
    width: rect.width * scale,
    height: rect.height * scale,
  }
}

function fittedRect(paneW: number, paneH: number, fit: PhotoChapter['fit']): Rect {
  const imageRatio = 1280 / 720
  const paneRatio = paneW / Math.max(paneH, 1)
  const cover = fit === 'cover'
  const fillHeight = cover ? paneRatio < imageRatio : paneRatio > imageRatio
  if (fillHeight) {
    const height = paneH
    const width = height * imageRatio
    return { left: (paneW - width) / 2, top: 0, width, height }
  }
  const width = paneW
  const height = width / imageRatio
  return { left: 0, top: (paneH - height) / 2, width, height }
}

function PhotoPicture({ chapter, eager }: { chapter: PhotoChapter; eager: boolean }) {
  return (
    <picture>
      <source type="image/avif" srcSet={photoSrcSet(chapter.image, 'avif')} sizes="(min-width: 980px) 62vw, 100vw" />
      <source type="image/webp" srcSet={photoSrcSet(chapter.image, 'webp')} sizes="(min-width: 980px) 62vw, 100vw" />
      <img
        src={photoSrc(chapter.image, 1280, 'webp')}
        alt={chapter.alt}
        width={1280}
        height={720}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
      />
    </picture>
  )
}

function LiveHud({ rect }: { rect: Rect }) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setTick((value) => value + 1), 1100)
    return () => window.clearInterval(id)
  }, [])
  const hr = 145 + (tick % 5)
  const pace = `4:${50 + (tick % 5)}`
  return (
    <div
      className="photo-live-hud"
      style={{
        left: rect.left + rect.width * 0.312,
        top: rect.top + rect.height * 0.274,
        width: rect.width * 0.328,
        height: rect.height * 0.392,
      }}
      aria-live="polite"
    >
      <span className="hud-hr"><i aria-hidden="true">♥</i>{hr}</span>
      <span>{pace} /km</span>
    </div>
  )
}

function PhotoCallouts({
  callouts,
  rect,
  pane,
  compact,
}: {
  callouts: PhotoCallout[]
  rect: Rect
  pane: { width: number; height: number }
  compact: boolean
}) {
  const items = useMemo(() => {
    const placed = callouts.map((callout) => ({
      ...callout,
      px: rect.left + callout.x * rect.width,
      py: rect.top + callout.y * rect.height,
    }))
    const order = { left: 0, right: 0 }
    return placed.map((item) => {
      const index = order[item.side]
      order[item.side] += 1
      return { ...item, index }
    })
  }, [callouts, rect])

  if (!pane.width || !pane.height || !items.length) return null
  const dense = compact && items.length > 2
  const top0 = dense ? 18 : 16
  const step = dense ? 32 : 68
  const lineOffset = dense ? 12 : 22

  return (
    <>
      <svg className="callout-layer" viewBox={`0 0 ${pane.width} ${pane.height}`} aria-hidden="true">
        {items.map((item) => {
          const labelX = item.side === 'left' ? 16 : pane.width - 16
          const labelY = top0 + lineOffset + item.index * step
          const elbowX = item.side === 'left' ? Math.min(item.px - 10, pane.width * 0.3) : Math.max(item.px + 10, pane.width * 0.7)
          return (
            <g key={`${item.label}-${item.x}-${item.y}`}>
              <polyline points={`${labelX},${labelY} ${elbowX},${labelY} ${item.px},${item.py}`} />
              <circle cx={item.px} cy={item.py} r="3.2" />
            </g>
          )
        })}
      </svg>
      <div className="callout-labels photo-callout-labels">
        {items.map((item) => (
          <div
            className={`callout-label ${item.side}${dense ? ' is-dense' : ''}`}
            key={`${item.label}-${item.x}-${item.y}`}
            style={{ top: `${top0 + item.index * step}px` }}
          >
            <strong>{item.label}</strong>
            {dense ? null : <span>{item.detail}</span>}
          </div>
        ))}
      </div>
    </>
  )
}

export function PhotoStory({
  step,
  progress,
  compact,
}: {
  step: number
  progress: number
  compact: boolean
}) {
  const chapter = photoChapters[Math.min(step, photoChapters.length - 1)]
  const next = photoChapters[step + 1]
  const [pane, setPane] = useState({ width: 0, height: 0 })
  const [node, setNode] = useState<HTMLDivElement | null>(null)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduceMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!node) return
    const update = () => setPane({ width: node.clientWidth, height: node.clientHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [node])

  useEffect(() => {
    const upcoming = photoChapters[step + 1]
    if (!upcoming) return
    const image = new Image()
    image.src = photoSrc(upcoming.image, compact ? 640 : 1280, 'webp')
  }, [compact, step])

  const fade = next && !reduceMotion ? Math.max(0, (progress - 0.62) / 0.38) : 0
  const scale = reduceMotion ? 1 : 1.035 - progress * 0.02
  const shift = reduceMotion ? 0 : (progress - 0.5) * -8
  const rect = transformRect(fittedRect(pane.width || 1, pane.height || 1, chapter.fit), pane.width || 1, pane.height || 1, scale, shift)

  return (
    <div className={`story-canvas-pane photo-pane is-story ${chapter.fit === 'cover' ? 'is-cover' : ''}`} ref={setNode}>
      <div className="photo-stage" style={{ transform: `translate3d(0, ${shift}px, 0) scale(${scale})` }}>
        <div className="photo-frame" style={{ opacity: 1 - fade }}>
          <PhotoPicture chapter={chapter} eager={step <= 1} />
        </div>
        {next ? (
          <div className="photo-frame photo-frame-next" style={{ opacity: fade }}>
            <PhotoPicture chapter={next} eager={step === 0} />
          </div>
        ) : null}
      </div>
      {fade < 0.4 && pane.width ? <PhotoCallouts callouts={chapter.callouts} rect={rect} pane={pane} compact={compact} /> : null}
      {chapter.hud && fade < 0.4 && pane.width ? <LiveHud rect={rect} /> : null}
      <p className="story-progress">{String(step + 1).padStart(2, '0')} / {String(photoChapters.length).padStart(2, '0')}</p>
    </div>
  )
}
