import OtpLoginForm from '../components/OtpLoginForm.jsx'

export default function SellerLogin() {
  return (
    <OtpLoginForm
      variant="seller"
      expectedRole="admin"
      redirectTo="/seller"
      wrongRolePath="/login"
      wrongRoleLabel="Switch to User Login"
    />
  )
}
