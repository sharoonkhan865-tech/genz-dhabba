function Modal({ title, children, onClose, className = '' }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-dark/50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
    >
      <section
        aria-labelledby="modal-title"
        aria-modal="true"
        className={`my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8 ${className}`}
        role="dialog"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 className="text-xl font-bold text-dark" id="modal-title">
            {title}
          </h2>
          <button
            aria-label="Close dialog"
            className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-dark"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              ×
            </span>
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}

export default Modal
