// Small bottom toast with an Undo button. The bar drains while the undo window is open
// (the actual timer lives in TodoPage; the bar is just the visual for it).
export default function Toast({ message, onUndo, duration }) {
  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast-msg">{message}</span>
      <button className="toast-undo" onClick={onUndo}>
        Undo
      </button>
      <span className="toast-bar" style={{ animationDuration: `${duration}ms` }} aria-hidden="true" />
    </div>
  );
}
