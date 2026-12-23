import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Chip from '../../components/Chip.jsx'
import Input from '../../components/Input.jsx'
import Modal from '../../components/Modal.jsx'
import Table from '../../components/Table.jsx'
import { formatMoney } from '../../utils/formatters.js'

const initialDishes = [
  {
    id: 'dish-chicken-biryani',
    name: 'Chicken Biryani',
    category: 'Biryani',
    price: 650,
    maxOrders: 20,
    description: 'Basmati rice with spiced chicken and raita.',
    available: true,
  },
  {
    id: 'dish-beef-biryani',
    name: 'Beef Biryani',
    category: 'Biryani',
    price: 720,
    maxOrders: 15,
    description: 'Slow-cooked beef with rice and special masala.',
    available: true,
  },
  {
    id: 'dish-chicken-tikka',
    name: 'Chicken Tikka (4 pcs)',
    category: 'BBQ',
    price: 560,
    maxOrders: 12,
    description: 'Charcoal-grilled tikka with mint chutney.',
    available: true,
  },
  {
    id: 'dish-seekh-kebab',
    name: 'Seekh Kebab (6 pcs)',
    category: 'BBQ',
    price: 620,
    maxOrders: 10,
    description: 'Juicy seekh kebabs, served with chutney.',
    available: false,
  },
  {
    id: 'dish-raita',
    name: 'Raita and Salad',
    category: 'Sides',
    price: 120,
    maxOrders: 40,
    description: 'Fresh yogurt raita with a crisp salad.',
    available: true,
  },
  {
    id: 'dish-zeera-rice',
    name: 'Zeera Rice',
    category: 'Sides',
    price: 250,
    maxOrders: 25,
    description: 'Fragrant basmati rice with toasted cumin.',
    available: true,
  },
  {
    id: 'dish-cold-drink',
    name: 'Cold Drink (1.5 L)',
    category: 'Drinks',
    price: 180,
    maxOrders: 50,
    description: 'Chilled soft drink to share.',
    available: true,
  },
  {
    id: 'dish-mint-lemonade',
    name: 'Mint Lemonade',
    category: 'Drinks',
    price: 150,
    maxOrders: 30,
    description: 'Fresh lemon, mint, and sparkling water.',
    available: false,
  },
  {
    id: 'dish-kheer',
    name: 'Kheer',
    category: 'Desserts',
    price: 200,
    maxOrders: 20,
    description: 'Creamy rice pudding with cardamom.',
    available: true,
  },
]

const categories = ['All', 'Biryani', 'BBQ', 'Sides', 'Drinks', 'Desserts']
const emptyDish = {
  name: '',
  category: 'Biryani',
  price: '',
  maxOrders: 20,
  description: '',
  available: true,
}

function MenuManagement() {
  const [dishes, setDishes] = useState(initialDishes)
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [editingDish, setEditingDish] = useState()
  const [form, setForm] = useState(emptyDish)
  const [errors, setErrors] = useState({})
  const [deleteDish, setDeleteDish] = useState(null)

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
    setEditingDish(null)
    setForm(emptyDish)
    setErrors({})
  }

  function openEdit(dish) {
    setEditingDish(dish)
    setForm({ ...dish, price: String(dish.price) })
    setErrors({})
  }

  function closeForm() {
    setEditingDish(undefined)
    setErrors({})
  }

  function saveDish(event) {
    event.preventDefault()
    const nextErrors = {}
    const price = Number(form.price)
    const maxOrders = Number(form.maxOrders)

    if (!form.name.trim()) nextErrors.name = 'Dish name is required.'
    if (!Number.isFinite(price) || price <= 0) nextErrors.price = 'Price must be greater than 0.'
    if (!Number.isInteger(maxOrders) || maxOrders < 1) {
      nextErrors.maxOrders = 'Enter at least 1 order per slot.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const updatedDish = {
      ...form,
      id: editingDish?.id ?? `dish-${Date.now()}`,
      name: form.name.trim(),
      price,
      maxOrders,
      description: form.description.trim(),
    }

    if (editingDish) {
      setDishes((current) =>
        current.map((dish) => (dish.id === editingDish.id ? updatedDish : dish)),
      )
    } else {
      setDishes((current) => [updatedDish, ...current])
    }
    setEditingDish(undefined)
    setErrors({})
  }

  function toggleAvailability(dishId) {
    setDishes((current) =>
      current.map((dish) =>
        dish.id === dishId ? { ...dish, available: !dish.available } : dish,
      ),
    )
  }

  const columns = [
    {
      key: 'name',
      label: 'Item',
      render: (_, dish) => (
        <div className="min-w-52">
          <p className="font-semibold text-dark">{dish.name}</p>
          <p className="mt-1 text-xs text-muted">Max {dish.maxOrders} orders per slot</p>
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
          onClick={() => toggleAvailability(dish.id)}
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
            onClick={() => openEdit(dish)}
            variant="secondary"
          >
            <Pencil size={14} /> Edit
          </Button>
          <Button
            aria-label={`Delete ${dish.name}`}
            className="min-h-9 border-red-200 px-3 text-xs text-red-600 hover:bg-red-50"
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
        <Button onClick={openAdd}>
          <Plus size={18} /> Add new item
        </Button>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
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
        <Table
          className="rounded-none border-0"
          columns={columns}
          rows={filteredDishes}
        />
      </Card>
      <p className="mt-3 text-xs text-muted">
        Showing {filteredDishes.length} of {dishes.length} menu items. Availability changes apply
        immediately in this demo.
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
                  {categories.filter((item) => item !== 'All').map((item) => (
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
            <Input
              error={errors.maxOrders}
              id="dish-max-orders"
              label="Max orders per slot"
              min="1"
              onChange={(event) =>
                setForm((current) => ({ ...current, maxOrders: event.target.value }))
              }
              required
              type="number"
              value={form.maxOrders}
            />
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
              <Button onClick={closeForm} variant="secondary">
                Cancel
              </Button>
              <Button type="submit">{editingDish ? 'Save changes' : 'Add item'}</Button>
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
            <Button onClick={() => setDeleteDish(null)} variant="secondary">
              Keep item
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 focus-visible:outline-red-600"
              onClick={() => {
                setDishes((current) => current.filter((dish) => dish.id !== deleteDish.id))
                setDeleteDish(null)
              }}
            >
              Delete item
            </Button>
          </div>
        </Modal>
      )}
    </section>
  )
}

export default MenuManagement
