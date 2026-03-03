import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../globals.css'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { WhatsAppFloat } from '@/components/whatsapp-float'
import { LeadPopup } from '@/components/lead-popup'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Indian ArchPedia',
  description: 'Ready Made Building Design Library',
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <WhatsAppFloat />
      <LeadPopup />
    </>
  )
}
