import type { Metadata, Viewport } from 'next'
import { Inter, Outfit } from 'next/font/google'
import './globals.css'
import { ClientLayout } from '@/components/client-layout'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#C5A059', // Brand Gold
}

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3000'),
  title: {
    default: 'Indian Archpedia | Premium Architectural Design Library',
    template: '%s | Indian Archpedia'
  },
  description: 'Access thousands of professional architectural designs, 3D models, and construction drawings for modern Indian homes and commercial spaces.',
  keywords: ['architectural design', 'house plans India', '3D home models', 'modern villa designs', 'Indian Archpedia', 'building plans'],
  authors: [{ name: 'Indian Archpedia' }],
  creator: 'Indian Archpedia',
  publisher: 'Indian Archpedia',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: 'Indian Archpedia | Premium Architectural Design Library',
    description: 'Professional architectural designs and 3D models for modern living.',
    url: 'https://indianarchpedia.com',
    siteName: 'Indian Archpedia',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Indian Archpedia Design Showcase',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Indian Archpedia | Home Design Library',
    description: 'Access thousands of professional architectural designs and 3D models.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

import { OrganizationSchema } from '@/components/json-ld'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className={inter.className} suppressHydrationWarning>
        <ClientLayout key="root-client-layout">
          {children}
        </ClientLayout>
        <OrganizationSchema />
      </body>
    </html>
  )
}
