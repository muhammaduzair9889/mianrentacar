import '../styles/globals.css'
import { ReactNode } from 'react'
import Link from 'next/link'
import FloatingContactButtons from '../components/FloatingContactButtons'
import MobileNav from '../components/MobileNav'

export const metadata = {
  title: 'Main Rent A Cars',
  description: 'Reliable Cars. Fair Prices. Ready When You Are.',
  viewport: 'width=device-width, initial-scale=1'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="w-full border-b">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/home" className="text-xl font-semibold">Main Rent A Cars</Link>
            <nav className="space-x-4 hidden md:block">
              <Link href="/home" className="text-sm">Home</Link>
              <Link href="/vehicles" className="text-sm">Vehicles</Link>
              <Link href="/about" className="text-sm">About</Link>
              <Link href="/contact" className="text-sm">Contact</Link>
              <Link href="/admin/login" className="text-sm font-medium">Admin</Link>
            </nav>
            <MobileNav />
          </div>
        </header>

        <main>{children}</main>

        <footer className="w-full border-t mt-12">
          <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-slate-600">
            © {new Date().getFullYear()} Main Rent A Cars — All rights reserved.
          </div>
        </footer>

        {/* Floating contact buttons appear on every page */}
        <FloatingContactButtons />
      </body>
    </html>
  )
}