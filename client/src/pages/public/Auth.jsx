import { useState } from 'react'
import { ArrowLeft, CalendarClock } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Input from '../../components/Input.jsx'
import { useAuth } from '../../context/useAuth.js'

const validRoles = ['customer', 'restaurant', 'rider', 'admin']
const roleTitles = {
  customer: 'Customer',
  restaurant: 'Restaurant',
  rider: 'Rider',
  admin: 'Admin',
}

function Auth() {
  const { role } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!validRoles.includes(role)) {
    return <Navigate replace to="/role" />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const details = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      password: formData.get('password'),
      role,
    }

    try {
      if (mode === 'signup') {
        await register(details)
        const defaultDestination =
          role === 'customer' ? '/customer/home' : `/${role}/dashboard`
        navigate(`/auth/verify?role=${role}`, {
          replace: true,
          state: { destination: location.state?.from?.pathname ?? defaultDestination },
        })
        return
      } else {
        await login(details)
      }

      const defaultDestination =
        role === 'customer' ? '/customer/home' : `/${role}/dashboard`
      navigate(location.state?.from?.pathname ?? defaultDestination, { replace: true })
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to continue. Try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isSignup = mode === 'signup'

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-dark p-12 text-white lg:flex xl:p-16">
        <Link className="flex w-fit items-center gap-3" to="/">
          <span className="grid size-11 place-items-center rounded-xl bg-primary text-xl font-bold">
            G
          </span>
          <span className="text-lg font-bold">Genz Dhabba</span>
        </Link>
        <div className="max-w-lg">
          <CalendarClock className="mb-7 text-orange-400" size={38} />
          <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
            Welcome to a better way to plan your meals.
          </h1>
          <p className="mt-5 leading-7 text-slate-300">
            Choose a time, pre-book your food, and let us make sure it arrives right when you need
            it.
          </p>
        </div>
        <p className="text-sm text-slate-400">Smart pre-booking food delivery</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark"
            to="/role"
          >
            <ArrowLeft aria-hidden="true" size={16} /> Change account type
          </Link>
          <div className="mb-7">
            <p className="text-sm font-semibold text-primary">{roleTitles[role]} account</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-dark">
              {isSignup ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {isSignup ? 'Enter your details to get started.' : 'Log in to continue to your account.'}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl bg-surface p-1">
            {['login', 'signup'].map((tab) => (
              <button
                aria-pressed={mode === tab}
                className={`rounded-lg px-3 py-2.5 text-sm font-semibold capitalize transition ${mode === tab ? 'bg-white text-dark shadow-sm' : 'text-muted hover:text-dark'}`}
                key={tab}
                onClick={() => {
                  setMode(tab)
                  setErrorMessage('')
                }}
                type="button"
              >
                {tab === 'login' ? 'Log in' : 'Sign up'}
              </button>
            ))}
          </div>

          <Card className="border-0 shadow-none">
            <form className="grid gap-4" onSubmit={handleSubmit}>
              {isSignup && (
                <Input
                  autoComplete="name"
                  id="name"
                  label="Full name"
                  name="name"
                  placeholder="Your name"
                  required
                />
              )}
              {isSignup && (
                <Input
                  autoComplete="tel"
                  id="phone"
                  label="Phone number"
                  name="phone"
                  placeholder="+92 300 1234567"
                  required
                  type="tel"
                />
              )}
              <Input
                autoComplete="email"
                id="email"
                label="Email address"
                name="email"
                placeholder="you@example.com"
                required
                type="email"
              />
              <Input
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                id="password"
                label="Password"
                minLength={isSignup ? 8 : undefined}
                name="password"
                placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                required
                type="password"
              />
              {errorMessage && (
                <p className="text-sm text-red-600" role="alert">
                  {errorMessage}
                </p>
              )}
              <Button className="mt-2 w-full" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
              </Button>
            </form>
          </Card>
          <p className="mt-6 text-center text-xs leading-5 text-muted">
            Demo authentication is temporary. Do not use a real or reused password.
          </p>
        </div>
      </section>
    </main>
  )
}

export default Auth
