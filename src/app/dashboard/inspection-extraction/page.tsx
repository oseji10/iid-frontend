// React Imports
import { Suspense } from 'react'

// Next Imports
import Extraction from '@/views/inspection-extraction/all-extracts/AllExtracts'


const ExtractionPage = () => {
  return (
    <Suspense fallback={null}>
      <Extraction />
    </Suspense>
  )
}

export default ExtractionPage
