'use client'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ProtectedAdmin({ children, allowedRoles = ['admin', 'staff'] }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const router = useRouter()
  const [isAuth, setIsAuth] = useState<boolean | null>(null)
  const allowed = useMemo(() => allowedRoles, [allowedRoles])

  useEffect(() => {
    async function verifyAuth() {
      try {
        const res = await fetch('/api/admin/me')
        const json = await res.json().catch(() => null)
        const role = json?.data?.role
        if (res.ok && (!allowed.length || (role && allowed.includes(role)))) {
          setIsAuth(true)
          return
        }
        setIsAuth(false)
        router.push('/admin/login')
      } catch (err) {
        setIsAuth(false)
        router.push('/admin/login')
      }
    }
    verifyAuth()
  }, [router, allowed])

  if (isAuth === null) {
    return <div className="max-w-6xl mx-auto px-4 py-8 text-center">Verifying access...</div>
  }

  if (!isAuth) {
    return <div className="max-w-6xl mx-auto px-4 py-8 text-center">Redirecting to login...</div>
  }

  return <>{children}</>
}
