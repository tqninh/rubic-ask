import type { StickerColor } from '../types/cube'
import { COLOR_HEX } from '../types/cube'

/** RGB of Western sticker colors used for nearest-color matching */
export const COLOR_RGB: Record<StickerColor, [number, number, number]> = {
  W: [244, 246, 248],
  Y: [245, 213, 71],
  R: [214, 69, 69],
  O: [232, 136, 58],
  B: [47, 111, 237],
  G: [47, 158, 91],
}

function rgbToXyz(r: number, g: number, b: number): [number, number, number] {
  let sr = r / 255
  let sg = g / 255
  let sb = b / 255
  sr = sr > 0.04045 ? ((sr + 0.055) / 1.055) ** 2.4 : sr / 12.92
  sg = sg > 0.04045 ? ((sg + 0.055) / 1.055) ** 2.4 : sg / 12.92
  sb = sb > 0.04045 ? ((sb + 0.055) / 1.055) ** 2.4 : sb / 12.92
  const x = (sr * 0.4124 + sg * 0.3576 + sb * 0.1805) / 0.95047
  const y = (sr * 0.2126 + sg * 0.7152 + sb * 0.0722) / 1.0
  const z = (sr * 0.0193 + sg * 0.1192 + sb * 0.9505) / 1.08883
  return [x, y, z]
}

function fLab(t: number): number {
  return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116
}

function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  const [x, y, z] = rgbToXyz(r, g, b)
  const fx = fLab(x)
  const fy = fLab(y)
  const fz = fLab(z)
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]
}

function labDistance(
  a: [number, number, number],
  b: [number, number, number],
): number {
  const dl = a[0] - b[0]
  const da = a[1] - b[1]
  const db = a[2] - b[2]
  return Math.sqrt(dl * dl + da * da + db * db)
}

const LAB_TARGETS: Record<StickerColor, [number, number, number]> = {
  W: rgbToLab(...COLOR_RGB.W),
  Y: rgbToLab(...COLOR_RGB.Y),
  R: rgbToLab(...COLOR_RGB.R),
  O: rgbToLab(...COLOR_RGB.O),
  B: rgbToLab(...COLOR_RGB.B),
  G: rgbToLab(...COLOR_RGB.G),
}

/** Map sampled RGB to nearest Western sticker color (Lab distance). */
export function nearestStickerColor(
  r: number,
  g: number,
  b: number,
): StickerColor {
  const lab = rgbToLab(r, g, b)
  let best: StickerColor = 'W'
  let bestDist = Infinity
  for (const color of Object.keys(LAB_TARGETS) as StickerColor[]) {
    const d = labDistance(lab, LAB_TARGETS[color])
    if (d < bestDist) {
      bestDist = d
      best = color
    }
  }
  return best
}

export function hexFor(color: StickerColor): string {
  return COLOR_HEX[color]
}
