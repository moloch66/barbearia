"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, CalendarDays, User } from "lucide-react"

export default function Footer() {
  const pathname = usePathname()

  const isHome = pathname === "/"
  const isBookings = pathname === "/bookings"

  return (
    <footer className="fixed right-0 bottom-0 left-0 z-40 border-t border-zinc-800 bg-[#141518] md:static md:mt-12">
      <div className="mx-auto flex h-16 max-w-md items-center justify-around md:h-20 md:max-w-7xl md:justify-start md:gap-8 md:px-8">
        {/* ========================== */}
        {/* INÍCIO */}
        {/* ========================== */}

        <Link
          href="/"
          className={`flex flex-col items-center gap-1 transition-colors md:flex-row md:gap-3 md:px-4 md:py-3 ${
            isHome ? "text-primary" : "text-gray-400 hover:text-white"
          }`}
        >
          <Home size={22} />

          <span className="text-[11px]">Início</span>
        </Link>

        {/* ========================== */}
        {/* AGENDA */}
        {/* ========================== */}

        <Link
          href="/bookings"
          className={`flex flex-col items-center gap-1 transition-colors md:flex-row md:gap-3 md:px-4 md:py-3 ${
            isBookings ? "text-primary" : "text-gray-400 hover:text-white"
          }`}
        >
          <CalendarDays size={22} />

          <span className="text-[11px]">Agenda</span>
        </Link>

        {/* ========================== */}
        {/* PERFIL */}
        {/* ========================== */}

        <button
          type="button"
          className="flex flex-col items-center gap-1 text-gray-400 transition-colors hover:text-white md:flex-row md:gap-3 md:px-4 md:py-3"
        >
          <User size={22} />

          <span className="text-[11px]">Perfil</span>
        </button>
      </div>
    </footer>
  )
}
