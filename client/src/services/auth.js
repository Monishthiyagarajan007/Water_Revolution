export class AuthError extends Error {
  constructor(message, code = 'SERVER_ERROR', status = 500) {
    super(message)
    this.name = 'AuthError'
    this.code = code
    this.status = status
  }
}

async function postJson(url, body) {
  let response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new AuthError(
      'Cannot reach the AquaSwift server. Check your connection or make sure the API server is running.',
      'NETWORK_ERROR',
      0,
    )
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (response.ok) return data

  const apiMessage = data?.error || ''

  if (response.status === 503 || /database not connected|mongodb_uri/i.test(apiMessage)) {
    throw new AuthError(
      apiMessage || 'Database not connected. Check MONGODB_URI.',
      'DB_UNAVAILABLE',
      503,
    )
  }

  if (response.status >= 500 && !apiMessage) {
    throw new AuthError(
      'Cannot reach the AquaSwift API server. Make sure the backend server is running.',
      'NETWORK_ERROR',
      response.status,
    )
  }

  if (response.status >= 500) {
    throw new AuthError(
      apiMessage || 'The server encountered an unexpected error. Please try again.',
      'SERVER_ERROR',
      response.status,
    )
  }

  if (response.status === 429) {
    throw new AuthError(
      'Too many login attempts. Please wait a few minutes and try again.',
      'RATE_LIMIT',
      429,
    )
  }

  if (response.status === 400) {
    if (/expired/i.test(apiMessage)) {
      throw new AuthError(
        'Your OTP has expired. Tap "Resend OTP" to request a fresh code.',
        'EXPIRED_OTP',
        400,
      )
    }
    if (/incorrect|invalid|otp/i.test(apiMessage)) {
      throw new AuthError(
        'Incorrect OTP. Please check the 6-digit code and try again.',
        'WRONG_OTP',
        400,
      )
    }
    throw new AuthError(apiMessage || 'Please check the entered details.', 'VALIDATION_ERROR', 400)
  }

  throw new AuthError(apiMessage || 'Request failed. Please try again.', 'SERVER_ERROR', response.status)
}

export function sendOtp(phone) {
  return postJson('/api/auth/send-otp', { phone })
}

export function verifyOtp({ phone, otp, role }) {
  return postJson('/api/auth/verify-otp', { phone, otp, role })
}

export function refreshSession(refreshToken) {
  return postJson('/api/auth/refresh', { refreshToken })
}

export async function logoutSession(refreshToken) {
  if (!refreshToken) return
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
  } catch {
    // Best-effort revocation; local session is always cleared.
  }
}

export function isTokenExpired(token, skewSeconds = 15) {
  if (!token || typeof token !== 'string') return true
  const parts = token.split('.')
  if (parts.length !== 3) return true
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const payload = JSON.parse(atob(padded))
    if (typeof payload.exp !== 'number') return true
    return payload.exp * 1000 <= Date.now() + skewSeconds * 1000
  } catch {
    return true
  }
}
