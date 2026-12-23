import { useMemo, useState } from 'react'
import { Bike, CircleDollarSign } from 'lucide-react'
import Card from '../../components/Card.jsx'
import Chip from '../../components/Chip.jsx'
import Pill from '../../components/Pill.jsx'
import Table from '../../components/Table.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { formatMoney } from '../../utils/formatters.js'

function DeliveryHistory() {
  const { deliveryHistory } = useDemoData()
  const [filter, setFilter] = useState('All')
  const visibleRows = useMemo(
    () => deliveryHistory.filter((item) => filter === 'All' || item.status === filter),
    [deliveryHistory, filter],
  )
  const earnings = deliveryHistory.reduce((total, item) => total + item.earning, 0)
  const columns = [
    { key: 'date', label: 'Date' },
    { key: 'orderId', label: 'Order' },
    { key: 'restaurant', label: 'Restaurant' },
    { key: 'dropoff', label: 'Delivered to' },
    { key: 'slot', label: 'Time slot' },
    { key: 'earning', label: 'Earning', render: (amount) => formatMoney(amount) },
    { key: 'status', label: 'Status', render: (status) => <Pill status={status}>{status}</Pill> },
  ]

  return (
    <div className="mx-auto max-w-[1160px]">
      <div>
        <p className="text-sm font-semibold text-primary">Your completed work</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">Delivery history</h1>
        <p className="mt-2 text-sm text-muted">Review your past deliveries and earnings.</p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-5">
          <span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-primary"><Bike size={21} /></span>
          <div><p className="text-sm text-muted">Deliveries completed</p><p className="mt-1 text-xl font-bold text-dark">{deliveryHistory.length}</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-5">
          <span className="grid size-11 place-items-center rounded-xl bg-green-50 text-green-700"><CircleDollarSign size={21} /></span>
          <div><p className="text-sm text-muted">Total earnings</p><p className="mt-1 text-xl font-bold text-dark">{formatMoney(earnings)}</p></div>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted">Average per delivery</p>
          <p className="mt-1 text-xl font-bold text-dark">{formatMoney(deliveryHistory.length ? Math.round(earnings / deliveryHistory.length) : 0)}</p>
        </Card>
      </div>
      <div className="mt-7 flex flex-wrap gap-2">
        {['All', 'Delivered', 'Late'].map((status) => (
          <Chip active={filter === status} key={status} onClick={() => setFilter(status)}>{status}</Chip>
        ))}
      </div>
      <Card className="mt-4 overflow-hidden p-0">
        <Table className="rounded-none border-0" columns={columns} rows={visibleRows} />
      </Card>
    </div>
  )
}

export default DeliveryHistory
