import { useState } from 'react'
import { MapPin, Pencil, Plus, Trash2, UserRound } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Input from '../../components/Input.jsx'
import Modal from '../../components/Modal.jsx'
import Pill from '../../components/Pill.jsx'
import { useAuth } from '../../context/useAuth.js'

const sampleAddresses = [
  { id: 'home', label: 'Home', address: 'House 12, Block 5, Gulshan-e-Iqbal, Karachi', note: 'Near the community park', isDefault: true },
  { id: 'work', label: 'Work', address: 'Suite 203, Shahrah-e-Faisal, Karachi', note: 'Office reception', isDefault: false },
]

function Profile() {
  const { user, updateUser } = useAuth()
  const [addresses, setAddresses] = useState(user?.addresses ?? sampleAddresses)
  const [editingAddress, setEditingAddress] = useState(null)
  const [notice, setNotice] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  function saveProfile(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const phone = String(formData.get('phone') ?? '').trim()
    if (!name || !phone) {
      setErrorMessage('Name and phone number are required.')
      return
    }
    updateUser({ name, phone })
    setErrorMessage('')
    setNotice('Your profile details have been saved.')
  }

  function saveAddress(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const address = {
      id: editingAddress?.id ?? `address-${Date.now()}`,
      label: String(formData.get('label')).trim(),
      address: String(formData.get('address')).trim(),
      note: String(formData.get('note')).trim(),
      isDefault: editingAddress?.isDefault ?? addresses.length === 0,
    }
    const nextAddresses = editingAddress
      ? addresses.map((item) => (item.id === editingAddress.id ? address : item))
      : [...addresses, address]
    setAddresses(nextAddresses)
    updateUser({ addresses: nextAddresses })
    setEditingAddress(null)
    setNotice('Address saved.')
  }

  function setDefault(addressId) {
    const nextAddresses = addresses.map((item) => ({ ...item, isDefault: item.id === addressId }))
    setAddresses(nextAddresses)
    updateUser({ addresses: nextAddresses })
    setNotice('Default delivery address updated.')
  }

  function deleteAddress(addressId) {
    const remaining = addresses.filter((item) => item.id !== addressId)
    const nextAddresses = remaining.map((item, index) => ({
      ...item,
      isDefault: remaining.some((address) => address.isDefault) ? item.isDefault : index === 0,
    }))
    setAddresses(nextAddresses)
    updateUser({ addresses: nextAddresses })
    setNotice('Address removed.')
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-5xl px-5 py-9 sm:px-8">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-orange-100 text-primary"><UserRound size={27} /></span>
          <div>
            <p className="text-sm font-semibold text-primary">Account settings</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">My profile</h1>
          </div>
        </div>
        {notice && <p className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">{notice}</p>}
        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-bold text-dark">Personal information</h2>
            <form className="mt-5 grid gap-4" onSubmit={saveProfile}>
              <Input autoComplete="name" defaultValue={user?.name ?? ''} id="profile-name" label="Full name" name="name" required />
              <Input autoComplete="email" defaultValue={user?.email ?? ''} id="profile-email" label="Email address" name="email" readOnly type="email" />
              <Input autoComplete="tel" defaultValue={user?.phone ?? ''} id="profile-phone" label="Phone number" name="phone" required type="tel" />
              {errorMessage && <p className="text-sm text-red-600" role="alert">{errorMessage}</p>}
              <Button className="mt-1 w-full" type="submit">Save changes</Button>
            </form>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-dark">Saved addresses</h2>
                <p className="mt-1 text-sm text-muted">Choose where your pre-bookings arrive.</p>
              </div>
              <Button className="min-h-10 px-3 text-xs" onClick={() => setEditingAddress({})}>
                <Plus size={15} /> Add address
              </Button>
            </div>
            <div className="mt-5 grid gap-3">
              {addresses.map((address) => (
                <div className="rounded-xl border border-border p-4" key={address.id}>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-1 shrink-0 text-primary" size={18} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-dark">{address.label}</h3>
                        {address.isDefault && <Pill status="accepted">Default</Pill>}
                      </div>
                      <p className="mt-1 text-sm leading-5 text-muted">{address.address}</p>
                      {address.note && <p className="mt-1 text-xs text-muted">{address.note}</p>}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {!address.isDefault && (
                          <button className="text-xs font-semibold text-primary hover:underline" onClick={() => setDefault(address.id)} type="button">
                            Set as default
                          </button>
                        )}
                        <button className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-dark" onClick={() => setEditingAddress(address)} type="button">
                          <Pencil size={12} /> Edit
                        </button>
                        <button className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline" onClick={() => deleteAddress(address.id)} type="button">
                          <Trash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {addresses.length === 0 && <p className="rounded-xl bg-surface p-5 text-sm text-muted">No saved addresses yet. Add one to speed up checkout.</p>}
            </div>
          </Card>
        </div>
      </div>

      {editingAddress && (
        <Modal onClose={() => setEditingAddress(null)} title={editingAddress.id ? 'Edit address' : 'Add a delivery address'}>
          <form className="grid gap-4" onSubmit={saveAddress}>
            <Input defaultValue={editingAddress.label ?? ''} id="address-label" label="Address label" name="label" placeholder="Home, Work..." required />
            <label className="grid gap-1.5 text-sm font-medium text-dark" htmlFor="address-line">
              Full address
              <textarea
                className="min-h-24 rounded-xl border border-border px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                defaultValue={editingAddress.address ?? ''}
                id="address-line"
                name="address"
                placeholder="Street, area, city"
                required
              />
            </label>
            <Input defaultValue={editingAddress.note ?? ''} id="address-note" label="Delivery note (optional)" name="note" placeholder="Landmark or instructions" />
            <div className="flex justify-end gap-3">
              <Button onClick={() => setEditingAddress(null)} variant="secondary">Cancel</Button>
              <Button type="submit">Save address</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default Profile
