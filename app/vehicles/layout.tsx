import type { Metadata } from 'next'
import type { ReactNode } from 'react'

const siteUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  title: 'Vehicles for Rent | Main Rent & Tours',
  description: 'Compare sedans, SUVs, and premium cars with transparent daily pricing and branch support.',
  alternates: { canonical: '/vehicles' },
  openGraph: {
    title: 'Vehicles for Rent | Main Rent & Tours',
    description: 'Compare sedans, SUVs, and premium cars with transparent daily pricing and branch support.',
    url: '/vehicles',
    images: ['/og-image.png'],
    siteName: 'Main Rent & Tours',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vehicles for Rent | Main Rent & Tours',
    description: 'Compare sedans, SUVs, and premium cars with transparent daily pricing and branch support.',
    images: ['/og-image.png']
  },
  metadataBase: new URL(siteUrl)
}

export default function VehiclesLayout({ children }: { children: ReactNode }) {
  return children
}
