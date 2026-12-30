// Type Imports
import type { ChildrenType } from '@/@core/types'

// Layout Imports
import LayoutWrapper from '@/@layouts/LayoutWrapper'
import VerticalLayout from '@/@layouts/VerticalLayout'

// Component Imports
import Providers from '@/components/Providers'
import AuthGuard from '../../components/auth/AuthGuard'
import PageAccess from '../../components/auth/PageAccess'
import Navigation from '@/components/layout/vertical/Navigation'
import Navbar from '@/components/layout/vertical/Navbar'
import VerticalFooter from '@/components/layout/vertical/Footer'

const Layout = async ({ children }: ChildrenType) => {
  // Vars
  const direction = 'ltr'

  return (
    <Providers direction={direction}>
      <AuthGuard>
        <LayoutWrapper
          verticalLayout={
            <VerticalLayout navigation={<Navigation />} navbar={<Navbar />} footer={<VerticalFooter />}>
              <PageAccess>{children}</PageAccess>
            </VerticalLayout>
          }
        />
      </AuthGuard>
    </Providers>
  )
}

export default Layout
