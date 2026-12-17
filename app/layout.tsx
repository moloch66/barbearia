import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

import { Toaster } from "@/app/_components/ui/sonner"
import Footer from "@/app/_components/ui/footer"
import PortfolioFloat from "@/app/_components/portfolio-float"
import AuthProvider from "./_providers/auth"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Barbearias",
  description: "Sistema de agendamento para barbearias",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`dark ${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="bg-background text-foreground min-h-screen">
        {/* CORRIGIDO: AuthProvider agora envolve todo o conteúdo do body (main, Toaster, Footer),
            já que ele precisa fornecer o contexto de sessão pra qualquer componente filho que use hooks
            do next-auth, como o botão de login/avatar */}
        <AuthProvider>
          <main className="pb-16 md:pb-0">{children}</main>

          <Toaster />
          <PortfolioFloat />
          <Footer />
        </AuthProvider>
      </body>
    </html>
  )
}
