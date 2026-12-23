import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import StatCard from '../../components/StatCard.jsx'
import Table from '../../components/Table.jsx'
import { useDemoData } from '../../context/useDemoData.js'

function RiderDashboard() {
  const [available, setAvailable] = useState(true)
  const { assignments, updateAssignment } = useDemoData()

  function acceptAssignment(assignmentId) {
    updateAssignment(assignmentId, 'Assigned')
  }

  const columns = [
    { key: 'id', label: 'Order' },
    { key: 'pickup', label: 'Pickup' },
    { key: 'dropoffAddress', label: 'Drop-off' },
    { key: 'slot', label: 'Time slot' },
    {
      key: 'status',
      label: 'Status',
      render: (status) => <Pill status={status}>{status}</Pill>,
    },
    {
      key: 'action',
      label: 'Action',
      render: (_, assignment) => (
        <div className="flex flex-wrap gap-2">
          {assignment.status === 'Pending' && (
            <Button
              className="min-h-9 px-3 text-xs"
              disabled={!available}
              onClick={() => acceptAssignment(assignment.id)}
              title={!available ? 'Go available to accept assignments' : undefined}
            >
              Accept
            </Button>
          )}
          <Button
            as={Link}
            className="min-h-9 px-3 text-xs"
            to={assignment.status === 'Pending'
              ? `/rider/assignments/${assignment.id}`
              : `/rider/deliveries/${assignment.id}`}
            variant="secondary"
          >
            View
          </Button>
        </div>
      ),
    },
  ]

  return (
    <section className="mx-auto max-w-[1160px]">
      <div className="mb-6">
        <p className="text-sm font-medium text-muted">Welcome back, Bilal</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">Rider Dashboard</h1>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-4">
          <span className={`grid size-11 place-items-center rounded-full ${available ? 'bg-green-50' : 'bg-slate-100'}`}>
            <span className={`size-3 rounded-full ${available ? 'bg-green-600' : 'bg-slate-400'}`} />
          </span>
          <div>
            <h2 className="font-bold text-dark">
              You are {available ? 'available' : 'unavailable'}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {available
                ? 'You will receive new delivery assignments for pre-booked orders.'
                : 'New delivery assignments are paused while you are unavailable.'}
            </p>
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
          <span className={available ? 'text-green-700' : 'text-muted'}>
            {available ? 'Available' : 'Unavailable'}
          </span>
          <input
            checked={available}
            className="peer sr-only"
            onChange={(event) => setAvailable(event.target.checked)}
            type="checkbox"
          />
          <span
            aria-hidden="true"
            className={`relative h-6 w-11 rounded-full transition ${available ? 'bg-primary' : 'bg-slate-300'} after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:transition ${available ? 'after:translate-x-5' : ''}`}
          />
        </label>
      </Card>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard label="Today's deliveries" value="6" note="2 more to go" />
        <StatCard label="Earnings today" value="Rs. 2,400" note="Rs. 400 per delivery" tone="success" />
        <StatCard label="Rating" value="4.9" note="Based on 128 reviews" tone="warning" />
        <StatCard label="On-time rate" value="97%" note="This week" tone="info" />
      </div>

      <Card className="mt-7 overflow-hidden" id="assignments">
        <div className="p-5 pb-3">
          <h2 className="text-lg font-bold text-dark">Upcoming assignments</h2>
          <p className="mt-1 text-sm text-muted">Accept a pending job to add it to your route.</p>
        </div>
        <Table className="rounded-none border-0" columns={columns} rows={assignments} />
      </Card>

      <Card className="mt-5 flex flex-wrap items-center justify-between gap-5 border-orange-100 bg-orange-50 p-6">
        <div>
          <h2 className="text-lg font-bold text-dark">Next delivery in 42 minutes</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
            Pick up at Karachi Biryani House by 12:45 PM and deliver to Gulshan-e-Iqbal by 1:00 PM.
          </p>
          <Button
            as={Link}
            className="mt-4 min-h-10 px-4 text-sm"
            to={assignments[0] ? `/rider/deliveries/${assignments[0].id}` : '/rider/history'}
            variant="secondary"
          >
            View details
          </Button>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-dark">4.2 km</p>
          <p className="mt-2 text-sm font-semibold text-primary">Earning Rs. 350</p>
        </div>
      </Card>

    </section>
  )
}

export default RiderDashboard
