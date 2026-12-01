import { COLOR_HEX } from '../../types/cube'
import type { StickerColor } from '../../types/cube'

const PLASTIC = '#1a1f1c'
const SIZE = 0.92

interface CubieProps {
  position: [number, number, number]
  colors: [
    StickerColor | null,
    StickerColor | null,
    StickerColor | null,
    StickerColor | null,
    StickerColor | null,
    StickerColor | null,
  ]
}

/** Box materials order in three.js: +X, -X, +Y, -Y, +Z, -Z */
function materials(
  colors: CubieProps['colors'],
): { color: string }[] {
  // Our color slots: +X +Y +Z -X -Y -Z
  const mapped: (StickerColor | null)[] = [
    colors[0], // +X
    colors[3], // -X
    colors[1], // +Y
    colors[4], // -Y
    colors[2], // +Z
    colors[5], // -Z
  ]
  return mapped.map((c) => ({ color: c ? COLOR_HEX[c] : PLASTIC }))
}

export function Cubie({ position, colors }: CubieProps) {
  const mats = materials(colors)
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={[SIZE, SIZE, SIZE]} />
      {mats.map((m, i) => (
        <meshStandardMaterial
          key={i}
          attach={`material-${i}`}
          color={m.color}
          roughness={0.35}
          metalness={0.08}
        />
      ))}
    </mesh>
  )
}
