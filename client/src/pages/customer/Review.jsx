import { useMemo, useState } from 'react'
import { ArrowLeft, Star } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Input from '../../components/Input.jsx'
import { useDemoData } from '../../context/useDemoData.js'

const reviewTags = ['Delicious food', 'On-time delivery', 'Great packaging', 'Good value']

function Review() {
  const { bookingId } = useParams()
  const { bookings } = useDemoData()
  const booking = useMemo(
    () => bookings.find((item) => item.id === bookingId),
    [bookingId, bookings],
  )
  const [rating, setRating] = useState(0)
  const [selectedTags, setSelectedTags] = useState([])
  const [submitted, setSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  if (!booking) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Booking not found</h1>
          <Button as={Link} className="mt-6" to="/customer/bookings">My bookings</Button>
        </Card>
      </div>
    )
  }

  function toggleTag(tag) {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
    )
  }

  function submitReview(event) {
    event.preventDefault()
    if (!rating) {
      setErrorMessage('Choose a star rating before submitting.')
      return
    }
    setErrorMessage('')
    setSubmitted(true)
  }

  return (
    <div className="min-h-[calc(100vh-76px)] bg-surface px-5 py-9 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark" to="/customer/bookings">
          <ArrowLeft size={16} /> My bookings
        </Link>
        <Card className="mt-5 p-6 sm:p-8">
          {submitted ? (
            <div className="py-8 text-center">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-green-50 text-3xl text-green-700">✓</span>
              <h1 className="mt-5 text-2xl font-bold text-dark">Thanks for your feedback!</h1>
              <p className="mt-2 text-sm text-muted">Your review helps other diners choose their next meal.</p>
              <Button as={Link} className="mt-6" to="/customer/bookings">Back to bookings</Button>
            </div>
          ) : (
            <form className="grid gap-6" onSubmit={submitReview}>
              <div>
                <p className="text-sm font-semibold text-primary">Order {booking.id}</p>
                <h1 className="mt-2 text-2xl font-bold text-dark">Rate your experience</h1>
                <p className="mt-2 text-sm text-muted">How was your order from {booking.restaurant}?</p>
              </div>
              <fieldset>
                <legend className="text-sm font-semibold text-dark">Your rating</legend>
                <div className="mt-3 flex gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      aria-label={`${value} star${value === 1 ? '' : 's'}`}
                      aria-pressed={rating === value}
                      className="rounded-lg p-1 transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                      key={value}
                      onClick={() => setRating(value)}
                      type="button"
                    >
                      <Star className={value <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} size={32} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-semibold text-dark">What did you like?</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {reviewTags.map((tag) => (
                    <button
                      aria-pressed={selectedTags.includes(tag)}
                      className={`rounded-full border px-3.5 py-2 text-sm font-medium ${selectedTags.includes(tag) ? 'border-primary bg-orange-50 text-primary' : 'border-border text-muted hover:text-dark'}`}
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      type="button"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </fieldset>
              <Input
                id="review-comment"
                label="Share more details (optional)"
                maxLength={500}
                name="comment"
                placeholder="Tell us what stood out..."
              />
              {errorMessage && <p className="text-sm text-red-600" role="alert">{errorMessage}</p>}
              <Button className="w-full sm:w-fit" type="submit">Submit review</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}

export default Review
