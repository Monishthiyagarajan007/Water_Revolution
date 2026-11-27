import { useRef } from 'react'

export default function OtpInput({
  value = '',
  onChange,
  length = 6,
  disabled = false,
  hasError = false,
  idPrefix = 'otp-digit',
  onComplete,
}) {
  const inputRefs = useRef([])
  const digits = Array.from({ length }, (_, index) => value[index] || '')

  const focusIndex = (index) => {
    const clamped = Math.max(0, Math.min(length - 1, index))
    inputRefs.current[clamped]?.focus()
    inputRefs.current[clamped]?.select()
  }

  const updateOtp = (nextDigits) => {
    const joined = nextDigits.join('').slice(0, length)
    onChange(joined)
    if (joined.length === length && onComplete) {
      onComplete(joined)
    }
  }

  const handleChange = (index, event) => {
    const raw = event.target.value.replace(/\D/g, '')
    if (!raw) {
      const next = [...digits]
      next[index] = ''
      updateOtp(next)
      return
    }

    if (raw.length > 1) {
      const next = [...digits]
      const chars = raw.slice(0, length - index).split('')
      chars.forEach((char, offset) => {
        next[index + offset] = char
      })
      updateOtp(next)
      focusIndex(Math.min(length - 1, index + chars.length))
      return
    }

    const next = [...digits]
    next[index] = raw
    updateOtp(next)
    if (index < length - 1) {
      focusIndex(index + 1)
    }
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      const next = [...digits]
      if (next[index]) {
        next[index] = ''
        updateOtp(next)
      } else if (index > 0) {
        next[index - 1] = ''
        updateOtp(next)
        focusIndex(index - 1)
      }
      return
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      focusIndex(index - 1)
    } else if (event.key === 'ArrowRight' && index < length - 1) {
      event.preventDefault()
      focusIndex(index + 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusIndex(length - 1)
    }
  }

  const handlePaste = (index, event) => {
    event.preventDefault()
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '')
    if (!pasted) return

    const next = [...digits]
    const startIndex = pasted.length >= length ? 0 : index
    const chars = pasted.slice(0, length - startIndex).split('')
    chars.forEach((char, offset) => {
      next[startIndex + offset] = char
    })
    updateOtp(next)
    focusIndex(Math.min(length - 1, startIndex + chars.length - 1))
  }

  return (
    <div
      className={`otp-grid ${hasError ? 'otp-grid--error' : ''}`}
      role="group"
      aria-label="6-digit verification code"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          id={`${idPrefix}-${index}`}
          ref={(el) => {
            inputRefs.current[index] = el
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          pattern="[0-9]*"
          maxLength={length}
          value={digit}
          disabled={disabled}
          aria-label={`OTP digit ${index + 1} of ${length}`}
          aria-invalid={hasError ? 'true' : 'false'}
          className={`otp-box ${digit ? 'otp-box--filled' : ''}`}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onFocus={(event) => event.target.select()}
        />
      ))}
    </div>
  )
}
