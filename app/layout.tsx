import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Developer Portal',
  description: 'Internal developer portal — services, teams, APIs, SLOs',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-surface-0 text-gray-200 font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
