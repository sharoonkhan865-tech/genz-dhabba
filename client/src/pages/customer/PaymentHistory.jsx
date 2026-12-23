import { useMemo, useState } from 'react'
import { Download, ReceiptText } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Chip from '../../components/Chip.jsx'
import Pill from '../../components/Pill.jsx'
import Table from '../../components/Table.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { formatMoney } from '../../utils/formatters.js'

function PaymentHistory() {
  const { paymentHistory } = useDemoData()
  const [filter, setFilter] = useState('All')
  const visiblePayments = useMemo(
    () => paymentHistory.filter((payment) => filter === 'All' || payment.status === filter),
    [filter, paymentHistory],
  )
  const totalPaid = paymentHistory
    .filter((payment) => payment.status === 'Paid')
    .reduce((sum, payment) => sum + payment.amount, 0)

  const columns = [
    { key: 'date', label: 'Date' },
    { key: 'bookingId', label: 'Booking ID' },
    { key: 'restaurant', label: 'Restaurant' },
    { key: 'method', label: 'Method' },
    { key: 'amount', label: 'Amount', render: (amount) => formatMoney(amount) },
    {
      key: 'status',
      label: 'Status',
      render: (status) => <Pill status={status}>{status}</Pill>,
    },
    {
      key: 'actions',
      label: 'Receipt',
      render: (_, payment) => (
        <div className="flex items-center gap-2">
          <Button
            aria-label={`Print receipt for ${payment.bookingId}`}
            className="min-h-9 px-3 text-xs"
            onClick={() => window.print()}
            variant="secondary"
          >
            <Download size={14} /> Print
          </Button>
          <Link className="text-xs font-semibold text-primary hover:underline" to="/customer/bookings">
            Booking
          </Link>
        </div>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-9 sm:px-8">
        <div>
          <p className="text-sm font-semibold text-primary">Account activity</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">Payment history</h1>
          <p className="mt-2 text-sm text-muted">Review payments and print a receipt for your records.</p>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-sm text-muted">Total paid</p>
            <p className="mt-2 text-2xl font-bold text-dark">{formatMoney(totalPaid)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted">Transactions</p>
            <p className="mt-2 text-2xl font-bold text-dark">{paymentHistory.length}</p>
          </Card>
          <Card className="flex items-center gap-3 p-5">
            <span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-primary"><ReceiptText size={21} /></span>
            <div>
              <p className="text-sm font-semibold text-dark">Secure demo payments</p>
              <p className="mt-1 text-xs text-muted">Sample data only</p>
            </div>
          </Card>
        </div>
        <div className="mt-7 flex flex-wrap gap-2">
          {['All', 'Paid', 'Refunded'].map((status) => (
            <Chip active={filter === status} key={status} onClick={() => setFilter(status)}>
              {status}
            </Chip>
          ))}
        </div>
        <Card className="mt-4 overflow-hidden p-0">
          <Table className="rounded-none border-0" columns={columns} rows={visiblePayments} />
        </Card>
      </div>
    </div>
  )
}

export default PaymentHistory
