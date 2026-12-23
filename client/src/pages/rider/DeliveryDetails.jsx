import { useMemo } from 'react'
import { ArrowLeft, Check, MapPin, Navigation, PackageCheck, Phone } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { formatMoney } from '../../utils/formatters.js'

function DeliveryDetails() {
  const { deliveryId } = useParams()
  const navigate = useNavigate()
  const { assignments, updateAssignment } = useDemoData()
  const assignment = useMemo(
    () => assignments.find((item) => item.id === deliveryId),
    [assignments, deliveryId],
  )

  if (!assignment) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Delivery not found</h1>
          <Button as={Link} className="mt-6" to="/rider/dashboard">Back to dashboard</Button>
        </Card>
      </div>
    )
  }

  const delivered = assignment.status === 'Delivered'
  const pickedUp = ['Picked up', 'Delivered'].includes(assignment.status)
  const nextStatus = pickedUp ? 'Delivered' : 'Picked up'

  function advanceDelivery() {
    updateAssignment(assignment.id, nextStatus)
    if (nextStatus === 'Delivered') navigate('/rider/history')
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Link className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark" to="/rider/dashboard">
        <ArrowLeft size={16} /> Rider dashboard
      </Link>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Order {assignment.id}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">Delivery details</h1>
        </div>
        <Pill status={assignment.status}>{assignment.status}</Pill>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <Card className="p-5 sm:p-6">
          <ol className="grid gap-5">
            {[
              { label: 'Pick up order', value: assignment.pickup, address: assignment.pickupAddress, complete: pickedUp },
              { label: 'Deliver order', value: assignment.dropoff, address: assignment.dropoffAddress, complete: delivered },
            ].map((step, index) => (
              <li className="flex gap-4" key={step.label}>
                <span className={`grid size-10 shrink-0 place-items-center rounded-full ${step.complete ? 'bg-green-600 text-white' : index === 0 || pickedUp ? 'bg-primary text-white' : 'bg-surface text-muted ring-1 ring-border'}`}>
                  {step.complete ? <Check size={18} /> : index === 0 ? <PackageCheck size={18} /> : <MapPin size={18} />}
                </span>
                <div className="flex-1 border-b border-border pb-5 last:border-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{step.label}</p>
                  <p className="mt-1 font-bold text-dark">{step.value}</p>
                  <p className="mt-1 text-sm text-muted">{step.address}</p>
                  <Button as="a" className="mt-3 min-h-9 px-3 text-xs" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(step.address)}`} rel="noreferrer" target="_blank" variant="secondary">
                    <Navigation size={14} /> Open maps
                  </Button>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex flex-wrap gap-3 border-t border-border pt-5">
            {!delivered && assignment.status !== 'Pending' && (
              <Button onClick={advanceDelivery}>
                {pickedUp ? 'Mark as delivered' : 'Mark as picked up'}
              </Button>
            )}
            {assignment.status === 'Pending' && (
              <Button onClick={() => updateAssignment(assignment.id, 'Assigned')}>Accept delivery</Button>
            )}
            {delivered && <Button as={Link} to="/rider/history" variant="secondary">View delivery history</Button>}
          </div>
        </Card>
        <Card className="h-fit p-5 sm:p-6">
          <h2 className="font-bold text-dark">Delivery summary</h2>
          <p className="mt-4 text-sm text-muted">Customer</p>
          <p className="mt-1 font-semibold text-dark">{assignment.dropoff}</p>
          <a className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary" href="tel:+923001234567">
            <Phone size={15} /> Call customer
          </a>
          <div className="mt-5 border-t border-border pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted">Time slot</span>
              <span className="font-medium text-dark">{assignment.slot}</span>
            </div>
            <div className="mt-3 flex justify-between gap-3">
              <span className="text-muted">Distance</span>
              <span className="font-medium text-dark">{assignment.distance}</span>
            </div>
            <div className="mt-3 flex justify-between gap-3">
              <span className="text-muted">Your earning</span>
              <span className="font-bold text-dark">{formatMoney(assignment.earning)}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default DeliveryDetails
