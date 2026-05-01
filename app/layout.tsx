import '../styles/globals.css'
import { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'
import Header from '../components/Header'
import FloatingContactButtons from '../components/FloatingContactButtons'
import MobileNav from '../components/MobileNav'
import { CityProvider } from '../components/CityProvider'

const siteUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Main Rent & Tours',
    template: '%s | Main Rent & Tours'
  },
  description: 'Reliable cars, fair prices, and quick support for your next trip across Pakistan.',
  keywords: ['car rental', 'rent a car', 'Pakistan car hire', 'airport pickup', 'chauffeur service', 'SUV rental'],
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Main Rent & Tours',
    description: 'Reliable cars, fair prices, and quick support for your next trip across Pakistan.',
    url: '/',
    siteName: 'Main Rent & Tours',
    images: ['/og-image.png'],
    locale: 'en_US',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Main Rent & Tours',
    description: 'Reliable cars, fair prices, and quick support for your next trip across Pakistan.',
    images: ['/og-image.png']
  },
  robots: { index: true, follow: true }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1
}

export default function RootLayout({ children }: { children: ReactNode }) {

  const localBusinessJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Main Rent & Tours',
    url: siteUrl,
    telephone: '+92 320 4813073',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Dilsshad Street, Daroghe Wala',
      addressLocality: 'Lahore',
      addressCountry: 'PK'
    },
    sameAs: [
      'https://facebook.com',
      'https://instagram.com',
      'https://tiktok.com'
    ]
  }

  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-800">
        <CityProvider>
          <script
            type="application/ld+json"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
          />

          {/* HEADER with City Dropdown */}
          <Header />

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
        </CityProvider>
      </body>
    </html>
  )
}
