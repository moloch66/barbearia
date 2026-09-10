"use client"

import { Button } from "@/app/_components/ui/button"
import { SmartphoneIcon, CopyIcon } from "lucide-react"
import { toast } from "sonner"

interface PhoneItemProps {
  phone: string
}

const PhoneItem = ({ phone }: PhoneItemProps) => {
  const handleCopyPhoneClick = (phone: string) => {
    navigator.clipboard.writeText(phone)
    toast.success("Telefone copiado para a área de transferência!")
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <SmartphoneIcon size={18} />
        <p className="text-sm">{phone}</p>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={() => handleCopyPhoneClick(phone)}
      >
        <CopyIcon size={16} className="mr-2" />
        Copiar
      </Button>
    </div>
  )
}

export default PhoneItem
