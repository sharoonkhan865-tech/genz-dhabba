import { useMemo } from 'react'
import { ArrowLeft, MapPin, Navigation, PackageCheck } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { formatMoney } from '../../utils/formatters.js'

function NewAssignment() {
  const { assignmentId } = useParams()
  const navigate = useNavigate()
  const { assignments, updateAssignment } = useDemoData()
  const assignment = useMemo(
    () => assignments.find((item) => item.id === assignmentId),
    [assignmentId, assignments],
  )

  if (!assignment) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Assignment not found</h1>
          <Button as={Link} className="mt-6" to="/rider/dashboard">Back to dashboard</Button>
        </Card>
      </div>
    )
  }

  function respond(status) {
    updateAssignment(assignment.id, status)
    navigate('/rider/dashboard')
  }

  const isPending = assignment.status === 'Pending'

  return (
    <div className="mx-auto max-w-4xl">
      <Link className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark" to="/rider/dashboard">
        <ArrowLeft size={16} /> Assignments
      </Link>
      <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Order {assignment.id}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">
            {isPending ? 'New delivery assignment' : 'Assignment details'}
          </h1>
        </div>
        <Pill status={assignment.status}>{assignment.status}</Pill>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start gap-3 border-b border-border pb-5">
            <span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-primary"><PackageCheck size={21} /></span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Pickup from</p>
              <h2 className="mt-1 font-bold text-dark">{assignment.pickup}</h2>
              <p className="mt-1 text-sm text-muted">{assignment.pickupAddress}</p>
            </div>
          </div>
          <div className="mt-5 flex items-start gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-700"><MapPin size={20} /></span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Deliver to {assignment.dropoff}</p>
              <p className="mt-1 font-semibold text-dark">{assignment.dropoffAddress}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted">Delivery slot</p>
              <p className="mt-1 font-semibold text-dark">{assignment.slot}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Order items</p>
              <p className="mt-1 font-semibold text-dark">{assignment.items}</p>
            </div>
          </div>
          <Button as="a" className="mt-5 min-h-10" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(assignment.pickupAddress)}`} rel="noreferrer" target="_blank" variant="secondary">
            <Navigation size={16} /> Directions to pickup
          </Button>
        </Card>
        <Card className="h-fit p-5 sm:p-6">
          <h2 className="font-bold text-dark">Delivery earnings</h2>
          <p className="mt-3 text-3xl font-bold text-primary">{formatMoney(assignment.earning)}</p>
          <p className="mt-2 text-sm text-muted">{assignment.distance} estimated route</p>
          {isPending ? (
            <div className="mt-6 grid gap-3">
              <Button className="w-full" onClick={() => respond('Assigned')}>Accept assignment</Button>
              <Button className="w-full border-red-200 text-red-600 hover:bg-red-50" onClick={() => respond('Declined')} variant="secondary">
                Decline
              </Button>
            </div>
          ) : (
            <Button as={Link} className="mt-6 w-full" to={`/rider/deliveries/${assignment.id}`}>
              Open delivery
            </Button>
          )}
        </Card>
      </div>
    </div>
  )
}

export default NewAssignment
