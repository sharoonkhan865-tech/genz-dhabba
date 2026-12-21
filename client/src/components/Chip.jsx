function Chip({ children, active = false, className = '', ...props }) {
  return (
    <button
      className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${active ? 'border-primary bg-orange-50 text-primary' : 'border-border bg-white text-muted hover:border-orange-200 hover:text-dark'} ${className}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  )
}

export default Chip
