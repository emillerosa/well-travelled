'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { X, Copy, Check, Download, SlidersHorizontal } from 'lucide-react'

const sans  = 'var(--font-inter), system-ui, sans-serif'
const serif = 'var(--font-playfair), Georgia, serif'

export type StickerData = {
  title: string        // e.g. "well travelled" or "Kyoto"
  lines: string[]      // e.g. ["39 countries · 20% of world", "140 check-ins"]
  footer?: string      // e.g. "@emille"
}

type StickerStyle = {
  name: string
  bg: string
  text: string
  muted: string
  transparentBg?: boolean
}

const STYLES: StickerStyle[] = [
  { name: 'Obsidian', bg: '#141414', text: '#F4F4F3', muted: '#8A8A8A' },
  { name: 'Paper',    bg: '#F4F4F3', text: '#111111', muted: '#767676' },
  { name: 'Glass',    bg: 'rgba(20,20,20,0.55)', text: '#FFFFFF', muted: '#C9C9C9', transparentBg: true },
]

const W = 1080
const H = 640

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawSticker(canvas: HTMLCanvasElement, data: StickerData, style: StickerStyle) {
  const ctx = canvas.getContext('2d')!
  canvas.width = W
  canvas.height = H
  ctx.clearRect(0, 0, W, H)

  // Card
  roundRect(ctx, 0, 0, W, H, 48)
  ctx.fillStyle = style.bg
  ctx.fill()

  // Wordmark
  ctx.fillStyle = style.muted
  ctx.font = `500 26px Inter, system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.letterSpacing = '8px'
  ctx.fillText('WELL TRAVELLED', W / 2, 110)
  ctx.letterSpacing = '0px'

  // Title — serif
  ctx.fillStyle = style.text
  ctx.font = `400 110px "Playfair Display", Georgia, serif`
  ctx.fillText(data.title, W / 2, 280)

  // Lines
  ctx.font = `400 40px Inter, system-ui, sans-serif`
  ctx.fillStyle = style.text
  data.lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 380 + i * 62)
  })

  // Footer
  if (data.footer) {
    ctx.fillStyle = style.muted
    ctx.font = `400 30px Inter, system-ui, sans-serif`
    ctx.fillText(data.footer, W / 2, H - 62)
  }
}

type Props = { data: StickerData; onClose: () => void }

export function StickerModal({ data, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [styleIdx, setStyleIdx] = useState(0)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  const render = useCallback(() => {
    if (canvasRef.current) drawSticker(canvasRef.current, data, STYLES[styleIdx])
  }, [data, styleIdx])

  useEffect(() => {
    render()
    // Re-render once fonts are ready so Playfair applies on the canvas
    document.fonts?.ready.then(render)
  }, [render])

  async function copySticker() {
    const canvas = canvasRef.current
    if (!canvas) return
    setCopyError(false)
    try {
      const blob: Blob = await new Promise((res, rej) =>
        canvas.toBlob(b => (b ? res(b) : rej(new Error('no blob'))), 'image/png')
      )
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopyError(true)
    }
  }

  function downloadSticker() {
    const canvas = canvasRef.current
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = 'well-travelled-sticker.png'
    a.click()
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 110,
        backgroundColor: 'rgba(0,0,0,0.55)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '0 20px', backdropFilter: 'blur(6px)',
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          backgroundColor: '#1A1A1A',
          borderRadius: 24, width: '100%', maxWidth: 420,
          padding: '20px 20px 24px',
          boxShadow: '0 12px 48px rgba(0,0,0,0.35)',
          animation: 'wt-fade-in 200ms ease both',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <p style={{ fontFamily: sans, fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8A8A8A', margin: 0 }}>
            Sticker
          </p>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8A8A8A', padding: 4 }} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Sticker preview — checkerboard behind Glass style */}
        <div style={{
          borderRadius: 16, overflow: 'hidden', marginBottom: 16,
          background: STYLES[styleIdx].transparentBg
            ? 'repeating-conic-gradient(#2A2A2A 0% 25%, #222 0% 50%) 0 0 / 24px 24px'
            : 'transparent',
        }}>
          <canvas
            ref={canvasRef}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        {/* Style switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
          <SlidersHorizontal size={14} color="#8A8A8A" style={{ flexShrink: 0 }} />
          <div style={{ display: 'flex', gap: 6, flex: 1 }}>
            {STYLES.map((s, i) => (
              <button
                key={s.name}
                onClick={() => setStyleIdx(i)}
                style={{
                  fontFamily: sans, flex: 1, fontSize: 12,
                  fontWeight: styleIdx === i ? 600 : 400,
                  padding: '8px 0', borderRadius: 999, cursor: 'pointer',
                  border: styleIdx === i ? '1px solid #F4F4F3' : '1px solid #333',
                  backgroundColor: 'transparent',
                  color: styleIdx === i ? '#F4F4F3' : '#8A8A8A',
                  transition: 'color 160ms ease, border-color 160ms ease',
                }}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={copySticker}
            style={{
              fontFamily: sans, flex: 1, fontSize: 14, fontWeight: 600,
              padding: '14px 0', borderRadius: 999, border: 'none', cursor: 'pointer',
              backgroundColor: '#F4F4F3', color: '#111111',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied' : 'Copy sticker'}
          </button>
          <button
            onClick={downloadSticker}
            aria-label="Download sticker"
            style={{
              width: 48, borderRadius: 999, border: '1px solid #333', cursor: 'pointer',
              backgroundColor: 'transparent', color: '#F4F4F3',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Download size={15} />
          </button>
        </div>

        {copyError && (
          <p style={{ fontFamily: sans, fontSize: 12, color: '#C84E3D', margin: '10px 0 0', textAlign: 'center' }}>
            Copy not supported here — use download instead.
          </p>
        )}
        <p style={{ fontFamily: sans, fontSize: 11, color: '#6E6E6E', margin: '12px 0 0', textAlign: 'center' }}>
          Paste it on your Instagram story
        </p>
      </div>
    </div>
  )
}
