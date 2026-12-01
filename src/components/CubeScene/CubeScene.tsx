import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls, Environment } from '@react-three/drei'
import type { CubeFaces } from '../../types/cube'
import { RubiksCube } from './RubiksCube'

interface CubeSceneProps {
  faces: CubeFaces
  activeMove: string | null
  onMoveComplete: () => void
  resetKey: string
}

export function CubeScene({
  faces,
  activeMove,
  onMoveComplete,
  resetKey,
}: CubeSceneProps) {
  return (
    <div className="cube-scene">
      <Canvas
        camera={{ position: [5.8, 4.6, 6.4], fov: 40 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#0e1512']} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[5, 8, 4]} intensity={1.15} castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.35} />
        <group scale={0.92}>
          <RubiksCube
            faces={faces}
            activeMove={activeMove}
            onMoveComplete={onMoveComplete}
            resetKey={resetKey}
          />
        </group>
        <ContactShadows
          position={[0, -1.85, 0]}
          opacity={0.45}
          scale={10}
          blur={2.5}
          far={4}
        />
        <Environment preset="city" />
        <OrbitControls
          enablePan={false}
          minDistance={5}
          maxDistance={14}
          target={[0, 0, 0]}
        />
      </Canvas>
    </div>
  )
}
