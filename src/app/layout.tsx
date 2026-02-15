import type { Metadata } from 'next'
import { Lora } from 'next/font/google'
import './globals.css'

const lora = Lora({ 
  subsets: ['latin'],
  variable: '--font-lora',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Nested JSON Flattener',
  description: 'Transform complex nested API responses into flat CSV files',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" class="dark">
      <body className={`${lora.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}