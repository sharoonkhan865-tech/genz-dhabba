function Button({
  as: Component = 'button',
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-primary text-white shadow-sm hover:bg-orange-600 focus-visible:outline-orange-500',
    secondary:
      'border border-border bg-white text-dark hover:bg-surface focus-visible:outline-orange-500',
    subtle: 'bg-orange-50 text-primary hover:bg-orange-100 focus-visible:outline-orange-500',
  }

  return (
    <Component
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant] ?? variants.primary} ${className}`}
      {...(Component === 'button' ? { type } : {})}
      {...props}
    >
      {children}
    </Component>
  )
}

export default Button
