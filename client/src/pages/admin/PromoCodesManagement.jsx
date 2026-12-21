import { useState } from 'react'
import { Plus, Tag } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Input from '../../components/Input.jsx'
import Modal from '../../components/Modal.jsx'
import Pill from '../../components/Pill.jsx'
import Table from '../../components/Table.jsx'
import { demoPromoCodes } from '../../data/demoPromoCodes.js'
import { formatMoney } from '../../utils/formatters.js'

const initialCodes = demoPromoCodes.map((promo, index) => ({
  ...promo,
  status: 'Active',
  used: [128, 86, 74, 39, 61, 43][index],
  expiry: '31 Dec 2026',
}))

function PromoCodesManagement() {
  const [codes, setCodes] = useState(initialCodes)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  function openCreate() {
    setEditing({ code: '', discountType: 'percent', discountValue: 10, minimumOrder: 500, description: '', expiry: '31 Dec 2026', status: 'Active', used: 0 })
    setErrorMessage('')
  }

  function saveCode(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const code = String(formData.get('code') ?? '').trim().toUpperCase()
    const exists = codes.some((item) => item.code === code && item.code !== editing.originalCode)
    if (!code || exists) {
      setErrorMessage(exists ? 'That promo code already exists.' : 'Enter a promo code.')
      return
    }

    const discountType = String(formData.get('discountType'))
    const discountValue = Number(formData.get('discountValue'))
    const minimumOrder = Number(formData.get('minimumOrder'))
    if (
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      (discountType === 'percent' && discountValue > 100) ||
      !Number.isFinite(minimumOrder) ||
      minimumOrder < 0
    ) {
      setErrorMessage('Enter a valid discount and minimum order amount.')
      return
    }
    const promo = {
      code,
      discountType,
      discountValue,
      minimumOrder,
      label: discountType === 'percent' ? `${discountValue}% OFF` : `${formatMoney(discountValue)} OFF`,
      description: String(formData.get('description') ?? '').trim(),
      validity: `Min order ${formatMoney(minimumOrder)}`,
      expiry: String(formData.get('expiry') ?? '').trim(),
      status: editing.status ?? 'Active',
      used: editing.used ?? 0,
    }

    setCodes((current) => editing.originalCode
      ? current.map((item) => item.code === editing.originalCode ? promo : item)
      : [promo, ...current])
    setEditing(null)
    setErrorMessage('')
  }

  function toggleStatus(promo) {
    setCodes((current) => current.map((item) => (
      item.code === promo.code
        ? { ...item, status: item.status === 'Active' ? 'Inactive' : 'Active' }
        : item
    )))
  }

  function confirmDelete() {
    if (!deleting) return
    setCodes((current) => current.filter((item) => item.code !== deleting.code))
    setDeleting(null)
  }

  const columns = [
    { key: 'code', label: 'Promo code', render: (code) => <code className="font-bold text-primary">{code}</code> },
    { key: 'label', label: 'Discount' },
    { key: 'minimumOrder', label: 'Minimum order', render: (amount) => formatMoney(amount) },
    { key: 'expiry', label: 'Valid until' },
    { key: 'used', label: 'Used' },
    { key: 'status', label: 'Status', render: (status) => <Pill status={status}>{status}</Pill> },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, promo) => (
        <div className="flex flex-wrap gap-2">
          <Button
            className="min-h-9 px-3 text-xs"
            onClick={() => {
              setEditing({ ...promo, originalCode: promo.code })
              setErrorMessage('')
            }}
            variant="secondary"
          >
            Edit
          </Button>
          <Button className="min-h-9 px-3 text-xs" onClick={() => toggleStatus(promo)} variant="subtle">
            {promo.status === 'Active' ? 'Pause' : 'Activate'}
          </Button>
          <Button className="min-h-9 border-red-200 px-3 text-xs text-red-600 hover:bg-red-50" onClick={() => setDeleting(promo)} variant="secondary">
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Platform administration</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">Promo codes</h1>
          <p className="mt-2 text-sm text-muted">Create and manage customer offers.</p>
        </div>
        <Button onClick={openCreate}><Plus size={17} /> Create promo code</Button>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-5">
          <span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-primary"><Tag size={21} /></span>
          <div><p className="text-sm text-muted">Total codes</p><p className="mt-1 text-xl font-bold text-dark">{codes.length}</p></div>
        </Card>
        <Card className="p-5"><p className="text-sm text-muted">Active codes</p><p className="mt-1 text-xl font-bold text-dark">{codes.filter((item) => item.status === 'Active').length}</p></Card>
        <Card className="p-5"><p className="text-sm text-muted">Total redemptions</p><p className="mt-1 text-xl font-bold text-dark">{codes.reduce((sum, item) => sum + item.used, 0)}</p></Card>
      </div>
      <Card className="mt-6 overflow-hidden p-0">
        <Table className="rounded-none border-0" columns={columns} rows={codes} />
      </Card>

      {editing && (
        <Modal onClose={() => setEditing(null)} title={editing.originalCode ? 'Edit promo code' : 'Create promo code'}>
          <form className="grid gap-4" onSubmit={saveCode}>
            <Input autoCapitalize="characters" defaultValue={editing.code} id="promo-code" label="Promo code" maxLength={20} name="code" pattern="[A-Za-z0-9]+" placeholder="WEEKEND20" required />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium text-dark" htmlFor="discount-type">
                Discount type
                <select className="min-h-11 rounded-xl border border-border bg-white px-3.5 text-sm font-normal outline-none focus:border-primary" defaultValue={editing.discountType} id="discount-type" name="discountType">
                  <option value="percent">Percentage</option>
                  <option value="fixed">Fixed amount</option>
                </select>
              </label>
              <Input defaultValue={editing.discountValue} id="discount-value" label="Discount value" min="1" name="discountValue" required type="number" />
              <Input defaultValue={editing.minimumOrder} id="minimum-order" label="Minimum order (Rs.)" min="0" name="minimumOrder" required type="number" />
              <Input defaultValue={editing.expiry} id="promo-expiry" label="Valid until" name="expiry" placeholder="31 Dec 2026" required />
            </div>
            <Input defaultValue={editing.description} id="promo-description" label="Description" name="description" placeholder="Offer details" required />
            {errorMessage && <p className="text-sm text-red-600" role="alert">{errorMessage}</p>}
            <div className="flex justify-end gap-3">
              <Button onClick={() => setEditing(null)} variant="secondary">Cancel</Button>
              <Button type="submit">{editing.originalCode ? 'Save changes' : 'Create code'}</Button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal onClose={() => setDeleting(null)} title="Delete promo code?">
          <p className="text-sm leading-6 text-muted">
            <strong className="text-dark">{deleting.code}</strong> will be removed from customer offers.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button onClick={() => setDeleting(null)} variant="secondary">Keep code</Button>
            <Button className="bg-red-600 hover:bg-red-700" onClick={confirmDelete}>Delete code</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default PromoCodesManagement
