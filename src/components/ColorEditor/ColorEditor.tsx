import {
  ALL_COLORS,
  COLOR_HEX,
  COLOR_LABELS,
  FACE_META,
  FACE_ORDER,
  type CubeFaces,
  type FaceId,
  type StickerColor,
} from '../../types/cube'

interface ColorEditorProps {
  faces: CubeFaces
  images: Partial<Record<FaceId, string>>
  errors: string[]
  onChange: (face: FaceId, index: number, color: StickerColor) => void
  onBack: () => void
  onSolve: () => void
  solving: boolean
}

export function ColorEditor({
  faces,
  images,
  errors,
  onChange,
  onBack,
  onSolve,
  solving,
}: ColorEditorProps) {
  return (
    <section className="panel confirm-panel">
      <header className="panel-header">
        <h2>2. Kiểm tra & sửa màu</h2>
        <p>
          Chạm vào ô để đổi màu nếu nhận diện sai. Tâm mỗi mặt (ô giữa) phải
          đúng màu mặt đó.
        </p>
      </header>

      <div className="color-legend" aria-label="Chú thích màu">
        {ALL_COLORS.map((c) => (
          <span key={c} className="legend-item">
            <i style={{ background: COLOR_HEX[c] }} />
            {COLOR_LABELS[c]}
          </span>
        ))}
      </div>

      <div className="face-editors">
        {FACE_ORDER.map((face) => (
          <article key={face} className="face-editor">
            <div className="face-editor-top">
              <h3>{FACE_META[face].labelVi}</h3>
              {images[face] && (
                <img src={images[face]} alt="" className="thumb" />
              )}
            </div>
            <div className="sticker-grid" role="grid" aria-label={`Lưới màu mặt ${face}`}>
              {faces[face].map((color, index) => (
                <button
                  key={index}
                  type="button"
                  role="gridcell"
                  className={`sticker ${index === 4 ? 'is-center' : ''}`}
                  style={{ background: COLOR_HEX[color] }}
                  title={`${COLOR_LABELS[color]} — chạm để đổi`}
                  onClick={() =>
                    onChange(face, index, nextColor(color))
                  }
                >
                  <span className="sr-only">{COLOR_LABELS[color]}</span>
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>

      {errors.length > 0 && (
        <div className="error-box" role="alert">
          <strong>Chưa thể giải:</strong>
          <ul>
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <footer className="panel-footer">
        <button type="button" className="btn ghost" onClick={onBack}>
          ← Chụp lại
        </button>
        <button
          type="button"
          className="btn primary"
          disabled={solving}
          onClick={onSolve}
        >
          {solving ? 'Đang tính lời giải…' : 'Giải khối →'}
        </button>
      </footer>
    </section>
  )
}

function nextColor(current: StickerColor): StickerColor {
  const i = ALL_COLORS.indexOf(current)
  return ALL_COLORS[(i + 1) % ALL_COLORS.length]
}
