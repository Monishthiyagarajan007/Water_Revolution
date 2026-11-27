import { Navigate, useLocation } from 'react-router-dom'
import { useSessionStore } from '../store/session.js'

export default function ProtectedRoute({ role = 'customer', children }) {
  const location = useLocation()
  const { user, accessToken } = useSessionStore()

  const isSeller = role === 'seller'
  const expectedBackendRole = isSeller ? 'admin' : 'customer'
  const targetLogin = isSeller ? '/seller/login' : '/login'

  if (!accessToken || !user) {
    return <Navigate to={targetLogin} replace state={{ from: location }} />
  }

  if (user.role !== expectedBackendRole) {
    const roleWarning = isSeller
      ? 'Seller access required. You are currently signed in as a customer — sign in with a seller account to access the Seller Portal.'
      : 'Customer account required. You are currently signed in with a seller account — sign in with a customer number to browse the shop.'

    return (
      <Navigate
        to={targetLogin}
        replace
        state={{ from: location, roleWarning }}
      />
    )
  }

  return children
}
