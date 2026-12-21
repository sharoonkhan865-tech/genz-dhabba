import { useState } from 'react'
import DemoDataContext from './demo-data-context.js'
import { demoPromoCodes } from '../data/demoPromoCodes.js'

function localDateValue(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function makeBookingDate(offsetMinutes) {
  return new Date(Date.now() + offsetMinutes * 60_000).toISOString()
}

function makeInitialBookings() {
  return [
    {
      id: 'GD-20481',
      restaurantId: 'karachi-biryani',
      restaurant: 'Karachi Biryani House',
      items: '2 x Chicken Biryani, 1 x Raita and Salad',
      startAt: makeBookingDate(240),
      total: 1430,
      status: 'Pre-booked',
    },
    {
      id: 'GD-20483',
      restaurantId: 'pizza-corner',
      restaurant: 'Pizza Corner',
      items: '1 x Large Fajita Pizza, 2 x Cola',
      startAt: makeBookingDate(90),
      total: 1850,
      status: 'Accepted',
    },
    {
      id: 'GD-20490',
      restaurantId: 'lahore-tikka',
      restaurant: 'Lahore Tikka Point',
      items: '4 x Chicken Tikka, 4 x Naan',
      startAt: makeBookingDate(24 * 60),
      total: 2240,
      status: 'Accepted',
    },
    {
      id: 'GD-20455',
      restaurantId: 'lahore-tikka',
      restaurant: 'Lahore Tikka Point',
      items: '2 x Chicken Tikka, 2 x Naan',
      startAt: makeBookingDate(-48 * 60),
      total: 1120,
      status: 'Delivered',
    },
  ]
}

const initialCart = [
  {
    id: 'chicken-biryani',
    name: 'Chicken Biryani',
    category: 'Biryani',
    price: 650,
    quantity: 2,
    restaurantId: 'karachi-biryani',
    restaurant: 'Karachi Biryani House',
  },
  {
    id: 'raita-salad',
    name: 'Raita and Salad',
    category: 'Sides',
    price: 120,
    quantity: 1,
    restaurantId: 'karachi-biryani',
    restaurant: 'Karachi Biryani House',
  },
  {
    id: 'cold-drink',
    name: 'Cold Drink (1.5 L)',
    category: 'Drinks',
    price: 180,
    quantity: 1,
    restaurantId: 'karachi-biryani',
    restaurant: 'Karachi Biryani House',
  },
]

const initialRestaurantOrders = [
  {
    id: 'GD-20481',
    slot: '1:00 PM',
    customer: 'Ali Raza',
    phone: '+92 300 1234567',
    total: 1430,
    subtotal: 1600,
    promo: 320,
    status: 'Pending',
    startAt: makeBookingDate(135),
    items: [
      { name: 'Chicken Biryani', quantity: 2, price: 650 },
      { name: 'Raita and Salad', quantity: 1, price: 120 },
      { name: 'Cold Drink (1.5 L)', quantity: 1, price: 180 },
    ],
    address: 'House 12, Block 5, Gulshan-e-Iqbal, Karachi',
    note: 'Less spicy, please.',
    payment: 'Paid online (Visa Card)',
  },
  {
    id: 'GD-20484',
    slot: '1:00 PM',
    customer: 'Sara Khan',
    phone: '+92 321 7654321',
    total: 2100,
    subtotal: 2450,
    promo: 500,
    status: 'Pending',
    startAt: makeBookingDate(135),
    items: [{ name: 'Family Biryani', quantity: 1, price: 2450 }],
    address: 'Block 7, Clifton, Karachi',
    note: '',
    payment: 'Paid online (JazzCash)',
  },
  {
    id: 'GD-20488',
    slot: '1:30 PM',
    customer: 'Usman Ali',
    phone: '+92 333 4445556',
    total: 890,
    subtotal: 890,
    promo: 0,
    status: 'Pending',
    startAt: makeBookingDate(165),
    items: [{ name: 'Chicken Biryani', quantity: 1, price: 650 }, { name: 'Zeera Rice', quantity: 1, price: 240 }],
    address: 'DHA Phase 5, Karachi',
    note: '',
    payment: 'Paid online (Visa Card)',
  },
  {
    id: 'GD-20492',
    slot: '2:00 PM',
    customer: 'Hina Malik',
    phone: '+92 311 2223344',
    total: 1760,
    subtotal: 1760,
    promo: 0,
    status: 'Accepted',
    startAt: makeBookingDate(195),
    items: [{ name: 'Beef Biryani', quantity: 2, price: 880 }],
    address: 'PECHS Block 6, Karachi',
    note: '',
    payment: 'Paid online (Easypaisa)',
  },
]

const initialAssignments = [
  {
    id: 'GD-20481',
    pickup: 'Karachi Biryani House',
    pickupAddress: 'Shop 4, Gulshan Market, Karachi',
    dropoff: 'Ali Raza',
    dropoffAddress: 'House 12, Block 5, Gulshan-e-Iqbal, Karachi',
    slot: '1:00 - 1:30 PM',
    items: '2 x Chicken Biryani, 1 x Raita and Salad',
    distance: '4.2 km',
    earning: 350,
    status: 'Assigned',
  },
  {
    id: 'GD-20483',
    pickup: 'Lahore Tikka Point',
    pickupAddress: 'DHA Phase 5, Karachi',
    dropoff: 'Sara Khan',
    dropoffAddress: 'DHA Phase 5, Karachi',
    slot: '1:30 - 2:00 PM',
    items: '4 x Chicken Tikka, 4 x Naan',
    distance: '5.1 km',
    earning: 400,
    status: 'Assigned',
  },
  {
    id: 'GD-20490',
    pickup: 'Pizza Corner',
    pickupAddress: 'Shop 2, Clifton Block 2',
    dropoff: 'Usman Ali',
    dropoffAddress: 'Clifton Block 2, Karachi',
    slot: '7:30 - 8:00 PM',
    items: '1 x Large Fajita Pizza, 2 x Cola',
    distance: '3.8 km',
    earning: 350,
    status: 'Pending',
  },
  {
    id: 'GD-20495',
    pickup: 'Burger Lab',
    pickupAddress: 'North Nazimabad, Karachi',
    dropoff: 'Hina Malik',
    dropoffAddress: 'North Nazimabad, Karachi',
    slot: '8:00 - 8:30 PM',
    items: '2 x Zinger Burger, 1 x Fries',
    distance: '6.3 km',
    earning: 420,
    status: 'Pending',
  },
]

const initialDeliveryHistory = [
  { date: '21 Dec', orderId: 'GD-20470', restaurant: 'Pizza Corner', dropoff: 'Clifton Block 2', slot: '12:30 - 1:00 PM', earning: 400, status: 'Delivered' },
  { date: '20 Dec', orderId: 'GD-20455', restaurant: 'Lahore Tikka Point', dropoff: 'DHA Phase 5', slot: '8:00 - 8:30 PM', earning: 450, status: 'Delivered' },
  { date: '20 Dec', orderId: 'GD-20449', restaurant: 'Burger Lab', dropoff: 'North Nazimabad', slot: '7:30 - 8:00 PM', earning: 380, status: 'Delivered' },
  { date: '19 Dec', orderId: 'GD-20431', restaurant: 'Zaiqa Dhaba', dropoff: 'Gulshan-e-Maymar', slot: '1:30 - 2:00 PM', earning: 420, status: 'Late' },
]

const tomorrow = new Date()
tomorrow.setDate(tomorrow.getDate() + 1)

export function DemoDataProvider({ children }) {
  const [bookings, setBookings] = useState(makeInitialBookings)
  const [cartItems, setCartItems] = useState(initialCart)
  const [restaurantOrders, setRestaurantOrders] = useState(initialRestaurantOrders)
  const [assignments, setAssignments] = useState(initialAssignments)
  const [deliveryHistory, setDeliveryHistory] = useState(initialDeliveryHistory)
  const [paymentHistory, setPaymentHistory] = useState([
    { date: '21 Dec 2026', bookingId: 'GD-20481', restaurant: 'Karachi Biryani House', method: 'Visa Card', amount: 1430, status: 'Paid' },
    { date: '20 Dec 2026', bookingId: 'GD-20466', restaurant: 'Pizza Corner', method: 'JazzCash', amount: 1850, status: 'Paid' },
    { date: '13 Dec 2026', bookingId: 'GD-20390', restaurant: 'Lahore Tikka Point', method: 'Visa Card', amount: 2240, status: 'Paid' },
    { date: '09 Dec 2026', bookingId: 'GD-20344', restaurant: 'Burger Lab', method: 'Easypaisa', amount: 1120, status: 'Paid' },
    { date: '02 Dec 2026', bookingId: 'GD-20291', restaurant: 'Zaiqa Dhaba', method: 'Visa Card', amount: 1286, status: 'Refunded' },
  ])
  const [selectedSlot, setSelectedSlot] = useState({
    date: localDateValue(tomorrow),
    time: '13:00',
  })
  const [promoCode, setPromoCode] = useState('GENZ20')
  const [address, setAddress] = useState('House 12, Block 5, Gulshan-e-Iqbal, Karachi')
  const [orderNote, setOrderNote] = useState('')

  function addCartItem(item) {
    setCartItems((current) => {
      const existing = current.find((cartItem) => cartItem.id === item.id)

      if (existing) {
        return current.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem,
        )
      }

      return [...current, { ...item, quantity: 1 }]
    })
  }

  function replaceCartWithItem(item) {
    setCartItems([{ ...item, quantity: 1 }])
  }

  function changeCartQuantity(itemId, quantity) {
    setCartItems((current) =>
      quantity < 1
        ? current.filter((item) => item.id !== itemId)
        : current.map((item) =>
            item.id === itemId ? { ...item, quantity: Math.floor(quantity) } : item,
          ),
    )
  }

  function addBooking(booking) {
    const newBooking = {
      ...booking,
      id: `GD-${Date.now().toString().slice(-6)}`,
    }
    setBookings((current) => [newBooking, ...current])
    return newBooking
  }

  function updateBooking(bookingId, changes) {
    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingId ? { ...booking, ...changes } : booking,
      ),
    )
  }

  function updateRestaurantOrder(orderId, changes) {
    setRestaurantOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, ...changes } : order)),
    )
  }

  function updateAssignment(assignmentId, status) {
    const assignment = assignments.find((item) => item.id === assignmentId)
    if (!assignment) return

    setAssignments((current) =>
      current.map((item) => (item.id === assignmentId ? { ...item, status } : item)),
    )
    if (status === 'Delivered') {
      setDeliveryHistory((current) => [
        {
          date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
          orderId: assignment.id,
          restaurant: assignment.pickup,
          dropoff: assignment.dropoffAddress,
          slot: assignment.slot,
          earning: assignment.earning,
          status: 'Delivered',
        },
        ...current,
      ])
    }
  }

  function addPayment(payment) {
    setPaymentHistory((current) => [payment, ...current])
  }

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const activePromo = demoPromoCodes.find((item) => item.code === promoCode)
  const discount =
    activePromo && subtotal >= activePromo.minimumOrder
      ? activePromo.discountType === 'percent'
        ? Math.round((subtotal * activePromo.discountValue) / 100)
        : Math.min(activePromo.discountValue, subtotal)
      : 0
  const deliveryFee = cartItems.length > 0 ? 150 : 0
  const total = subtotal + deliveryFee - discount

  return (
    <DemoDataContext.Provider
      value={{
        bookings,
        cartItems,
        restaurantOrders,
        assignments,
        deliveryHistory,
        paymentHistory,
        selectedSlot,
        promoCode,
        address,
        orderNote,
        subtotal,
        discount,
        deliveryFee,
        total,
        addBooking,
        addPayment,
        updateBooking,
        updateRestaurantOrder,
        updateAssignment,
        addCartItem,
        replaceCartWithItem,
        changeCartQuantity,
        setCartItems,
        setSelectedSlot,
        setPromoCode,
        setAddress,
        setOrderNote,
      }}
    >
      {children}
    </DemoDataContext.Provider>
  )
}
