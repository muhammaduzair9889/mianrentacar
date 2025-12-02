'use client'
import Link from 'next/link'
import { useState } from 'react'

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false)

  const toggleMenu = () => {
    setIsOpen(!isOpen)
  }

  return (
    <nav className="md:hidden">
      <button
        onClick={toggleMenu}
        className="p-2 rounded hover:bg-slate-100 text-2xl"
        aria-label="Toggle menu"
      >
        ☰
      </button>

      {isOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white border-b shadow-lg z-50">
          <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-2">
            <Link href="/home" onClick={() => setIsOpen(false)} className="block w-full text-sm py-3 px-4 rounded-md hover:bg-slate-100 active:bg-slate-200 transition-colors">
              Home
            </Link>
            <Link href="/vehicles" onClick={() => setIsOpen(false)} className="block w-full text-sm py-3 px-4 rounded-md hover:bg-slate-100 active:bg-slate-200 transition-colors">
              Vehicles
            </Link>
            <Link href="/about" onClick={() => setIsOpen(false)} className="block w-full text-sm py-3 px-4 rounded-md hover:bg-slate-100 active:bg-slate-200 transition-colors">
              About
            </Link>
            <Link href="/contact" onClick={() => setIsOpen(false)} className="block w-full text-sm py-3 px-4 rounded-md hover:bg-slate-100 active:bg-slate-200 transition-colors">
              Contact
            </Link>
            <Link href="/admin/login" onClick={() => setIsOpen(false)} className="block w-full text-sm py-3 px-4 rounded-md font-medium text-blue-600 hover:bg-blue-50 active:bg-blue-100 transition-colors">
              Admin
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
