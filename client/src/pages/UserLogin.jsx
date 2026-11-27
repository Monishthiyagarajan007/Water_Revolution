import OtpLoginForm from '../components/OtpLoginForm.jsx'

export default function UserLogin() {
  return (
    <OtpLoginForm
      variant="user"
      expectedRole="customer"
      redirectTo="/"
      wrongRolePath="/seller/login"
      wrongRoleLabel="Switch to Seller Login"
    />
  )
}
