// Component Imports
import Login from '@/views/Login'
import Providers from '../components/Providers'
import BlankLayout from '../@layouts/BlankLayout'


const LoginPage = () => {
  // Vars
  // const mode = getServerMode()

  return (
    <Providers direction='ltr'>
      <BlankLayout>
        <Login />
      </BlankLayout>
    </Providers>
  )
}

export default LoginPage
