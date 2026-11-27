import { LogOut, Package, ShieldCheck, Truck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import SpinningLogo from '../components/SpinningLogo.jsx'
import { logoutSession } from '../services/auth.js'
import { useSessionStore } from '../store/session.js'

export default function SellerHome() {
  const navigate = useNavigate()
  const { user, refreshToken, clearSession } = useSessionStore()

  const handleLogout = async () => {
    await logoutSession(refreshToken)
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="seller-home">
      <header className="seller-topbar">
        <div className="brand" aria-label="AquaSwift Seller Portal">
          <SpinningLogo size="small" decorative />
          <span className="brand-wordmark">
            <span className="wordmark-aqua">Aqua</span>
            <span className="wordmark-swift">Swift</span>
          </span>
        </div>

        <div className="seller-topbar-actions">
          <button type="button" className="seller-logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="seller-main">
        <section className="seller-card" aria-labelledby="seller-heading">
          <SpinningLogo size="medium" />
          <span className="seller-badge">
            <ShieldCheck size={14} />
            <span>SELLER PORTAL</span>
          </span>
          <h1 id="seller-heading">Seller dashboard coming soon</h1>
          <p className="seller-subtitle">
            Signed in as <strong>{user?.name || `+91 ${user?.phone || ''}`}</strong>. Live order dispatch,
            driver tracking, and 20L can inventory management will appear here soon.
          </p>
          <div className="seller-preview-chips">
            <span><Package size={15} /> Order queue</span>
            <span><Truck size={15} /> Driver dispatch</span>
          </div>
          <button type="button" className="seller-logout-primary" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </section>
      </main>
    </div>
  )
}
