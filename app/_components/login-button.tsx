"use client"

import { LogInIcon } from "lucide-react"
import { signIn } from "next-auth/react"

import { Button } from "./ui/button"

const LoginButton = () => {
  return (
    <Button className="w-full gap-2" onClick={() => signIn("google")}>
      <LogInIcon size={18} />
      Fazer Login
    </Button>
  )
}

export default LoginButton
