import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { CubeFaces } from '../../types/cube'
import {
  applyMoveToCubies,
  buildCubies,
  moveLayer,
  parseMove,
  type CubieState,
} from '../../lib/cubieColors'
import { Cubie } from './Cubie'

const ANIM_DURATION = 0.32

interface RubiksCubeProps {
  faces: CubeFaces
  /** Move currently animating; null when idle */
  activeMove: string | null
  onMoveComplete: () => void
  /** Reset cubies when faces identity changes (e.g. new solve) */
  resetKey: string
}

export function RubiksCube({
  faces,
  activeMove,
  onMoveComplete,
  resetKey,
}: RubiksCubeProps) {
  const [cubies, setCubies] = useState<CubieState[]>(() => buildCubies(faces))
  const pivot = useRef<THREE.Group>(null)
  const anim = useRef<{
    move: string
    axis: THREE.Vector3
    target: number
    progress: number
  } | null>(null)
  const finishing = useRef(false)
  const onCompleteRef = useRef(onMoveComplete)
  onCompleteRef.current = onMoveComplete

  useEffect(() => {
    setCubies(buildCubies(faces))
    anim.current = null
    finishing.current = false
    if (pivot.current) pivot.current.rotation.set(0, 0, 0)
  }, [resetKey, faces])

  useEffect(() => {
    if (!activeMove || anim.current) return
    const { face, turns } = parseMove(activeMove)
    const layer = moveLayer(face)
    const angle = (layer.clockwiseSign * turns * Math.PI) / 2
    const axis =
      layer.axis === 'x'
        ? new THREE.Vector3(1, 0, 0)
        : layer.axis === 'y'
          ? new THREE.Vector3(0, 1, 0)
          : new THREE.Vector3(0, 0, 1)
    anim.current = {
      move: activeMove,
      axis,
      target: angle,
      progress: 0,
    }
    if (pivot.current) pivot.current.rotation.set(0, 0, 0)
    finishing.current = false
  }, [activeMove])

  useFrame((_, delta) => {
    const a = anim.current
    if (!a || finishing.current || !pivot.current) return
    a.progress = Math.min(1, a.progress + delta / ANIM_DURATION)
    const t = easeInOut(a.progress)
    pivot.current.setRotationFromAxisAngle(a.axis, a.target * t)
    if (a.progress >= 1) {
      finishing.current = true
      const move = a.move
      anim.current = null
      pivot.current.rotation.set(0, 0, 0)
      setCubies((prev) => applyMoveToCubies(prev, move))
      onCompleteRef.current()
      // Allow the next queued move after React commits activeMove=null
      finishing.current = false
    }
  })

  const { moving, still } = useMemo(() => {
    if (!activeMove) {
      return { moving: [] as CubieState[], still: cubies }
    }
    const layerInfo = moveLayer(parseMove(activeMove).face)
    const movingList: CubieState[] = []
    const stillList: CubieState[] = []
    for (const c of cubies) {
      const on =
        (layerInfo.axis === 'x' && c.x === layerInfo.value) ||
        (layerInfo.axis === 'y' && c.y === layerInfo.value) ||
        (layerInfo.axis === 'z' && c.z === layerInfo.value)
      if (on) movingList.push(c)
      else stillList.push(c)
    }
    return { moving: movingList, still: stillList }
  }, [cubies, activeMove])

  return (
    <group>
      {still.map((c) => (
        <Cubie
          key={c.id}
          position={[c.x, c.y, c.z]}
          colors={c.colors}
        />
      ))}
      <group ref={pivot}>
        {moving.map((c) => (
          <Cubie
            key={c.id}
            position={[c.x, c.y, c.z]}
            colors={c.colors}
          />
        ))}
      </group>
    </group>
  )
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}
