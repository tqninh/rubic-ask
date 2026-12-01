import type { CubeFaces, StickerColor } from '../types/cube'

type Axis = 'x' | 'y' | 'z'

/** Sticker color on a cubie face given Western CubeFaces and integer coords in {-1,0,1}. */
export function stickerAt(
  faces: CubeFaces,
  x: number,
  y: number,
  z: number,
  axis: Axis,
  dir: 1 | -1,
): StickerColor | null {
  if (axis === 'y' && dir === 1 && y === 1) {
    // U: row = z+1, col = x+1
    return faces.U[(z + 1) * 3 + (x + 1)]
  }
  if (axis === 'y' && dir === -1 && y === -1) {
    // D: row = 1-z, col = x+1
    return faces.D[(1 - z) * 3 + (x + 1)]
  }
  if (axis === 'z' && dir === 1 && z === 1) {
    // F: row = 1-y, col = x+1
    return faces.F[(1 - y) * 3 + (x + 1)]
  }
  if (axis === 'z' && dir === -1 && z === -1) {
    // B: row = 1-y, col = 1-x
    return faces.B[(1 - y) * 3 + (1 - x)]
  }
  if (axis === 'x' && dir === 1 && x === 1) {
    // R: row = 1-y, col = 1-z
    return faces.R[(1 - y) * 3 + (1 - z)]
  }
  if (axis === 'x' && dir === -1 && x === -1) {
    // L: row = 1-y, col = z+1
    return faces.L[(1 - y) * 3 + (z + 1)]
  }
  return null
}

export interface CubieState {
  id: string
  /** Current rounded logical position */
  x: number
  y: number
  z: number
  /** Colors on local +X,+Y,+Z,-X,-Y,-Z after orientation tracked via materials baked each reset */
  colors: [StickerColor | null, StickerColor | null, StickerColor | null, StickerColor | null, StickerColor | null, StickerColor | null]
}

const FACE_ORDER_LOCAL: { axis: Axis; dir: 1 | -1 }[] = [
  { axis: 'x', dir: 1 },
  { axis: 'y', dir: 1 },
  { axis: 'z', dir: 1 },
  { axis: 'x', dir: -1 },
  { axis: 'y', dir: -1 },
  { axis: 'z', dir: -1 },
]

export function buildCubies(faces: CubeFaces): CubieState[] {
  const cubies: CubieState[] = []
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue
        const colors = FACE_ORDER_LOCAL.map(({ axis, dir }) =>
          stickerAt(faces, x, y, z, axis, dir),
        ) as CubieState['colors']
        cubies.push({
          id: `${x},${y},${z}`,
          x,
          y,
          z,
          colors,
        })
      }
    }
  }
  return cubies
}

export interface ParsedMove {
  face: 'U' | 'D' | 'L' | 'R' | 'F' | 'B'
  /** Quarter turns clockwise looking at that face: 1, -1, or 2 */
  turns: number
}

export function parseMove(move: string): ParsedMove {
  const face = move[0] as ParsedMove['face']
  const mod = move.slice(1)
  let turns = 1
  if (mod === "'") turns = -1
  else if (mod === '2') turns = 2
  return { face, turns }
}

/** Which axis/layer a face turn affects */
export function moveLayer(face: ParsedMove['face']): {
  axis: Axis
  value: number
  /** Sign for clockwise rotation around axis in right-hand coords */
  clockwiseSign: number
} {
  switch (face) {
    case 'R':
      return { axis: 'x', value: 1, clockwiseSign: -1 }
    case 'L':
      return { axis: 'x', value: -1, clockwiseSign: 1 }
    case 'U':
      return { axis: 'y', value: 1, clockwiseSign: -1 }
    case 'D':
      return { axis: 'y', value: -1, clockwiseSign: 1 }
    case 'F':
      return { axis: 'z', value: 1, clockwiseSign: -1 }
    case 'B':
      return { axis: 'z', value: -1, clockwiseSign: 1 }
  }
}

/** Rotate integer coords 90° * turns around axis (right-hand). */
export function rotateCoords(
  x: number,
  y: number,
  z: number,
  axis: Axis,
  quarterTurns: number,
): [number, number, number] {
  const t = ((quarterTurns % 4) + 4) % 4
  let nx = x
  let ny = y
  let nz = z
  for (let i = 0; i < t; i++) {
    if (axis === 'x') {
      const tmp = ny
      ny = -nz
      nz = tmp
    } else if (axis === 'y') {
      const tmp = nx
      nx = nz
      nz = -tmp
    } else {
      const tmp = nx
      nx = -ny
      ny = tmp
    }
  }
  return [nx, ny, nz]
}

/** Rotate cubie color slots to match a 90° * turns geometric rotation. */
export function rotateCubieColors(
  colors: CubieState['colors'],
  axis: Axis,
  quarterTurns: number,
): CubieState['colors'] {
  // indices: 0:+X 1:+Y 2:+Z 3:-X 4:-Y 5:-Z
  const t = ((quarterTurns % 4) + 4) % 4
  let c = [...colors] as CubieState['colors']
  for (let i = 0; i < t; i++) {
    const n = [...c] as CubieState['colors']
    if (axis === 'x') {
      // +Y→+Z→-Y→-Z→+Y
      n[1] = c[5]
      n[2] = c[1]
      n[4] = c[2]
      n[5] = c[4]
    } else if (axis === 'y') {
      // +X→+Z→-X→-Z→+X? RH around Y: +Z→+X→-Z→-X→+Z
      // x' = z, z' = -x → +X face moves to -Z, +Z moves to +X
      n[0] = c[2]
      n[2] = c[3]
      n[3] = c[5]
      n[5] = c[0]
    } else {
      // around Z: +X→+Y→-X→-Y→+X? RH: x'=-y, y'=x → +X→+Y, +Y→-X
      n[0] = c[4]
      n[1] = c[0]
      n[3] = c[1]
      n[4] = c[3]
    }
    c = n
  }
  return c
}

export function applyMoveToCubies(
  cubies: CubieState[],
  move: string,
): CubieState[] {
  const { face, turns } = parseMove(move)
  const { axis, value, clockwiseSign } = moveLayer(face)
  const quarter = clockwiseSign * turns
  return cubies.map((cubie) => {
    const onLayer =
      (axis === 'x' && cubie.x === value) ||
      (axis === 'y' && cubie.y === value) ||
      (axis === 'z' && cubie.z === value)
    if (!onLayer) return cubie
    const [x, y, z] = rotateCoords(cubie.x, cubie.y, cubie.z, axis, quarter)
    return {
      ...cubie,
      x,
      y,
      z,
      colors: rotateCubieColors(cubie.colors, axis, quarter),
    }
  })
}
