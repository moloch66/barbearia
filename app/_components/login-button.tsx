"use client"

import { LogInIcon } from "lucide-react"
import { signIn } from "next-auth/react"

import { Button } from "./ui/button"

const LoginButton = () => {
  return (
    <Button
      className="h-10 w-[min(100%,11rem)] gap-2 rounded-xl px-5 text-sm font-semibold shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(0,0,0,0.55)]"
      onClick={() => signIn("google")}
    >
      <LogInIcon size={18} />
      Fazer Login
    </Button>
  )
}

export default LoginButton
