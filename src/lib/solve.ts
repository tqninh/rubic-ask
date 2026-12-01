import Cube from 'cubejs'
import type { CubeFaces, MoveNotation } from '../types/cube'
import { facesToFaceletString } from './facelet'
import { validateCube } from './validate'

let solverReady = false
let initPromise: Promise<void> | null = null

export function isSolverReady(): boolean {
  return solverReady
}

/** Lazy-init Kociemba tables (few seconds first time). */
export function ensureSolver(): Promise<void> {
  if (solverReady) return Promise.resolve()
  if (initPromise) return initPromise
  initPromise = new Promise((resolve) => {
    // Yield to UI then init (sync & heavy)
    setTimeout(() => {
      Cube.initSolver()
      solverReady = true
      resolve()
    }, 30)
  })
  return initPromise
}

export interface SolveResult {
  ok: true
  moves: MoveNotation[]
  algorithm: string
  facelets: string
}

export interface SolveError {
  ok: false
  errors: string[]
}

export async function solveCube(
  faces: CubeFaces,
): Promise<SolveResult | SolveError> {
  const validation = validateCube(faces)
  if (!validation.ok) {
    return { ok: false, errors: validation.errors }
  }

  let facelets: string
  try {
    facelets = facesToFaceletString(faces)
  } catch (e) {
    return {
      ok: false,
      errors: [
        e instanceof Error
          ? e.message
          : 'Không tạo được chuỗi facelet từ màu đã chọn.',
      ],
    }
  }

  await ensureSolver()

  try {
    const cube = Cube.fromString(facelets)
    // Identity / already solved
    if (cube.asString() === new Cube().asString()) {
      return { ok: true, moves: [], algorithm: '', facelets }
    }
    const algorithm: string = cube.solve() || ''
    const moves = parseAlgorithm(algorithm)
    return { ok: true, moves, algorithm: moves.join(' '), facelets }
  } catch {
    return {
      ok: false,
      errors: [
        'Khối không giải được với trạng thái hiện tại. Hãy kiểm tra lại màu từng ô và hướng chụp 6 mặt.',
      ],
    }
  }
}

export function parseAlgorithm(algo: string): MoveNotation[] {
  return algo
    .trim()
    .split(/\s+/)
    .filter(Boolean)
}

/** Apply one move to a facelet string, return new facelet string. */
export function applyMoveToFacelets(
  facelets: string,
  move: MoveNotation,
): string {
  const cube = Cube.fromString(facelets)
  cube.move(move)
  return cube.asString()
}

export function scrambleFacelets(moves = 25): {
  facelets: string
  scramble: string
} {
  const cube = new Cube()
  const faces = ['U', 'D', 'R', 'L', 'F', 'B']
  const mods = ['', "'", '2']
  const seq: string[] = []
  let last = ''
  while (seq.length < moves) {
    const f = faces[Math.floor(Math.random() * faces.length)]
    if (f === last) continue
    last = f
    const m = f + mods[Math.floor(Math.random() * mods.length)]
    seq.push(m)
  }
  cube.move(seq.join(' '))
  return { facelets: cube.asString(), scramble: seq.join(' ') }
}

/**
 * Convert facelet string back to Western color faces using fixed center colors.
 * Assumes centers: U=W, R=R, F=G, D=Y, L=O, B=B (Western).
 */
export function faceletsToWesternFaces(facelets: string): CubeFaces {
  const letterToColor: Record<string, import('../types/cube').StickerColor> = {
    U: 'W',
    R: 'R',
    F: 'G',
    D: 'Y',
    L: 'O',
    B: 'B',
  }
  const slice = (start: number) =>
    facelets
      .slice(start, start + 9)
      .split('')
      .map((ch) => letterToColor[ch]) as import('../types/cube').FaceGrid

  return {
    U: slice(0),
    R: slice(9),
    F: slice(18),
    D: slice(27),
    L: slice(36),
    B: slice(45),
  }
}
