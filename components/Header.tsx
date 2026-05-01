'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function Header() {
  const [showCityDropdown, setShowCityDropdown] = useState(false)
  const [locations, setLocations] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/locations')
      .then(res => res.json())
      .then(json => setLocations(json.data || []))
      .catch(() => setLocations([]))
  }, [])

  return (
    <header className="w-full bg-white shadow-sm border-b">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">

        {/* LOGO WITH BRAND COLOR */}
        <Link 
          href="/home" 
          className="text-xl font-bold tracking-wide text-blue-700 hover:text-blue-800 transition"
        >
          Main Rent & Tours
        </Link>

        {/* DESKTOP NAV */}
        <nav className="space-x-6 hidden md:flex items-center">
          <Link href="/home" className="text-sm text-slate-700 hover:text-blue-700 transition">Home</Link>
          
          {/* Vehicles Dropdown */}
          <div className="relative" onMouseEnter={() => setShowCityDropdown(true)} onMouseLeave={() => setShowCityDropdown(false)}>
            <Link href="/vehicles" className="text-sm text-slate-700 hover:text-blue-700 transition flex items-center gap-1">
              Vehicles
              {locations.length > 0 && (
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              )}
            </Link>
            {showCityDropdown && locations.length > 0 && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                <Link href="/vehicles" className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700">
                  🚗 All Cities
                </Link>
                {locations.map((loc: any) => (
                  <Link 
                    key={loc._id} 
                    href={`/city/${encodeURIComponent(loc.city)}`}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    📍 {loc.city}
                  </Link>
                ))}
              </div>
            )}
          </div>
          
          <Link href="/about" className="text-sm text-slate-700 hover:text-blue-700 transition">About</Link>
          <Link href="/contact" className="text-sm text-slate-700 hover:text-blue-700 transition">Contact</Link>

          <Link 
            href="/admin/login" 
            className="px-3 py-1.5 rounded-md bg-blue-700 text-white text-sm font-medium hover:bg-blue-800 transition shadow-sm"
          >
            Login
          </Link>
        </nav>

        {/* MOBILE NAV WILL RENDER HERE IF COMPONENT IS IMPORTED */}
      </div>
    </header>
  )
}
