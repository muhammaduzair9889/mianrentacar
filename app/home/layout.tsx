import type { Metadata } from 'next'
import type { ReactNode } from 'react'

const siteUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  title: 'Premium Car Rentals in Pakistan | Main Rent & Tours',
  description: 'Browse curated vehicles, premium support, and transparent pricing across our branches in Pakistan.',
  alternates: { canonical: '/home' },
  openGraph: {
    title: 'Premium Car Rentals in Pakistan | Main Rent & Tours',
    description: 'Browse curated vehicles, premium support, and transparent pricing across our branches in Pakistan.',
    url: '/home',
    images: ['/og-image.png'],
    siteName: 'Main Rent & Tours',
    locale: 'en_US',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Premium Car Rentals in Pakistan | Main Rent & Tours',
    description: 'Browse curated vehicles, premium support, and transparent pricing across our branches in Pakistan.',
    images: ['/og-image.png']
  },
  metadataBase: new URL(siteUrl)
}

export default function HomeLayout({ children }: { children: ReactNode }) {
  return children
}
