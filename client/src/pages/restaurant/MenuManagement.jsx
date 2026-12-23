import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Chip from '../../components/Chip.jsx'
import Input from '../../components/Input.jsx'
import Modal from '../../components/Modal.jsx'
import Table from '../../components/Table.jsx'
import { useAuth } from '../../context/useAuth.js'
import {
  createMenuItem,
  deleteMenuItem,
  getApiErrorMessage,
  getMenuItems,
  updateMenuItem,
} from '../../services/api.js'
import { formatMoney } from '../../utils/formatters.js'

const categories = ['All', 'Biryani', 'BBQ', 'Sides', 'Drinks', 'Desserts']
const emptyDish = {
  name: '',
  category: 'Biryani',
  price: '',
  description: '',
  available: true,
}

function mapMenuItem(item) {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    price: item.price,
    description: item.description,
    available: Boolean(item.is_available),
  }
}

function MenuManagement() {
  const { token, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [dishes, setDishes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [editingDish, setEditingDish] = useState()
  const [form, setForm] = useState(emptyDish)
  const [errors, setErrors] = useState({})
  const [deleteDish, setDeleteDish] = useState(null)

  useEffect(() => {
    let isCurrent = true

    async function loadMenu() {
      if (!token || !user?.id) {
        setDishes([])
        setPageError('Log in as a restaurant to manage menu items.')
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setPageError('')
      try {
        const result = await getMenuItems({ restaurant_id: user.id })
        if (isCurrent) setDishes(result.items.map(mapMenuItem))
      } catch (error) {
        if (isCurrent) setPageError(getApiErrorMessage(error, 'Unable to load menu items.'))
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    loadMenu()
    return () => {
      isCurrent = false
    }
  }, [token, user?.id])

  const filterCategories = useMemo(
    () => ['All', ...new Set([...categories.slice(1), ...dishes.map((dish) => dish.category)])],
    [dishes],
  )

  const filteredDishes = useMemo(() => {
    const query = search.trim().toLowerCase()
    return dishes.filter((dish) => {
      const matchesCategory = category === 'All' || dish.category === category
      const matchesSearch =
        !query ||
        dish.name.toLowerCase().includes(query) ||
        dish.category.toLowerCase().includes(query) ||
        dish.description.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [category, dishes, search])

  function openAdd() {
    if (!token) {
      navigate('/auth/restaurant', { state: { from: location } })
      return
    }
    setEditingDish(null)
    setForm(emptyDish)
    setErrors({})
    setPageError('')
  }

  function openEdit(dish) {
    setEditingDish(dish)
    setForm({ ...dish, price: String(dish.price) })
    setErrors({})
    setPageError('')
  }

  function closeForm() {
    setEditingDish(undefined)
    setErrors({})
  }

  async function saveDish(event) {
    event.preventDefault()
    const nextErrors = {}
    const price = Number(form.price)

    if (!form.name.trim()) nextErrors.name = 'Dish name is required.'
    if (!Number.isFinite(price) || price <= 0) nextErrors.price = 'Price must be greater than 0.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    if (!token) {
      navigate('/auth/restaurant', { state: { from: location } })
      return
    }

    const item = {
      name: form.name.trim(),
      category: form.category,
      price,
      description: form.description.trim(),
      is_available: form.available,
    }

    setIsSaving(true)
    setErrors({})
    setPageError('')
    try {
      if (editingDish) {
        const result = await updateMenuItem(editingDish.id, item)
        const updatedDish = mapMenuItem(result.item)
        setDishes((current) => current.map((dish) => dish.id === editingDish.id ? updatedDish : dish))
      } else {
        const result = await createMenuItem(item)
        setDishes((current) => [mapMenuItem(result.item), ...current])
      }
      setEditingDish(undefined)
    } catch (error) {
      setErrors({ form: getApiErrorMessage(error, 'Unable to save this menu item.') })
    } finally {
      setIsSaving(false)
    }
  }

  async function toggleAvailability(dish) {
    if (!token) {
      navigate('/auth/restaurant', { state: { from: location } })
      return
    }

    setIsSaving(true)
    setPageError('')
    try {
      const result = await updateMenuItem(dish.id, { is_available: !dish.available })
      const updatedDish = mapMenuItem(result.item)
      setDishes((current) => current.map((item) => item.id === dish.id ? updatedDish : item))
    } catch (error) {
      setPageError(getApiErrorMessage(error, 'Unable to update availability.'))
    } finally {
      setIsSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteDish) return
    if (!token) {
      navigate('/auth/restaurant', { state: { from: location } })
      return
    }

    setIsSaving(true)
    setPageError('')
    try {
      await deleteMenuItem(deleteDish.id)
      setDishes((current) => current.filter((dish) => dish.id !== deleteDish.id))
      setDeleteDish(null)
    } catch (error) {
      setPageError(getApiErrorMessage(error, 'Unable to delete this menu item.'))
    } finally {
      setIsSaving(false)
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Item',
      render: (_, dish) => (
        <div className="min-w-52">
          <p className="font-semibold text-dark">{dish.name}</p>
          <p className="mt-1 text-xs text-muted">{dish.description}</p>
        </div>
      ),
    },
    { key: 'category', label: 'Category' },
    {
      key: 'price',
      label: 'Price',
      render: (price) => <span className="font-semibold">{formatMoney(price)}</span>,
    },
    {
      key: 'available',
      label: 'Available',
      render: (available, dish) => (
        <button
          aria-checked={available}
          aria-label={`${available ? 'Disable' : 'Enable'} ${dish.name}`}
          className={`relative h-6 w-11 rounded-full transition ${available ? 'bg-primary' : 'bg-slate-300'}`}
          disabled={isSaving}
          onClick={() => toggleAvailability(dish)}
          role="switch"
          type="button"
        >
          <span
            className={`absolute top-1 size-4 rounded-full bg-white transition ${available ? 'left-6' : 'left-1'}`}
          />
        </button>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, dish) => (
        <div className="flex items-center gap-2">
          <Button
            aria-label={`Edit ${dish.name}`}
            className="min-h-9 px-3 text-xs"
            disabled={isSaving}
            onClick={() => openEdit(dish)}
            variant="secondary"
          >
            <Pencil size={14} /> Edit
          </Button>
          <Button
            aria-label={`Delete ${dish.name}`}
            className="min-h-9 border-red-200 px-3 text-xs text-red-600 hover:bg-red-50"
            disabled={isSaving}
            onClick={() => setDeleteDish(dish)}
            variant="secondary"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-dark">Menu Management</h1>
          <p className="mt-2 text-sm text-muted">Add, edit and hide your menu items.</p>
        </div>
        <Button disabled={isLoading || isSaving} onClick={openAdd}>
          <Plus size={18} /> Add new item
        </Button>
      </div>

      {pageError && (
        <p className="mt-4 text-sm text-red-600" role="alert">
          {pageError}
          {!token && (
            <>
              {' '}
              <Link className="font-semibold underline" to="/auth/restaurant" state={{ from: location }}>
                Log in
              </Link>
            </>
          )}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {filterCategories.map((item) => (
            <Chip active={category === item} key={item} onClick={() => setCategory(item)}>
              {item}
            </Chip>
          ))}
        </div>
        <label className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-border bg-white px-3 text-muted sm:w-64">
          <Search size={17} />
          <input
            className="min-w-0 flex-1 bg-transparent text-sm text-dark outline-none placeholder:text-muted"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search menu"
            type="search"
            value={search}
          />
        </label>
      </div>

      <Card className="mt-5 overflow-hidden">
        {isLoading
          ? <p className="p-8 text-center text-sm text-muted">Loading menu items…</p>
          : <Table className="rounded-none border-0" columns={columns} rows={filteredDishes} />}
      </Card>
      <p className="mt-3 text-xs text-muted">
        Showing {filteredDishes.length} of {dishes.length} menu items.
      </p>

      {editingDish !== undefined && (
        <Modal
          onClose={closeForm}
          title={editingDish ? 'Edit menu item' : 'Add new menu item'}
        >
          <form className="grid gap-4" onSubmit={saveDish}>
            <Input
              autoFocus
              error={errors.name}
              id="dish-name"
              label="Item name"
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Chicken Biryani"
              required
              value={form.name}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium text-dark" htmlFor="dish-category">
                Category
                <select
                  className="min-h-11 rounded-xl border border-border bg-white px-3.5 text-sm font-normal outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                  id="dish-category"
                  onChange={(event) =>
                    setForm((current) => ({ ...current, category: event.target.value }))
                  }
                  value={form.category}
                >
                  {[...new Set([...categories.filter((item) => item !== 'All'), form.category])].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                error={errors.price}
                id="dish-price"
                label="Price (Rs.)"
                min="0.01"
                onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                placeholder="650"
                required
                step="0.01"
                type="number"
                value={form.price}
              />
            </div>
            <label className="grid gap-1.5 text-sm font-medium text-dark" htmlFor="dish-description">
              Description
              <textarea
                className="min-h-20 rounded-xl border border-border px-3.5 py-3 text-sm font-normal outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                id="dish-description"
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                placeholder="A short description of the dish"
                value={form.description}
              />
            </label>
            <label className="flex items-center justify-between gap-4 text-sm font-medium text-dark">
              Available for booking
              <input
                checked={form.available}
                className="size-4 accent-orange-500"
                onChange={(event) =>
                  setForm((current) => ({ ...current, available: event.target.checked }))
                }
                type="checkbox"
              />
            </label>
            {errors.form && (
              <p className="text-sm text-red-600" role="alert">
                {errors.form}
              </p>
            )}
            <div className="mt-2 flex justify-end gap-3">
              <Button disabled={isSaving} onClick={closeForm} variant="secondary">
                Cancel
              </Button>
              <Button disabled={isSaving} type="submit">
                {isSaving ? 'Saving…' : editingDish ? 'Save changes' : 'Add item'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {deleteDish && (
        <Modal onClose={() => setDeleteDish(null)} title="Delete menu item?">
          <p className="text-sm leading-6 text-muted">
            Delete <strong className="text-dark">{deleteDish.name}</strong> from your menu? This
            action cannot be undone in this demo.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button disabled={isSaving} onClick={() => setDeleteDish(null)} variant="secondary">
              Keep item
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 focus-visible:outline-red-600"
              disabled={isSaving}
              onClick={confirmDelete}
            >
              {isSaving ? 'Deleting…' : 'Delete item'}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  )
}

export default MenuManagement
