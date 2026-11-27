import { AlertCircle, ArrowRight, Store, UserRound } from 'lucide-react'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import SpinningLogo from './SpinningLogo.jsx'
import { useSessionStore } from '../store/session.js'

export default function AuthLayout({ mode: forcedMode, children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, accessToken } = useSessionStore()

  const isSeller = forcedMode ? forcedMode === 'seller' : location.pathname.startsWith('/seller')
  const roleWarning = location.state?.roleWarning

  if (accessToken && user && !roleWarning) {
    const homePath = user.role === 'admin' ? '/seller' : '/'
    return <Navigate to={homePath} replace />
  }

  const heading = isSeller ? 'Seller Portal' : 'Welcome Back!'
  const subtitle = isSeller
    ? 'Manage your orders, drivers and cans'
    : 'Choose your login type to continue'

  const userHomePath = user?.role === 'admin' ? '/seller' : '/'
  const userHomeLabel = user?.role === 'admin' ? 'Go to Seller Portal' : 'Return to Shop'

  return (
    <div className={`auth-page ${isSeller ? 'auth-page--seller' : 'auth-page--user'}`}>
      <div className="auth-backdrop" aria-hidden="true">
        <div className="auth-clouds">
          <span className="auth-cloud auth-cloud--1" />
          <span className="auth-cloud auth-cloud--2" />
          <span className="auth-cloud auth-cloud--3" />
        </div>

        <svg className="auth-skyline" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="skylineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#cce7ff" stopOpacity="0.16" />
            </linearGradient>
            <linearGradient id="houseGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#d7ecff" stopOpacity="0.72" />
            </linearGradient>
          </defs>
          <g fill="url(#skylineGrad)">
            <rect x="42" y="135" width="46" height="215" rx="4" />
            <rect x="100" y="96" width="60" height="254" rx="4" />
            <rect x="174" y="158" width="52" height="192" rx="4" />
            <rect x="242" y="120" width="44" height="230" rx="4" />
            <rect x="330" y="165" width="56" height="185" rx="4" />
            <rect x="415" y="110" width="64" height="240" rx="4" />
            <rect x="520" y="148" width="48" height="202" rx="4" />
            <rect x="610" y="128" width="58" height="222" rx="4" />
            <rect x="692" y="164" width="42" height="186" rx="4" />
          </g>
          <g fill="#1E9BFF" fillOpacity="0.14">
            <rect x="112" y="114" width="12" height="14" rx="2" />
            <rect x="134" y="114" width="12" height="14" rx="2" />
            <rect x="112" y="138" width="12" height="14" rx="2" />
            <rect x="134" y="138" width="12" height="14" rx="2" />
            <rect x="430" y="130" width="14" height="16" rx="2" />
            <rect x="452" y="130" width="14" height="16" rx="2" />
            <rect x="430" y="156" width="14" height="16" rx="2" />
            <rect x="452" y="156" width="14" height="16" rx="2" />
          </g>
          <g transform="translate(530, 212)">
            <rect x="24" y="42" width="145" height="96" rx="6" fill="url(#houseGrad)" />
            <rect x="12" y="34" width="168" height="14" rx="4" fill="#9bcfff" fillOpacity="0.7" />
            <rect x="42" y="64" width="44" height="40" rx="4" fill="#3FD0FF" fillOpacity="0.34" stroke="#0B57C8" strokeOpacity="0.18" strokeWidth="2" />
            <rect x="106" y="64" width="38" height="74" rx="4" fill="#1E9BFF" fillOpacity="0.28" stroke="#0B57C8" strokeOpacity="0.18" strokeWidth="2" />
          </g>
          <g>
            <circle cx="38" cy="272" r="30" fill="#7ec9b8" fillOpacity="0.36" />
            <circle cx="62" cy="252" r="36" fill="#5ab9a4" fillOpacity="0.32" />
            <rect x="52" y="276" width="7" height="58" rx="3" fill="#468294" fillOpacity="0.3" />
            <circle cx="740" cy="264" r="34" fill="#6ac6b0" fillOpacity="0.36" />
            <circle cx="716" cy="282" r="24" fill="#89d4be" fillOpacity="0.34" />
            <rect x="734" y="286" width="7" height="54" rx="3" fill="#468294" fillOpacity="0.3" />
          </g>
        </svg>

        <div className="auth-droplets">
          <svg className="auth-droplet auth-droplet--1" viewBox="0 0 40 52" fill="none">
            <path d="M20 3C20 3 5 21 5 33C5 41.284 11.716 48 20 48C28.284 48 35 41.284 35 33C35 21 20 3 20 3Z" fill="url(#drop1)" />
            <ellipse cx="14.5" cy="31" rx="3.5" ry="6.5" transform="rotate(-18 14.5 31)" fill="#ffffff" fillOpacity="0.55" />
            <defs>
              <linearGradient id="drop1" x1="10" y1="6" x2="30" y2="48" gradientUnits="userSpaceOnUse">
                <stop stopColor="#3FD0FF" stopOpacity="0.72" />
                <stop offset="1" stopColor="#0B57C8" stopOpacity="0.48" />
              </linearGradient>
            </defs>
          </svg>
          <svg className="auth-droplet auth-droplet--2" viewBox="0 0 40 52" fill="none">
            <path d="M20 3C20 3 5 21 5 33C5 41.284 11.716 48 20 48C28.284 48 35 41.284 35 33C35 21 20 3 20 3Z" fill="#3FD0FF" fillOpacity="0.45" />
            <circle cx="15" cy="30" r="3" fill="#ffffff" fillOpacity="0.65" />
          </svg>
          <svg className="auth-droplet auth-droplet--3" viewBox="0 0 40 52" fill="none">
            <path d="M20 3C20 3 5 21 5 33C5 41.284 11.716 48 20 48C28.284 48 35 41.284 35 33C35 21 20 3 20 3Z" fill="#1E9BFF" fillOpacity="0.34" />
          </svg>
          <svg className="auth-splash-left" viewBox="0 0 220 140" fill="none">
            <path d="M12 130C34 94 74 78 120 92C146 100 172 90 194 72C174 108 140 132 98 136H12Z" fill="#3FD0FF" fillOpacity="0.52" />
            <path d="M28 110C48 74 74 52 104 42C86 68 78 90 88 112C66 116 44 118 28 110Z" fill="#ffffff" fillOpacity="0.55" />
            <circle cx="122" cy="34" r="7" fill="#3FD0FF" fillOpacity="0.7" />
            <circle cx="152" cy="48" r="5" fill="#ffffff" fillOpacity="0.78" />
            <circle cx="72" cy="28" r="4.5" fill="#1E9BFF" fillOpacity="0.65" />
          </svg>
        </div>

        <div className="auth-waves">
          <svg className="auth-wave auth-wave--back" viewBox="0 0 1440 180" preserveAspectRatio="none">
            <path d="M0,78 C240,140 480,22 720,82 C960,142 1200,32 1440,86 L1440,180 L0,180 Z" fill="#3FD0FF" fillOpacity="0.45" />
          </svg>
          <svg className="auth-wave auth-wave--mid" viewBox="0 0 1440 180" preserveAspectRatio="none">
            <path d="M0,104 C280,44 540,152 840,94 C1110,42 1290,126 1440,98 L1440,180 L0,180 Z" fill="#1E9BFF" fillOpacity="0.72" />
          </svg>
          <svg className="auth-wave auth-wave--front" viewBox="0 0 1440 180" preserveAspectRatio="none">
            <path d="M0,126 C260,168 560,72 880,122 C1140,162 1320,96 1440,118 L1440,180 L0,180 Z" fill="#0B57C8" fillOpacity="0.92" />
          </svg>
        </div>
      </div>

      <div className="auth-shell">
        <section className="auth-hero" aria-label="AquaSwift brand showcase">
          <div className="auth-hero-center">
            <div className="auth-logo-desktop">
              <SpinningLogo size="large" />
            </div>
            <div className="auth-logo-mobile">
              <SpinningLogo size="medium" />
            </div>

            <div className="auth-hero-copy">
              <h1>
                Fresh Water Delivered
                <span>
                  to <em className="auth-hero-accent">Your Doorstep</em>
                </span>
              </h1>
              <svg className="auth-hero-swoosh" viewBox="0 0 260 18" fill="none" aria-hidden="true">
                <path d="M6 12C76 3 176 2 254 11" stroke="url(#swooshGrad)" strokeWidth="4.5" strokeLinecap="round" />
                <defs>
                  <linearGradient id="swooshGrad" x1="6" y1="10" x2="254" y2="10" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#3FD0FF" />
                    <stop offset="1" stopColor="#0B57C8" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </section>

        <main className="auth-card-column">
          <section className="auth-card" aria-labelledby="auth-card-heading">
            <svg className="auth-card-splash" viewBox="0 0 140 130" fill="none" aria-hidden="true">
              <path d="M58 -10C76 24 108 42 146 38V-10H58Z" fill="#3FD0FF" fillOpacity="0.22" />
              <path d="M84 -6C92 26 112 52 146 66V-6H84Z" fill="#1E9BFF" fillOpacity="0.28" />
              <path d="M104 4C112 24 126 38 142 46" stroke="#0B57C8" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
              <circle cx="88" cy="36" r="5" fill="#3FD0FF" fillOpacity="0.72" />
              <circle cx="112" cy="64" r="3.8" fill="#1E9BFF" fillOpacity="0.65" />
              <circle cx="72" cy="18" r="3" fill="#0B57C8" fillOpacity="0.45" />
            </svg>

            <header className="auth-card-header">
              <h2 id="auth-card-heading">{heading}</h2>
              <p>{subtitle}</p>
            </header>

            {roleWarning && (
              <div className="auth-alert auth-alert--warning" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <div>
                  <span>{roleWarning}</span>
                  {accessToken && user && (
                    <Link to={userHomePath} className="auth-alert-link">
                      {userHomeLabel} <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              </div>
            )}

            <div className="auth-toggle" role="tablist" aria-label="Choose login portal">
              <span
                className={`auth-toggle-pill ${isSeller ? 'auth-toggle-pill--seller' : ''}`}
                aria-hidden="true"
              />
              <button
                type="button"
                role="tab"
                aria-selected={!isSeller}
                className={`auth-toggle-btn ${!isSeller ? 'is-active' : ''}`}
                onClick={() => navigate('/login', { state: location.state?.from ? { from: location.state.from } : undefined })}
              >
                <UserRound size={16} />
                <span>User Login</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isSeller}
                className={`auth-toggle-btn ${isSeller ? 'is-active' : ''}`}
                onClick={() => navigate('/seller/login', { state: location.state?.from ? { from: location.state.from } : undefined })}
              >
                <Store size={16} />
                <span>Seller Login</span>
              </button>
            </div>

            <div className="auth-card-body">
              {children || <Outlet />}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
