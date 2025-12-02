'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SplashPage() {
  const [show, setShow] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timeout = prefersReduced ? 500 : 2000
    const t = setTimeout(() => {
      setShow(false)
      router.push('/home')
    }, timeout)
    return () => clearTimeout(t)
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-800 to-slate-900 text-white">
      <div className={`flex flex-col items-center justify-center gap-4 ${show ? '' : 'opacity-0'}`}>
        <div
          className="w-40 h-40 rounded-full bg-white/10 flex items-center justify-center text-2xl font-bold text-white animate-logo"
          style={{ animation: 'logo-pulse 1.6s ease-in-out infinite' }}
        >
          Main Rent A Cars
        </div>
        <p className="text-slate-300">Reliable Cars. Fair Prices. Ready When You Are.</p>
        <div className="text-xs text-slate-400">Loading...</div>
      </div>
    </div>
  )
}