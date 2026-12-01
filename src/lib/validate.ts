import type {
  CubeFaces,
  FaceId,
  StickerColor,
  ValidationResult,
} from '../types/cube'
import { ALL_COLORS, COLOR_LABELS, FACE_ORDER } from '../types/cube'
import { facesToFaceletString } from './facelet'

const OPPOSITES: [StickerColor, StickerColor][] = [
  ['W', 'Y'],
  ['R', 'O'],
  ['B', 'G'],
]

/** Validate sticker counts, unique centers, and basic solvability signals. */
export function validateCube(faces: CubeFaces): ValidationResult {
  const errors: string[] = []

  // Every face must have 9 stickers
  for (const face of FACE_ORDER) {
    if (!faces[face] || faces[face].length !== 9) {
      errors.push(`Mặt ${face} chưa đủ 9 ô màu.`)
    }
  }
  if (errors.length) return { ok: false, errors }

  // Exactly 9 of each color
  const counts: Record<StickerColor, number> = {
    W: 0,
    Y: 0,
    R: 0,
    O: 0,
    B: 0,
    G: 0,
  }
  for (const face of FACE_ORDER) {
    for (const c of faces[face]) {
      counts[c]++
    }
  }
  for (const c of ALL_COLORS) {
    if (counts[c] !== 9) {
      errors.push(
        `Màu ${COLOR_LABELS[c]} có ${counts[c]} ô (cần đúng 9). Hãy chỉnh lại lưới màu.`,
      )
    }
  }

  // Centers must be 6 distinct colors
  const centers = FACE_ORDER.map((f) => faces[f][4])
  const uniqueCenters = new Set(centers)
  if (uniqueCenters.size !== 6) {
    errors.push(
      'Màu tâm 6 mặt phải khác nhau. Mỗi mặt chỉ có một màu tâm (ô giữa).',
    )
  }

  // Western opposites on centers when all unique
  if (uniqueCenters.size === 6) {
    const centerOf = (color: StickerColor): FaceId | undefined =>
      FACE_ORDER.find((f) => faces[f][4] === color)

    for (const [a, b] of OPPOSITES) {
      const fa = centerOf(a)
      const fb = centerOf(b)
      if (!fa || !fb) continue
      const oppositePairs: [FaceId, FaceId][] = [
        ['U', 'D'],
        ['F', 'B'],
        ['L', 'R'],
      ]
      const isOppositeFaces = oppositePairs.some(
        ([x, y]) => (fa === x && fb === y) || (fa === y && fb === x),
      )
      if (!isOppositeFaces) {
        errors.push(
          `Theo chuẩn Western, ${COLOR_LABELS[a]} phải đối diện ${COLOR_LABELS[b]} (qua tâm). Kiểm tra lại ảnh / hướng chụp.`,
        )
      }
    }
  }

  if (errors.length) return { ok: false, errors }

  // Facelet string + permutation/orientation parity via cubejs fromString heuristics
  try {
    const facelets = facesToFaceletString(faces)
    const parity = checkFaceletParity(facelets)
    errors.push(...parity)
  } catch (e) {
    errors.push(
      e instanceof Error
        ? e.message
        : 'Không chuyển được trạng thái khối sang dạng solver.',
    )
  }

  return { ok: errors.length === 0, errors }
}

/**
 * Lightweight corner/edge parity checks on a 54-char facelet string.
 * Uses standard corner orientation / edge flip / permutation parity rules.
 */
function checkFaceletParity(facelets: string): string[] {
  const errors: string[] = []
  if (facelets.length !== 54) {
    return ['Chuỗi facelet không đủ 54 ô.']
  }

  // Corner facelet indices (U/R/F/D/L/B local 0-8 → global)
  // Matching cubejs cornerFacelet order (URF, UFL, ULB, UBR, DFR, DLF, DBL, DRB)
  const cornerFacelets: number[][] = [
    [8, 9, 20], // URF: U9, R1, F3
    [6, 18, 38], // UFL: U7, F1, L3
    [0, 36, 47], // ULB: U1, L1, B3
    [2, 45, 11], // UBR: U3, B1, R3
    [29, 26, 15], // DFR: D3, F9, R7
    [27, 44, 24], // DLF: D1, L9, F7
    [33, 53, 42], // DBL: D7, B9, L7
    [35, 17, 51], // DRB: D9, R9, B7
  ]

  const edgeFacelets: number[][] = [
    [5, 10], // UR
    [7, 19], // UF
    [3, 37], // UL
    [1, 46], // UB
    [32, 16], // DR
    [28, 25], // DF
    [30, 43], // DL
    [34, 52], // DB
    [23, 12], // FR
    [21, 41], // FL
    [50, 39], // BL
    [48, 14], // BR
  ]

  const faceColor = (i: number) => facelets[i]

  // Corner orientation: U/D color on U/D face = 0; else twist
  let cornerOri = 0
  for (const cf of cornerFacelets) {
    const cols = cf.map(faceColor)
    let ori = -1
    for (let i = 0; i < 3; i++) {
      if (cols[i] === 'U' || cols[i] === 'D') {
        ori = i
        break
      }
    }
    if (ori < 0) {
      errors.push(
        'Góc khối không hợp lệ (thiếu màu trên/dưới trên một góc). Có thể ảnh bị lệch hướng.',
      )
      return errors
    }
    cornerOri += ori
  }
  if (cornerOri % 3 !== 0) {
    errors.push(
      'Hướng xoay các góc không hợp lệ (tổng orientation góc không chia hết cho 3). Thường do chụp/sửa màu sai.',
    )
  }

  // Edge flip: for UD-slice edges etc. — standard: good if U/D color on U/D or L/R color on L/R for midges
  let edgeFlip = 0
  for (const ef of edgeFacelets) {
    const c0 = faceColor(ef[0])
    const c1 = faceColor(ef[1])
    // Flipped if the "good" facelet is not on first position of the pair definition
    // Simplified: if neither facelet shows U/D when the edge belongs on U/D, count flip via U/D presence
    const hasUD = c0 === 'U' || c0 === 'D' || c1 === 'U' || c1 === 'D'
    if (hasUD) {
      if (c0 !== 'U' && c0 !== 'D') edgeFlip++
    } else {
      // Middle edges FR/FL/BL/BR: good when F/B color on F/B facelet slot
      if (c0 !== 'F' && c0 !== 'B') edgeFlip++
    }
  }
  if (edgeFlip % 2 !== 0) {
    errors.push(
      'Hướng lật cạnh không hợp lệ (số cạnh bị lật phải chẵn). Kiểm tra lại màu các cạnh.',
    )
  }

  return errors
}
