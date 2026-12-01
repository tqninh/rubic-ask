import type { CubeFaces, FaceGrid, FaceId, StickerColor } from '../types/cube'
import { FACE_ORDER } from '../types/cube'

/**
 * Map sticker colors → cubejs facelet letters (U/R/F/D/L/B) using center colors.
 * cubejs expects 54 chars in order U, R, F, D, L, B.
 */
export function facesToFaceletString(faces: CubeFaces): string {
  const colorToFace = buildColorToFaceMap(faces)
  let out = ''
  for (const face of FACE_ORDER) {
    for (const sticker of faces[face]) {
      const letter = colorToFace[sticker]
      if (!letter) {
        throw new Error(
          `Không xác định được mặt cho màu ${sticker}. Kiểm tra lại màu tâm các mặt.`,
        )
      }
      out += letter
    }
  }
  return out
}

export function buildColorToFaceMap(
  faces: CubeFaces,
): Partial<Record<StickerColor, FaceId>> {
  const map: Partial<Record<StickerColor, FaceId>> = {}
  for (const face of FACE_ORDER) {
    const center = faces[face][4]
    map[center] = face
  }
  return map
}

/** Solved Western cube face colors for demo / reference */
export function solvedWesternFaces(): CubeFaces {
  const fill = (c: StickerColor): FaceGrid => Array(9).fill(c) as FaceGrid
  return {
    U: fill('W'),
    D: fill('Y'),
    F: fill('G'),
    B: fill('B'),
    L: fill('O'),
    R: fill('R'),
  }
}

/**
 * Apply a move sequence to face colors (for syncing 3D state).
 * Uses cubejs under the hood via facelet round-trip in solve module when needed.
 */
export function cloneFaces(faces: CubeFaces): CubeFaces {
  return {
    U: [...faces.U] as FaceGrid,
    D: [...faces.D] as FaceGrid,
    F: [...faces.F] as FaceGrid,
    B: [...faces.B] as FaceGrid,
    L: [...faces.L] as FaceGrid,
    R: [...faces.R] as FaceGrid,
  }
}
