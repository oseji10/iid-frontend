'use client'

import { useEffect } from 'react'

import { useRouter } from 'next/navigation'

// Users are added in a dialog on the list. Keep this address working for old links.
const NewUserPage = () => {
  const router = useRouter()

  useEffect(() => {
    router.replace('/dashboard/users?new=1')
  }, [router])

  return null
}

export default NewUserPage
