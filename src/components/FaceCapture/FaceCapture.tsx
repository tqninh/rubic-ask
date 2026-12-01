import { useRef, useState } from 'react'
import {
  FACE_META,
  FACE_ORDER,
  type FaceId,
  type FaceImageMap,
} from '../../types/cube'

interface FaceCaptureProps {
  images: FaceImageMap
  onImage: (face: FaceId, dataUrl: string) => void
  onClear: (face: FaceId) => void
  onContinue: () => void
  busy?: boolean
}

export function FaceCapture({
  images,
  onImage,
  onClear,
  onContinue,
  busy,
}: FaceCaptureProps) {
  const [active, setActive] = useState<FaceId>('U')
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const filled = FACE_ORDER.filter((f) => images[f]).length
  const meta = FACE_META[active]

  async function startCamera() {
    setCameraError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = stream
      setCameraOn(true)
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          void videoRef.current.play()
        }
      })
    } catch {
      setCameraError(
        'Không mở được camera. Hãy dùng nút tải ảnh hoặc cấp quyền camera cho trình duyệt.',
      )
      setCameraOn(false)
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setCameraOn(false)
  }

  function captureFromVideo() {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    const canvas = document.createElement('canvas')
    const side = Math.min(video.videoWidth, video.videoHeight)
    const sx = (video.videoWidth - side) / 2
    const sy = (video.videoHeight - side) / 2
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, sx, sy, side, side, 0, 0, 512, 512)
    onImage(active, canvas.toDataURL('image/jpeg', 0.92))
  }

  function onFile(file: File | undefined) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') onImage(active, reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <section className="panel capture-panel">
      <header className="panel-header">
        <h2>1. Chụp / tải 6 mặt</h2>
        <p>
          Chụp đủ 6 mặt theo hướng dẫn. Giữ khối thẳng, đủ sáng, mỗi mặt chiếm
          phần lớn khung hình.
        </p>
      </header>

      <div className="face-slots" role="list">
        {FACE_ORDER.map((face) => {
          const src = images[face]
          return (
            <button
              key={face}
              type="button"
              role="listitem"
              className={`face-slot ${active === face ? 'is-active' : ''} ${src ? 'has-image' : ''}`}
              onClick={() => setActive(face)}
            >
              {src ? (
                <img src={src} alt={`Mặt ${face}`} />
              ) : (
                <span className="face-slot-empty">{face}</span>
              )}
              <span className="face-slot-label">{FACE_META[face].shortLabel}</span>
            </button>
          )
        })}
      </div>

      <div className="capture-workspace">
        <div className="orientation-guide">
          <h3>{meta.labelVi}</h3>
          <p>{meta.tip}</p>
          <ul className="guide-list">
            <li>Ô giữa (tâm) quyết định màu mặt đó.</li>
            <li>Tránh bóng đổ mạnh và phản chiếu bóng đèn.</li>
            <li>Chuẩn Western: trắng↔vàng, đỏ↔cam, xanh dương↔xanh lá.</li>
          </ul>
        </div>

        <div className="capture-actions">
          {cameraOn ? (
            <div className="camera-view">
              <video ref={videoRef} playsInline muted />
              <div className="camera-grid" aria-hidden />
              <div className="camera-buttons">
                <button type="button" className="btn primary" onClick={captureFromVideo}>
                  Chụp mặt {active}
                </button>
                <button type="button" className="btn ghost" onClick={stopCamera}>
                  Tắt camera
                </button>
              </div>
            </div>
          ) : (
            <div className="upload-view">
              {images[active] ? (
                <img
                  className="preview"
                  src={images[active]}
                  alt={`Xem trước mặt ${active}`}
                />
              ) : (
                <div className="preview placeholder">
                  Chưa có ảnh cho mặt {active}
                </div>
              )}
              <div className="camera-buttons">
                <button type="button" className="btn primary" onClick={() => fileRef.current?.click()}>
                  Tải ảnh
                </button>
                <button type="button" className="btn secondary" onClick={startCamera}>
                  Mở camera
                </button>
                {images[active] && (
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => onClear(active)}
                  >
                    Xóa ảnh
                  </button>
                )}
              </div>
              {cameraError && <p className="error-text">{cameraError}</p>}
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => {
              onFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </div>
      </div>

      <footer className="panel-footer">
        <span className="progress-pill">
          {filled}/6 mặt
        </span>
        <button
          type="button"
          className="btn primary"
          disabled={filled < 6 || busy}
          onClick={onContinue}
        >
          {busy ? 'Đang nhận diện màu…' : 'Nhận diện màu →'}
        </button>
      </footer>
    </section>
  )
}
