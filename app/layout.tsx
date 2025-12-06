import '../styles/globals.css'
import { ReactNode } from 'react'
import Link from 'next/link'
import FloatingContactButtons from '../components/FloatingContactButtons'
import MobileNav from '../components/MobileNav'

export const metadata = {
  title: 'Main Rent & Tours',
  description: 'Reliable Cars. Fair Prices. Ready When You Are.',
  viewport: 'width=device-width, initial-scale=1'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-800">

        {/* HEADER */}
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
            <nav className="space-x-6 hidden md:block">
              <Link href="/home" className="text-sm text-slate-700 hover:text-blue-700 transition">Home</Link>
              <Link href="/vehicles" className="text-sm text-slate-700 hover:text-blue-700 transition">Vehicles</Link>
              <Link href="/about" className="text-sm text-slate-700 hover:text-blue-700 transition">About</Link>
              <Link href="/contact" className="text-sm text-slate-700 hover:text-blue-700 transition">Contact</Link>

              <Link 
                href="/admin/login" 
                className="px-3 py-1.5 rounded-md bg-blue-700 text-white text-sm font-medium hover:bg-blue-800 transition shadow-sm"
              >
                Login
              </Link>
            </nav>

            {/* MOBILE NAV */}
            <MobileNav />
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="min-h-screen">{children}</main>

        {/* FOOTER */}
        <footer className="w-full bg-white border-t mt-12 shadow-sm">
          <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-slate-600">
            © {new Date().getFullYear()} <span className="font-semibold text-blue-700">Uzair. Powered by innovation.</span> — All rights reserved.
          </div>
        </footer>

        {/* Floating contact buttons */}
        <FloatingContactButtons />
      </body>
    </html>
  )
}
