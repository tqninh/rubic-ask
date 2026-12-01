import type { FaceGrid, StickerColor } from '../types/cube'
import { nearestStickerColor } from './colors'

/**
 * Sample a 3×3 sticker grid from an image.
 * Samples a small average patch around each cell center to reduce noise.
 */
export async function detectFaceColors(imageSrc: string): Promise<FaceGrid> {
  const img = await loadImage(imageSrc)
  const canvas = document.createElement('canvas')
  const size = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height)
  // Crop to centered square
  const sx = ((img.naturalWidth || img.width) - size) / 2
  const sy = ((img.naturalHeight || img.height) - size) / 2
  canvas.width = 300
  canvas.height = 300
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) {
    throw new Error('Không tạo được canvas để nhận diện màu.')
  }
  ctx.drawImage(img, sx, sy, size, size, 0, 0, 300, 300)

  const grid: StickerColor[] = []
  const cell = 100
  const patch = 18 // half-size of sample window

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const cx = col * cell + cell / 2
      const cy = row * cell + cell / 2
      const { r, g, b } = averagePatch(ctx, cx, cy, patch)
      grid.push(nearestStickerColor(r, g, b))
    }
  }
  return grid as FaceGrid
}

function averagePatch(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  half: number,
): { r: number; g: number; b: number } {
  const x0 = Math.max(0, Math.floor(cx - half))
  const y0 = Math.max(0, Math.floor(cy - half))
  const x1 = Math.min(ctx.canvas.width, Math.ceil(cx + half))
  const y1 = Math.min(ctx.canvas.height, Math.ceil(cy + half))
  const w = x1 - x0
  const h = y1 - y0
  const data = ctx.getImageData(x0, y0, w, h).data
  let r = 0
  let g = 0
  let b = 0
  let n = 0
  for (let i = 0; i < data.length; i += 4) {
    // Skip near-black / near-transparent noise lightly
    const a = data[i + 3]
    if (a < 20) continue
    r += data[i]
    g += data[i + 1]
    b += data[i + 2]
    n++
  }
  if (n === 0) return { r: 128, g: 128, b: 128 }
  return { r: r / n, g: g / n, b: b / n }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Không tải được ảnh.'))
    img.src = src
  })
}
