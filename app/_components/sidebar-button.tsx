// ==========================
// BIBLIOTECAS
// ==========================

"use client"

import Image from "next/image"
import Link from "next/link"

import {
  MenuIcon,
  HomeIcon,
  CalendarIcon,
  LogOutIcon,
  LogInIcon,
} from "lucide-react"

import { signIn, signOut, useSession } from "next-auth/react"

// ==========================
// COMPONENTES UI
// ==========================

import { Button } from "./ui/button"

import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "./ui/sheet"

import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar"

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog"

// ==========================
// TIPAGEM
// ==========================

interface QuickSearchOption {
  icon: string
  title: string
}

// ==========================
// OPÇÕES DE BUSCA RÁPIDA
// ==========================

const quickSearchOptions: QuickSearchOption[] = [
  {
    icon: "/cabelo.svg",
    title: "Cabelo",
  },
  {
    icon: "/barba.svg",
    title: "Barba",
  },
  {
    icon: "/acabamento.svg",
    title: "Acabamento",
  },
  {
    icon: "/hidratacao.svg",
    title: "Hidratação",
  },
  {
    icon: "/sobrancelha.svg",
    title: "Sobrancelha",
  },
  {
    icon: "/massagem.svg",
    title: "Massagem",
  },
]

// ==========================
// COMPONENTE
// ==========================

const SidebarButton = () => {
  const { data: session } = useSession()

  // ==========================
  // LOGIN COM GOOGLE
  // ==========================

  const handleLoginWithGoogleClick = async () => {
    await signIn("google", {
      callbackUrl: "/",
    })
  }

  // ==========================
  // LOGOUT
  // ==========================

  const handleLogoutClick = async () => {
    await signOut({
      callbackUrl: "/",
    })
  }

  return (
    <Sheet>
      {/* ========================== */}
      {/* BOTÃO MENU */}
      {/* ========================== */}

      <SheetTrigger render={<Button size="icon" variant="outline" />}>
        <MenuIcon />
      </SheetTrigger>

      {/* ========================== */}
      {/* CONTEÚDO DO MENU */}
      {/* ========================== */}

      <SheetContent className="flex h-full flex-col p-0">
        {/* ========================== */}
        {/* CABEÇALHO */}
        {/* ========================== */}

        <SheetHeader className="shrink-0 px-5 pt-5 pb-0">
          <SheetTitle className="text-left">Menu</SheetTitle>
        </SheetHeader>

        {/* ========================== */}
        {/* ÁREA ROLÁVEL */}
        {/* ========================== */}

        <div className="flex min-h-0 flex-1 [scrollbar-width:none] flex-col overflow-y-auto [&::-webkit-scrollbar]:hidden">
          {/* ========================== */}
          {/* USUÁRIO */}
          {/* ========================== */}

          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-solid px-5 py-5">
            {session?.user ? (
              <div className="flex min-w-0 items-center gap-3">
                {/* AVATAR */}

                <Avatar className="shrink-0">
                  <AvatarImage
                    src={session.user.image || "/user.svg"}
                    alt={session.user.name || "Usuário"}
                  />

                  <AvatarFallback>
                    {session.user.name?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>

                {/* INFORMAÇÕES */}

                <div className="flex min-w-0 flex-col">
                  <p className="truncate font-bold">{session.user.name}</p>

                  <p className="truncate text-sm text-gray-400">
                    {session.user.email}
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* USUÁRIO DESLOGADO */}

                <h2 className="font-bold">Olá, faça seu Login!</h2>

                {/* DIALOG LOGIN */}

                <Dialog>
                  <DialogTrigger
                    render={<Button size="icon" variant="outline" />}
                  >
                    <LogInIcon size={18} />
                  </DialogTrigger>

                  <DialogContent className="w-[90%]">
                    <DialogHeader>
                      <DialogTitle>Faça login na plataforma</DialogTitle>

                      <DialogDescription>
                        Conecte-se usando sua conta do Google
                      </DialogDescription>
                    </DialogHeader>

                    <Button
                      variant="outline"
                      className="gap-2 font-bold"
                      onClick={handleLoginWithGoogleClick}
                    >
                      <Image
                        src="/google.svg"
                        alt="Google"
                        width={18}
                        height={18}
                      />
                      Google
                    </Button>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>

          {/* ========================== */}
          {/* NAVEGAÇÃO */}
          {/* ========================== */}

          <div className="flex shrink-0 flex-col gap-1 border-b border-solid p-5">
            {/* INÍCIO */}

            <SheetClose
              render={
                <Link
                  href="/"
                  className="hover:bg-accent hover:text-accent-foreground flex h-9 w-full items-center justify-start gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors"
                />
              }
            >
              <HomeIcon size={18} />

              <span>Início</span>
            </SheetClose>

            {/* AGENDAMENTOS */}

            <SheetClose
              render={
                <Link
                  href="/bookings"
                  className="hover:bg-accent hover:text-accent-foreground flex h-9 w-full items-center justify-start gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors"
                />
              }
            >
              <CalendarIcon size={18} />

              <span>Agendamentos</span>
            </SheetClose>
          </div>

          {/* ========================== */}
          {/* BUSCA RÁPIDA */}
          {/* ========================== */}

          <div className="flex flex-col gap-1 border-b border-solid p-5">
            {quickSearchOptions.map((option) => (
              <SheetClose
                key={option.title}
                render={
                  <Link
                    href={`/barbershops?search=${option.title}`}
                    className="hover:bg-accent hover:text-accent-foreground flex h-9 w-full items-center justify-start gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors"
                  />
                }
              >
                <Image
                  src={option.icon}
                  alt={option.title}
                  width={18}
                  height={18}
                />

                <span>{option.title}</span>
              </SheetClose>
            ))}
          </div>
        </div>

        {/* ========================== */}
        {/* SAIR DA CONTA */}
        {/* ========================== */}
        {/*

        */}

        {session?.user && (
          <div className="shrink-0 border-t border-solid p-3">
            <SheetClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-start gap-2 text-sm font-medium"
                  onClick={handleLogoutClick}
                />
              }
            >
              <LogOutIcon size={18} />

              <span>Sair da conta</span>
            </SheetClose>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

export default SidebarButton
