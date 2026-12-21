const statusStyles = {
  confirmed: 'bg-green-50 text-green-700',
  'pre-booked': 'bg-green-50 text-green-700',
  accepted: 'bg-blue-50 text-blue-700',
  delivered: 'bg-green-50 text-green-700',
  active: 'bg-green-50 text-green-700',
  assigned: 'bg-blue-50 text-blue-700',
  'on the way': 'bg-blue-50 text-blue-700',
  late: 'bg-amber-50 text-amber-700',
  pending: 'bg-amber-50 text-amber-700',
  preparing: 'bg-blue-50 text-blue-700',
  cancelled: 'bg-red-50 text-red-700',
  rejected: 'bg-red-50 text-red-700',
  default: 'bg-slate-100 text-slate-600',
}

function Pill({ status, children, className = '' }) {
  const label = children ?? status
  const tone = statusStyles[String(status ?? '').toLowerCase()] ?? statusStyles.default

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${tone} ${className}`}
    >
      {label}
    </span>
  )
}

export default Pill
