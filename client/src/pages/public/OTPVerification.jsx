import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarClock } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import { useAuth } from '../../context/useAuth.js'

const roleHome = {
  customer: '/customer/home',
  restaurant: '/restaurant/dashboard',
  rider: '/rider/dashboard',
  admin: '/admin/dashboard',
}

function OTPVerification() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { role: signedInRole, user } = useAuth()
  const role = searchParams.get('role') ?? signedInRole
  const [code, setCode] = useState('')
  const [seconds, setSeconds] = useState(45)
  const [errorMessage, setErrorMessage] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (seconds === 0) return undefined

    const timer = window.setTimeout(() => setSeconds((current) => current - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [seconds])

  if (!role || !roleHome[role]) {
    return <Navigate replace to="/role" />
  }

  function verifyCode(event) {
    event.preventDefault()
    if (code !== '481000') {
      setErrorMessage('That code did not match. Use the demo code shown below.')
      return
    }

    navigate(location.state?.destination ?? roleHome[role], { replace: true })
  }

  function resendCode() {
    setSeconds(45)
    setCode('')
    setErrorMessage('')
    setNotice('A new demo code has been sent.')
  }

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
            Verify it&apos;s you. One quick step.
          </h1>
          <ul className="mt-7 grid gap-3 text-sm text-slate-300">
            <li>We sent a code to your phone by SMS</li>
            <li>The code expires in 10 minutes</li>
            <li>This keeps your account safe</li>
          </ul>
        </div>
        <p className="text-sm text-slate-400">Smart pre-booking food delivery</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark"
            to={`/auth/${role}`}
          >
            <ArrowLeft aria-hidden="true" size={16} /> Back to sign up
          </Link>
          <p className="text-sm font-semibold text-primary">Account verification</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-dark">Verify your phone</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Enter the 6-digit code we sent to {user?.phone ?? '+92 300 1234567'}.
          </p>

          <form className="mt-8" onSubmit={verifyCode}>
            <label className="sr-only" htmlFor="verification-code">
              6-digit verification code
            </label>
            <div className="relative grid grid-cols-6 gap-2 sm:gap-3">
              {Array.from({ length: 6 }, (_, index) => (
                <span
                  className={`grid h-16 place-items-center rounded-xl border text-2xl font-bold text-dark ${index === code.length ? 'border-2 border-primary bg-orange-50' : 'border-border bg-white'}`}
                  key={index}
                >
                  {code[index] ?? ''}
                </span>
              ))}
              <input
                autoComplete="one-time-code"
                autoFocus
                className="absolute inset-0 h-full w-full cursor-text opacity-0"
                id="verification-code"
                inputMode="numeric"
                maxLength={6}
                onChange={(event) => {
                  setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                  setErrorMessage('')
                  setNotice('')
                }}
                pattern="[0-9]{6}"
                required
                value={code}
              />
            </div>
            <p className="mt-3 text-xs text-muted">
              Demo verification code: <strong className="text-dark">481000</strong>
            </p>
            {errorMessage && (
              <p className="mt-3 text-sm text-red-600" role="alert">
                {errorMessage}
              </p>
            )}
            {notice && <p className="mt-3 text-sm text-green-700">{notice}</p>}
            <Button className="mt-7 w-full" disabled={code.length !== 6} type="submit">
              Verify
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted">
            {seconds > 0 ? (
              <p>Resend code in 00:{String(seconds).padStart(2, '0')}</p>
            ) : (
              <button
                className="font-semibold text-primary hover:text-orange-700"
                onClick={resendCode}
                type="button"
              >
                Resend code
              </button>
            )}
            <Link
              className="mt-4 block font-semibold text-primary"
              state={{ destination: location.state?.destination }}
              to={`/auth/${role}`}
            >
              Change phone number
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default OTPVerification
