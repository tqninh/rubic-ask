interface SolutionControlsProps {
  moves: string[]
  index: number
  playing: boolean
  animating: boolean
  onPrev: () => void
  onNext: () => void
  onTogglePlay: () => void
  onReset: () => void
  onBack: () => void
}

export function SolutionControls({
  moves,
  index,
  playing,
  animating,
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
  onBack,
}: SolutionControlsProps) {
  const total = moves.length
  const current = index < total ? moves[index] : null
  const done = total === 0 || index >= total

  return (
    <section className="panel solve-controls">
      <header className="panel-header">
        <h2>3. Xem hướng dẫn 3D</h2>
        <p>
          {total === 0
            ? 'Khối đã ở trạng thái giải! Không cần nước đi nào.'
            : `Có ${total} nước đi. Xoay khung hình để xem góc khác.`}
        </p>
      </header>

      <div className="move-readout">
        <div className="step-counter">
          Bước {Math.min(index + (done && total ? 0 : 1), total) || 0}/{total}
          {done && total > 0 ? ' — xong' : ''}
        </div>
        <div className={`move-badge ${current ? '' : 'is-idle'}`}>
          {current ?? (done ? '✓' : '—')}
        </div>
        <div className="move-strip" aria-label="Chuỗi nước đi">
          {moves.map((m, i) => (
            <span
              key={`${m}-${i}`}
              className={`move-chip ${i === index ? 'is-current' : ''} ${i < index ? 'is-done' : ''}`}
            >
              {m}
            </span>
          ))}
        </div>
      </div>

      <div className="transport">
        <button
          type="button"
          className="btn ghost"
          onClick={onReset}
          disabled={animating || index === 0}
        >
          ⟲ Đầu
        </button>
        <button
          type="button"
          className="btn secondary"
          onClick={onPrev}
          disabled={animating || index === 0}
        >
          ← Trước
        </button>
        <button
          type="button"
          className="btn primary"
          onClick={onTogglePlay}
          disabled={total === 0 || (done && !playing)}
        >
          {playing ? 'Tạm dừng' : done ? 'Phát lại' : 'Phát'}
        </button>
        <button
          type="button"
          className="btn secondary"
          onClick={onNext}
          disabled={animating || done}
        >
          Tiếp →
        </button>
      </div>

      <footer className="panel-footer">
        <button type="button" className="btn ghost" onClick={onBack}>
          ← Sửa màu
        </button>
      </footer>
    </section>
  )
}
