function Input({ label, id, error, className = '', ...props }) {
  return (
    <div className="grid gap-1.5">
      {label && (
        <label className="text-sm font-medium text-dark" htmlFor={id}>
          {label}
        </label>
      )}
      <input
        className={`min-h-11 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-dark outline-none transition placeholder:text-muted focus:border-primary focus:ring-4 focus:ring-orange-100 ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''} ${className}`}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <span className="text-xs text-red-600" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  )
}

export default Input
