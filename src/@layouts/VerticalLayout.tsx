// React Imports
import type { ReactNode } from 'react'

// Third-party Imports
import classnames from 'classnames'

// Type Imports
import type { ChildrenType } from '@/@/@core/types'

// Component Imports
import LayoutContent from './components/vertical/LayoutContent'

// Util Imports
import { verticalLayoutClasses } from './utils/layoutClasses'

type VerticalLayoutProps = ChildrenType & {
  navigation?: ReactNode
  navbar?: ReactNode
  footer?: ReactNode
}

const VerticalLayout = (props: VerticalLayoutProps) => {
  // Props
  const { navbar, footer, navigation, children } = props

  return (
    <div className={classnames(verticalLayoutClasses.root, 'flex flex-col flex-auto')}>
      {/* Full-width header, with the sidebar and content below it */}
      {navbar || null}
      <div className='flex flex-auto'>
        {navigation || null}
        <div className={classnames(verticalLayoutClasses.contentWrapper, 'flex flex-col min-is-0 is-full')}>
          {/* Content */}
          <LayoutContent>{children}</LayoutContent>
          {footer || null}
        </div>
      </div>
    </div>
  )
}

export default VerticalLayout
