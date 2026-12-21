import { useMemo, useState } from 'react'
import { Search, ShieldCheck, UsersRound } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import Table from '../../components/Table.jsx'

const startingUsers = [
  { id: 'USR-1001', name: 'Ali Raza', email: 'ali.raza@example.com', role: 'Customer', joined: '18 Dec 2026', status: 'Active' },
  { id: 'RST-2104', name: 'Karachi Biryani House', email: 'hello@karachibiryani.example', role: 'Restaurant', joined: '20 Dec 2026', status: 'Pending' },
  { id: 'RID-3120', name: 'Bilal Ahmed', email: 'bilal.ahmed@example.com', role: 'Rider', joined: '21 Dec 2026', status: 'Pending' },
  { id: 'RST-2107', name: 'Pizza Corner', email: 'orders@pizzacorner.example', role: 'Restaurant', joined: '16 Dec 2026', status: 'Active' },
  { id: 'RID-3123', name: 'Usman Ali', email: 'usman.ali@example.com', role: 'Rider', joined: '12 Dec 2026', status: 'Suspended' },
  { id: 'USR-1018', name: 'Sara Khan', email: 'sara.khan@example.com', role: 'Customer', joined: '11 Dec 2026', status: 'Active' },
]

function UsersApprovals() {
  const [users, setUsers] = useState(startingUsers)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const pendingCount = users.filter((user) => user.status === 'Pending').length
  const visibleUsers = useMemo(
    () => users.filter((user) => {
      const matchesQuery = `${user.name} ${user.email} ${user.id}`.toLowerCase().includes(query.trim().toLowerCase())
      return matchesQuery && (roleFilter === 'All' || user.role === roleFilter)
    }),
    [query, roleFilter, users],
  )

  function updateStatus(userId, status) {
    setUsers((current) => current.map((user) => (user.id === userId ? { ...user, status } : user)))
  }

  const columns = [
    { key: 'id', label: 'User ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'joined', label: 'Joined' },
    { key: 'status', label: 'Status', render: (status) => <Pill status={status}>{status}</Pill> },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, user) => user.status === 'Pending' ? (
        <div className="flex gap-2">
          <Button className="min-h-9 px-3 text-xs" onClick={() => updateStatus(user.id, 'Active')}>Approve</Button>
          <Button className="min-h-9 border-red-200 px-3 text-xs text-red-600 hover:bg-red-50" onClick={() => updateStatus(user.id, 'Rejected')} variant="secondary">Reject</Button>
        </div>
      ) : (
        <Button
          className="min-h-9 px-3 text-xs"
          onClick={() => updateStatus(user.id, user.status === 'Suspended' ? 'Active' : 'Suspended')}
          variant="secondary"
        >
          {user.status === 'Suspended' ? 'Activate' : 'Suspend'}
        </Button>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-[1200px]">
      <div>
        <p className="text-sm font-semibold text-primary">Platform administration</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">Users & approvals</h1>
        <p className="mt-2 text-sm text-muted">Review restaurant and rider accounts and manage platform access.</p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-5">
          <span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-primary"><UsersRound size={21} /></span>
          <div><p className="text-sm text-muted">Total accounts</p><p className="mt-1 text-xl font-bold text-dark">{users.length}</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-5">
          <span className="grid size-11 place-items-center rounded-xl bg-amber-50 text-amber-700"><ShieldCheck size={21} /></span>
          <div><p className="text-sm text-muted">Awaiting approval</p><p className="mt-1 text-xl font-bold text-dark">{pendingCount}</p></div>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted">Active accounts</p>
          <p className="mt-1 text-xl font-bold text-dark">{users.filter((user) => user.status === 'Active').length}</p>
        </Card>
      </div>
      <Card className="mt-6 overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-border px-3 text-muted">
            <Search size={16} />
            <span className="sr-only">Search users</span>
            <input className="h-10 min-w-0 flex-1 text-sm text-dark outline-none" onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email or ID" value={query} />
          </label>
          <label className="text-sm text-muted">
            <span className="sr-only">Filter by role</span>
            <select className="h-10 rounded-xl border border-border bg-white px-3 text-dark outline-none focus:border-primary" onChange={(event) => setRoleFilter(event.target.value)} value={roleFilter}>
              {['All', 'Customer', 'Restaurant', 'Rider'].map((role) => <option key={role} value={role}>{role === 'All' ? 'All roles' : role}</option>)}
            </select>
          </label>
        </div>
        <Table className="rounded-none border-0" columns={columns} rows={visibleUsers} />
      </Card>
    </div>
  )
}

export default UsersApprovals
