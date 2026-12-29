import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google'
import { assetPath } from '@/lib/assets'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Ciber Prime | Automações com IA, Agentes Inteligentes & Dados',
  description:
    'A Ciber Prime cria automações com IA (n8n), agentes inteligentes humanizados, sites de alta performance, web design e dashboards em Power BI. Levamos sua operação para o próximo nível.',
  keywords: [
    'automação com IA',
    'n8n',
    'agentes de IA',
    'inteligência artificial',
    'desenvolvimento web',
    'web design',
    'Power BI',
    'Evolution API',
    'WhatsApp',
    'RD Station',
  ],
  generator: 'v0.app',
  icons: {
    icon: assetPath('/ciber-prime-logo.png'),
    apple: assetPath('/apple-icon.png'),
  },
  openGraph: {
    title: 'Ciber Prime | Automações com IA & Agentes Inteligentes',
    description:
      'Automações ponta a ponta com n8n, agentes de IA humanizados e dashboards de dados que transformam operações.',
    type: 'website',
    locale: 'pt_BR',
  },
}

export const viewport: Viewport = {
  themeColor: '#0a1410',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`dark bg-background ${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased font-sans">
        {children}
        {process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_BASE_PATH && <Analytics />}
      </body>
    </html>
  )
}
