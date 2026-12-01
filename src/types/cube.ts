/** Western Rubik color ids */
export type StickerColor = 'W' | 'Y' | 'R' | 'O' | 'B' | 'G'

/** Face positions in standard cube notation */
export type FaceId = 'U' | 'D' | 'F' | 'B' | 'L' | 'R'

export type FaceGrid = StickerColor[] // length 9, row-major

export type CubeFaces = Record<FaceId, FaceGrid>

export type FaceImageMap = Partial<Record<FaceId, string>> // object URLs / data URLs

export type AppStep = 'capture' | 'confirm' | 'solve'

export type MoveNotation = string // e.g. "R", "U'", "F2"

export interface ValidationResult {
  ok: boolean
  errors: string[]
}

export interface FaceMeta {
  id: FaceId
  labelVi: string
  shortLabel: string
  /** Orientation tip shown while capturing this face */
  tip: string
}

export const FACE_ORDER: FaceId[] = ['U', 'R', 'F', 'D', 'L', 'B']

export const FACE_META: Record<FaceId, FaceMeta> = {
  U: {
    id: 'U',
    labelVi: 'Mặt trên (U)',
    shortLabel: 'U',
    tip: 'Giữ mặt trắng (hoặc tâm trên) hướng lên. Cạnh gần bạn là mặt trước (F).',
  },
  D: {
    id: 'D',
    labelVi: 'Mặt dưới (D)',
    shortLabel: 'D',
    tip: 'Lật khối để mặt dưới hướng ra camera. Giữ cạnh gần bạn khớp với mặt trước (F).',
  },
  F: {
    id: 'F',
    labelVi: 'Mặt trước (F)',
    shortLabel: 'F',
    tip: 'Giữ mặt trên ở phía trên khung hình. Chụp mặt bạn đang nhìn.',
  },
  B: {
    id: 'B',
    labelVi: 'Mặt sau (B)',
    shortLabel: 'B',
    tip: 'Xoay khối 180° quanh trục đứng. Mặt trên vẫn ở phía trên khung hình.',
  },
  L: {
    id: 'L',
    labelVi: 'Mặt trái (L)',
    shortLabel: 'L',
    tip: 'Xoay khối để mặt trái hướng ra camera. Mặt trên vẫn ở phía trên.',
  },
  R: {
    id: 'R',
    labelVi: 'Mặt phải (R)',
    shortLabel: 'R',
    tip: 'Xoay khối để mặt phải hướng ra camera. Mặt trên vẫn ở phía trên.',
  },
}

export const COLOR_LABELS: Record<StickerColor, string> = {
  W: 'Trắng',
  Y: 'Vàng',
  R: 'Đỏ',
  O: 'Cam',
  B: 'Xanh dương',
  G: 'Xanh lá',
}

export const COLOR_HEX: Record<StickerColor, string> = {
  W: '#f4f6f8',
  Y: '#f5d547',
  R: '#d64545',
  O: '#e8883a',
  B: '#2f6fed',
  G: '#2f9e5b',
}

export const ALL_COLORS: StickerColor[] = ['W', 'Y', 'R', 'O', 'B', 'G']

export function emptyFace(color: StickerColor = 'W'): FaceGrid {
  return Array(9).fill(color) as FaceGrid
}

export function createEmptyCube(): CubeFaces {
  return {
    U: emptyFace('W'),
    D: emptyFace('Y'),
    F: emptyFace('G'),
    B: emptyFace('B'),
    L: emptyFace('O'),
    R: emptyFace('R'),
  }
}
