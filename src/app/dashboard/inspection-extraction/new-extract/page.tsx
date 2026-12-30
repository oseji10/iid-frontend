// React Imports
import { Suspense } from 'react'

// Next Imports
import InspectionForm from '@/views/inspection-extraction/create/InspectionForm'



const UsersPage = () => {
  return (
    <Suspense fallback={null}>
      <InspectionForm />
    </Suspense>
  )
}

export default UsersPage
