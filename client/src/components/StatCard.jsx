import Card from './Card.jsx'

function StatCard({ label, value, note, tone = 'primary' }) {
  const tones = {
    primary: 'bg-orange-50 text-primary',
    success: 'bg-green-50 text-green-700',
    info: 'bg-blue-50 text-blue-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
  }

  return (
    <Card className="p-5">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-dark">{value}</p>
      <p className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
        {note}
      </p>
    </Card>
  )
}

export default StatCard
