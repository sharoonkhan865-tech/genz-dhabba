import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Input from '../../components/Input.jsx'
import { getApiErrorMessage, requestPasswordReset, resetPassword } from '../../services/api.js'

const roles = ['customer', 'restaurant', 'rider', 'admin']

function ForgotPassword() {
  const location = useLocation()
  const navigate = useNavigate()
  const loginRole = roles.includes(location.state?.role) ? location.state.role : 'customer'
  const [step, setStep] = useState('request')
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function sendResetCode(event) {
    event.preventDefault()
    setErrorMessage('')
    setNotice('')
    setIsSubmitting(true)

    try {
      const result = await requestPasswordReset(email)
      setNotice(result.message)
      setStep('reset')
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to send a reset code.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function submitReset(event) {
    event.preventDefault()
    setErrorMessage('')
    setNotice('')
    setIsSubmitting(true)

    try {
      await resetPassword({ email, otp, newPassword })
      navigate(`/auth/${loginRole}`, {
        replace: true,
        state: { email, mode: 'login', resetPasswordSuccess: true },
      })
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to reset your password.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-surface px-5 py-12 sm:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark"
          to={`/auth/${loginRole}`}
        >
          <ArrowLeft aria-hidden="true" size={16} /> Back to login
        </Link>
        <p className="text-sm font-semibold text-primary">Account recovery</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-dark">
          Reset your password
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {step === 'request'
            ? 'Enter the email address associated with your account to request a reset code.'
            : 'Enter the 6-digit code sent to your email and choose a new password.'}
        </p>

        <Card className="mt-7 p-6 sm:p-8">
          <form className="grid gap-4" onSubmit={step === 'request' ? sendResetCode : submitReset}>
            <Input
              autoComplete="email"
              id="reset-email"
              label="Email address"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
            {step === 'reset' && (
              <>
                <Input
                  autoComplete="one-time-code"
                  id="reset-otp"
                  inputMode="numeric"
                  label="6-digit reset code"
                  maxLength={6}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  pattern="[0-9]{6}"
                  required
                  value={otp}
                />
                <Input
                  autoComplete="new-password"
                  id="new-password"
                  label="New password"
                  minLength={8}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  required
                  type="password"
                  value={newPassword}
                />
              </>
            )}
            {notice && <p className="text-sm text-green-700" role="status">{notice}</p>}
            {errorMessage && <p className="text-sm text-red-600" role="alert">{errorMessage}</p>}
            <Button
              className="mt-2 w-full"
              disabled={isSubmitting || (step === 'reset' && otp.length !== 6)}
              type="submit"
            >
              {isSubmitting
                ? 'Please wait…'
                : step === 'request' ? 'Send Reset Code' : 'Reset Password'}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  )
}

export default ForgotPassword
