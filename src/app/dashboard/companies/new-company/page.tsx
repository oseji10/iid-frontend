'use client'

import { useEffect } from 'react'

import { useRouter } from 'next/navigation'

// Companies are created in a dialog on the list. Keep this address working for old links.
const NewCompanyPage = () => {
  const router = useRouter()

  useEffect(() => {
    router.replace('/dashboard/companies?new=1')
  }, [router])

  return null
}

export default NewCompanyPage
