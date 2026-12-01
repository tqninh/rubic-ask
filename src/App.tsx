import { useCallback, useEffect, useState } from 'react'
import { FaceCapture } from './components/FaceCapture/FaceCapture'
import { ColorEditor } from './components/ColorEditor/ColorEditor'
import { CubeScene } from './components/CubeScene/CubeScene'
import { SolutionControls } from './components/SolutionControls/SolutionControls'
import { detectFaceColors } from './lib/colorDetect'
import {
  faceletsToWesternFaces,
  scrambleFacelets,
  solveCube,
  ensureSolver,
} from './lib/solve'
import { applyMoveToFacelets } from './lib/solve'
import {
  createEmptyCube,
  FACE_ORDER,
  type AppStep,
  type CubeFaces,
  type FaceId,
  type FaceImageMap,
  type StickerColor,
} from './types/cube'
import './App.css'

export default function App() {
  const [step, setStep] = useState<AppStep>('capture')
  const [images, setImages] = useState<FaceImageMap>({})
  const [faces, setFaces] = useState<CubeFaces>(createEmptyCube)
  const [detectBusy, setDetectBusy] = useState(false)
  const [solving, setSolving] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const [moves, setMoves] = useState<string[]>([])
  const [facelets0, setFacelets0] = useState<string>('')
  const [moveIndex, setMoveIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [activeMove, setActiveMove] = useState<string | null>(null)
  const [displayFaces, setDisplayFaces] = useState<CubeFaces>(createEmptyCube)
  const [resetKey, setResetKey] = useState('init')

  // Warm solver in background after first paint
  useEffect(() => {
    const t = window.setTimeout(() => {
      void ensureSolver()
    }, 800)
    return () => window.clearTimeout(t)
  }, [])

  const onImage = useCallback((face: FaceId, dataUrl: string) => {
    setImages((prev) => {
      const old = prev[face]
      if (old?.startsWith('blob:')) URL.revokeObjectURL(old)
      return { ...prev, [face]: dataUrl }
    })
  }, [])

  const onClear = useCallback((face: FaceId) => {
    setImages((prev) => {
      const next = { ...prev }
      delete next[face]
      return next
    })
  }, [])

  const runDetection = async () => {
    setDetectBusy(true)
    setErrors([])
    try {
      const next = createEmptyCube()
      for (const face of FACE_ORDER) {
        const src = images[face]
        if (!src) throw new Error(`Thiếu ảnh mặt ${face}`)
        next[face] = await detectFaceColors(src)
      }
      setFaces(next)
      setStep('confirm')
    } catch (e) {
      setErrors([
        e instanceof Error
          ? e.message
          : 'Nhận diện màu thất bại. Thử ảnh rõ hơn.',
      ])
    } finally {
      setDetectBusy(false)
    }
  }

  const onStickerChange = (
    face: FaceId,
    index: number,
    color: StickerColor,
  ) => {
    setFaces((prev) => {
      const grid = [...prev[face]] as typeof prev.U
      grid[index] = color
      return { ...prev, [face]: grid }
    })
    setErrors([])
  }

  const runSolve = async () => {
    setSolving(true)
    setErrors([])
    try {
      const result = await solveCube(faces)
      if (!result.ok) {
        setErrors(result.errors)
        return
      }
      setMoves(result.moves)
      setFacelets0(result.facelets)
      setDisplayFaces(faces)
      setMoveIndex(0)
      setActiveMove(null)
      setPlaying(false)
      setResetKey(`${Date.now()}`)
      setStep('solve')
    } finally {
      setSolving(false)
    }
  }

  const loadDemo = async () => {
    setSolving(true)
    setErrors([])
    try {
      await ensureSolver()
      const { facelets } = scrambleFacelets(24)
      const demoFaces = faceletsToWesternFaces(facelets)
      setFaces(demoFaces)
      setImages({})
      const result = await solveCube(demoFaces)
      if (!result.ok) {
        setErrors(result.errors)
        setStep('confirm')
        return
      }
      setMoves(result.moves)
      setFacelets0(result.facelets)
      setDisplayFaces(demoFaces)
      setMoveIndex(0)
      setActiveMove(null)
      setPlaying(false)
      setResetKey(`demo-${Date.now()}`)
      setStep('solve')
    } finally {
      setSolving(false)
    }
  }

  const goNext = () => {
    if (activeMove || moveIndex >= moves.length) return
    setActiveMove(moves[moveIndex])
  }

  const onMoveComplete = () => {
    setActiveMove(null)
    setMoveIndex((i) => i + 1)
  }

  useEffect(() => {
    if (!playing || activeMove) return
    if (moveIndex >= moves.length) {
      setPlaying(false)
      return
    }
    const t = window.setTimeout(() => goNext(), 180)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, activeMove, moveIndex, moves])

  const goPrev = () => {
    if (activeMove || moveIndex === 0) return
    setPlaying(false)
    const nextIndex = moveIndex - 1
    setMoveIndex(nextIndex)
    // Rebuild cube visual from facelets at previous step
    let f = facelets0
    for (let i = 0; i < nextIndex; i++) {
      f = applyMoveToFacelets(f, moves[i])
    }
    setDisplayFaces(faceletsToWesternFaces(f || facelets0))
    setResetKey(`prev-${nextIndex}-${Date.now()}`)
  }

  const resetSolution = () => {
    setPlaying(false)
    setActiveMove(null)
    setMoveIndex(0)
    setDisplayFaces(faceletsToWesternFaces(facelets0))
    setResetKey(`reset-${Date.now()}`)
  }

  const togglePlay = () => {
    if (moveIndex >= moves.length) {
      resetSolution()
      setPlaying(true)
      return
    }
    setPlaying((p) => !p)
  }

  return (
    <div className="app">
      <div className="bg-glow" aria-hidden />
      <div className="bg-grid" aria-hidden />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden />
          <div>
            <p className="brand-name">Rubic Ask</p>
            <p className="brand-tag">Hướng dẫn giải Rubik 3×3 bằng ảnh</p>
          </div>
        </div>
        <nav className="steps" aria-label="Các bước">
          <span className={step === 'capture' ? 'is-on' : ''}>Chụp</span>
          <span className={step === 'confirm' ? 'is-on' : ''}>Màu</span>
          <span className={step === 'solve' ? 'is-on' : ''}>Giải</span>
        </nav>
        <button
          type="button"
          className="btn ghost demo-btn"
          onClick={() => void loadDemo()}
          disabled={solving}
        >
          Thử demo xáo
        </button>
      </header>

      <main className={`main ${step === 'solve' ? 'is-solve' : ''}`}>
        {step === 'capture' && (
          <FaceCapture
            images={images}
            onImage={onImage}
            onClear={onClear}
            onContinue={() => void runDetection()}
            busy={detectBusy}
          />
        )}

        {step === 'confirm' && (
          <ColorEditor
            faces={faces}
            images={images}
            errors={errors}
            onChange={onStickerChange}
            onBack={() => setStep('capture')}
            onSolve={() => void runSolve()}
            solving={solving}
          />
        )}

        {step === 'solve' && (
          <>
            <CubeScene
              faces={displayFaces}
              activeMove={activeMove}
              onMoveComplete={onMoveComplete}
              resetKey={resetKey}
            />
            <SolutionControls
              moves={moves}
              index={moveIndex}
              playing={playing}
              animating={Boolean(activeMove)}
              onPrev={goPrev}
              onNext={goNext}
              onTogglePlay={togglePlay}
              onReset={resetSolution}
              onBack={() => {
                setPlaying(false)
                setActiveMove(null)
                setStep('confirm')
              }}
            />
          </>
        )}

        {step === 'capture' && errors.length > 0 && (
          <div className="error-box floating" role="alert">
            <ul>
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <span>Client-only · Kociemba (cubejs) · Western color scheme</span>
      </footer>
    </div>
  )
}
