import { useEffect, useId, useState } from 'react'
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Pencil, RefreshCw, Smartphone } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import OtpInput from './OtpInput.jsx'
import { sendOtp, verifyOtp } from '../services/auth.js'
import { useSessionStore } from '../store/session.js'

const RESEND_SECONDS = 30

function formatPhoneDisplay(phone) {
  if (phone.length !== 10) return phone
  return `${phone.slice(0, 5)} ${phone.slice(5)}`
}

export default function OtpLoginForm({
  variant = 'user',
  expectedRole = 'customer',
  redirectTo = '/',
  wrongRolePath = '/seller/login',
  wrongRoleLabel = 'Switch to Seller Login',
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const setSession = useSessionStore((state) => state.setSession)
  const phoneInputId = useId()
  const rememberId = useId()

  const [step, setStep] = useState('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [remember, setRemember] = useState(true)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return undefined
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [step, secondsLeft])

  const clearError = () => {
    if (error) setError('')
    if (errorCode) setErrorCode('')
  }

  const handlePhoneChange = (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 10)
    setPhone(digits)
    clearError()
  }

  const handleSendOtp = async (event) => {
    event?.preventDefault()
    if (!/^\d{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit mobile number.')
      setErrorCode('VALIDATION_ERROR')
      return
    }

    setLoading(true)
    clearError()
    setStatusMessage('')
    try {
      await sendOtp(phone)
      setStep('otp')
      setOtp('')
      setSecondsLeft(RESEND_SECONDS)
      setStatusMessage(`We sent a 6-digit code to +91 ${formatPhoneDisplay(phone)}.`)
    } catch (err) {
      setError(err.message || 'Could not send OTP. Please try again.')
      setErrorCode(err.code || 'SERVER_ERROR')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (secondsLeft > 0 || loading) return
    setLoading(true)
    clearError()
    try {
      await sendOtp(phone)
      setOtp('')
      setSecondsLeft(RESEND_SECONDS)
      setStatusMessage(`A new verification code was sent to +91 ${formatPhoneDisplay(phone)}.`)
    } catch (err) {
      setError(err.message || 'Could not resend OTP. Please try again.')
      setErrorCode(err.code || 'SERVER_ERROR')
    } finally {
      setLoading(false)
    }
  }

  const resolveDestination = () => {
    const from = location.state?.from
    const targetPath = from?.pathname ? `${from.pathname}${from.search || ''}` : ''
    if (!targetPath || targetPath === '/login' || targetPath === '/seller/login') {
      return redirectTo
    }
    if (expectedRole === 'admin' && !targetPath.startsWith('/seller')) {
      return redirectTo
    }
    if (expectedRole === 'customer' && targetPath.startsWith('/seller')) {
      return redirectTo
    }
    return targetPath
  }

  const handleVerifyOtp = async (event) => {
    event?.preventDefault()
    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter the complete 6-digit OTP.')
      setErrorCode('OTP_INCOMPLETE')
      return
    }

    setLoading(true)
    clearError()
    try {
      const result = await verifyOtp({ phone, otp, role: expectedRole })
      const actualRole = result?.user?.role

      if (actualRole !== expectedRole) {
        const friendlyRole = actualRole === 'admin' ? 'seller/admin' : actualRole || 'different'
        setError(
          expectedRole === 'admin'
            ? `This mobile number is registered as a ${friendlyRole} account, not a seller account. Please switch to User Login.`
            : `This mobile number is registered as a ${friendlyRole} account. Please use Seller Login to access the seller portal.`
        )
        setErrorCode('WRONG_ROLE')
        return
      }

      setSession(result, remember)
      navigate(resolveDestination(), { replace: true })
    } catch (err) {
      setError(err.message || 'Could not verify OTP. Please try again.')
      setErrorCode(err.code || 'SERVER_ERROR')
    } finally {
      setLoading(false)
    }
  }

  const hasOtpBoxError =
    errorCode === 'WRONG_OTP' ||
    errorCode === 'EXPIRED_OTP' ||
    errorCode === 'OTP_INCOMPLETE'

  return (
    <div className={`auth-form-wrap auth-form-wrap--${variant}`}>
      {step === 'phone' ? (
        <form className="auth-form" onSubmit={handleSendOtp} noValidate>
          <div className="auth-field-group">
            <label htmlFor={phoneInputId} className="auth-field-label">
              Mobile Number
            </label>
            <div className={`auth-phone-input ${errorCode === 'VALIDATION_ERROR' ? 'is-invalid' : ''}`}>
              <span className="auth-phone-icon" aria-hidden="true">
                <Smartphone size={18} />
              </span>
              <span className="auth-phone-prefix">+91</span>
              <input
                id={phoneInputId}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder="Enter 10-digit mobile number"
                value={phone}
                onChange={handlePhoneChange}
                disabled={loading}
                aria-invalid={errorCode === 'VALIDATION_ERROR' ? 'true' : 'false'}
                aria-describedby={error ? `${phoneInputId}-error` : undefined}
              />
            </div>
          </div>

          <div className="auth-options-row">
            <label htmlFor={rememberId} className="auth-remember">
              <input
                id={rememberId}
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>Remember me</span>
            </label>
          </div>

          {error && (
            <div id={`${phoneInputId}-error`} className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className={`auth-submit-btn auth-submit-btn--${variant}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="auth-spinner" aria-hidden="true" />
                <span>Sending OTP…</span>
              </>
            ) : (
              <>
                <span>Send OTP</span>
                <ArrowRight size={18} className="auth-btn-arrow" aria-hidden="true" />
              </>
            )}
          </button>

          <p className="auth-signup-note">
            New here? Just enter your number, we&apos;ll create your account
          </p>
        </form>
      ) : (
        <form className="auth-form" onSubmit={handleVerifyOtp} noValidate>
          <div className="auth-phone-pill">
            <span>
              <small>Verifying number</small>
              <strong>+91 {formatPhoneDisplay(phone)}</strong>
            </span>
            <button
              type="button"
              className="auth-change-btn"
              onClick={() => {
                setStep('phone')
                setOtp('')
                clearError()
                setStatusMessage('')
              }}
              disabled={loading}
            >
              <Pencil size={13} aria-hidden="true" />
              <span>Change</span>
            </button>
          </div>

          {statusMessage && !error && (
            <div className="auth-alert auth-alert--info" role="status">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="auth-field-group">
            <div className="auth-otp-header">
              <span className="auth-field-label">Enter 6-digit OTP</span>
              {import.meta.env.DEV && (
                <span className="auth-dev-hint">
                  Demo OTP: <b>123456</b>
                </span>
              )}
            </div>
            <OtpInput
              value={otp}
              onChange={(nextOtp) => {
                setOtp(nextOtp)
                clearError()
              }}
              disabled={loading}
              hasError={hasOtpBoxError}
              idPrefix={`${variant}-otp`}
            />
          </div>

          <div className="auth-options-row">
            <label htmlFor={`${rememberId}-step2`} className="auth-remember">
              <input
                id={`${rememberId}-step2`}
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              className="auth-resend-btn"
              onClick={handleResend}
              disabled={secondsLeft > 0 || loading}
            >
              <RefreshCw size={13} aria-hidden="true" />
              <span>
                {secondsLeft > 0 ? `Resend OTP in ${secondsLeft}s` : 'Resend OTP'}
              </span>
            </button>
          </div>

          {error && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <div>
                <span>{error}</span>
                {errorCode === 'WRONG_ROLE' && (
                  <Link to={wrongRolePath} className="auth-alert-link">
                    {wrongRoleLabel} <ArrowRight size={13} />
                  </Link>
                )}
              </div>
            </div>
          )}

          <button
            type="submit"
            className={`auth-submit-btn auth-submit-btn--${variant}`}
            disabled={loading || otp.length < 6}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="auth-spinner" aria-hidden="true" />
                <span>Verifying…</span>
              </>
            ) : (
              <>
                <span>{variant === 'seller' ? 'Open Seller Portal' : 'Verify & Login'}</span>
                <ArrowRight size={18} className="auth-btn-arrow" aria-hidden="true" />
              </>
            )}
          </button>

          <p className="auth-signup-note">
            New here? Just enter your number, we&apos;ll create your account
          </p>
        </form>
      )}
    </div>
  )
}
