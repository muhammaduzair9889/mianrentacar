'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ProtectedAdmin({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isAuth, setIsAuth] = useState<boolean | null>(null)

  useEffect(() => {
    async function verifyAuth() {
      try {
        const res = await fetch('/api/admin/me')
        if (res.ok) {
          setIsAuth(true)
        } else {
          setIsAuth(false)
          router.push('/admin/login')
        }
      } catch (err) {
        setIsAuth(false)
        router.push('/admin/login')
      }
    }
    verifyAuth()
  }, [router])

  if (isAuth === null) {
    return <div className="max-w-6xl mx-auto px-4 py-8 text-center">Verifying access...</div>
  }

  if (!isAuth) {
    return <div className="max-w-6xl mx-auto px-4 py-8 text-center">Redirecting to login...</div>
  }

  return <>{children}</>
}
