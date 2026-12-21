export function formatMoney(amount) {
  return `Rs. ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount)}`
}

export function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function formatTime(dateValue) {
  return new Date(dateValue).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatBookingSlot(startAt) {
  const start = new Date(startAt)
  const end = new Date(start.getTime() + 30 * 60_000)
  return `${formatDate(start)}, ${formatTime(start)} - ${formatTime(end)}`
}

export function localDateValue(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
