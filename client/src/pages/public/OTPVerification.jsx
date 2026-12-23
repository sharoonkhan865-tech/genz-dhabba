import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, CalendarClock } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import { useAuth } from '../../context/useAuth.js'
import { sendEmailOtp } from '../../services/api.js'
import { clearSignupDraft, readSignupDraft } from '../../utils/signupDraft.js'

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
  const { role: signedInRole, user, verifyEmail } = useAuth()
  const [storedSignupDraft] = useState(readSignupDraft)
  const signupDraft = location.state?.signupDraft ?? storedSignupDraft
  const role = searchParams.get('role') ?? signupDraft?.role ?? signedInRole
  const email = location.state?.email ?? signupDraft?.email ?? user?.email
  const [code, setCode] = useState('')
  const [seconds, setSeconds] = useState(45)
  const [errorMessage, setErrorMessage] = useState('')
  const [notice, setNotice] = useState(location.state?.message ?? '')
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const redirectTimer = useRef(null)

  useEffect(() => {
    if (seconds === 0) return undefined

    const timer = window.setTimeout(() => setSeconds((current) => current - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [seconds])

  useEffect(() => () => window.clearTimeout(redirectTimer.current), [])

  if (!role || !roleHome[role]) {
    return <Navigate replace to="/role" />
  }

  async function verifyCode(event) {
    event.preventDefault()
    setErrorMessage('')
    setNotice('')

    if (!email) {
      setErrorMessage('Your email address is missing. Return to sign up and try again.')
      return
    }

    setIsVerifying(true)
    try {
      const result = await verifyEmail({ email, otp: code })
      clearSignupDraft()
      setNotice('Email verified successfully. Redirecting…')
      const destination = location.state?.destination ?? roleHome[result.user.role] ?? '/'
      redirectTimer.current = window.setTimeout(
        () => navigate(destination, { replace: true }),
        900,
      )
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to verify your email.')
    } finally {
      setIsVerifying(false)
    }
  }

  async function resendCode() {
    setErrorMessage('')
    setNotice('')
    if (!email) {
      setErrorMessage('Your email address is missing. Return to sign up and try again.')
      return
    }

    setIsResending(true)
    try {
      const result = await sendEmailOtp(email)
      setCode('')
      setSeconds(45)
      setNotice(result.message || 'A new verification code was sent to your email.')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to resend the code.')
    } finally {
      setIsResending(false)
    }
  }

  const signupState = {
    mode: 'signup',
    signupRole: role,
    signupDraft: { ...(signupDraft || {}), email: email ?? '', role },
    destination: location.state?.destination,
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
            Verify your email to finish signing up.
          </h1>
          <ul className="mt-7 grid gap-3 text-sm text-slate-300">
            <li>Check your inbox for a 6-digit code</li>
            <li>The code expires in 10 minutes</li>
            <li>Without email settings, the code appears in the server console</li>
          </ul>
        </div>
        <p className="text-sm text-slate-400">Smart pre-booking food delivery</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark"
            state={signupState}
            to={`/auth/${role}`}
          >
            <ArrowLeft aria-hidden="true" size={16} /> Back to sign up
          </Link>
          <p className="text-sm font-semibold text-primary">Account verification</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-dark">Verify your email</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Enter the 6-digit code we sent to {email || 'your email address'}.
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
                }}
                pattern="[0-9]{6}"
                required
                value={code}
              />
            </div>
            <p className="mt-3 text-xs text-muted">
              Enter the code from your email. If you are testing locally without email credentials,
              check the server console.
            </p>
            {errorMessage && (
              <p className="mt-3 text-sm text-red-600" role="alert">
                {errorMessage}
              </p>
            )}
            {notice && <p className="mt-3 text-sm text-green-700" role="status">{notice}</p>}
            <Button className="mt-7 w-full" disabled={code.length !== 6 || isVerifying} type="submit">
              {isVerifying ? 'Verifying…' : 'Verify'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted">
            {seconds > 0 ? (
              <p>Resend code in 00:{String(seconds).padStart(2, '0')}</p>
            ) : (
              <button
                className="font-semibold text-primary hover:text-orange-700 disabled:opacity-50"
                disabled={isResending}
                onClick={resendCode}
                type="button"
              >
                {isResending ? 'Sending…' : 'Resend code'}
              </button>
            )}
            <Link
              className="mt-4 block font-semibold text-primary"
              state={signupState}
              to={`/auth/${role}`}
            >
              Change email address
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default OTPVerification
