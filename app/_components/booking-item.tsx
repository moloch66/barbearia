"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Card, CardContent } from "./ui/card"

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from "./ui/sheet"

import PhoneItem from "./phone-item"
import { deleteBooking } from "@/app/_actions/delete-booking"

interface BookingItemProps {
  booking: {
    id: string
    date: Date
    service: {
      name: string
      description: string
      imageUrl: string
      price: number
      barbershop: {
        name: string
        imageUrl?: string
        adress: string
        phones: string[]
      }
    }
  }
  finished?: boolean
}

const BookingItem = ({ booking, finished = false }: BookingItemProps) => {
  const router = useRouter()

  const [open, setOpen] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const bookingDate = new Date(booking.date)

  const month = bookingDate.toLocaleDateString("pt-BR", {
    month: "short",
  })

  const day = bookingDate.toLocaleDateString("pt-BR", {
    day: "2-digit",
  })

  const time = bookingDate.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })

  const formattedPrice = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(booking.service.price))

  const barbershopName = booking.service.barbershop.name
  const barbershopAddress = booking.service.barbershop.adress
  const phones = booking.service.barbershop.phones || []

  const initials = barbershopName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()

  const statusText = finished ? "Finalizado" : "Confirmado"

  const handleDeleteBooking = async () => {
    if (isDeleting) return

    try {
      setIsDeleting(true)

      await deleteBooking(booking.id)

      toast.success("Reserva cancelada com sucesso!")

      setConfirmCancel(false)
      setOpen(false)

      router.refresh()
    } catch (error) {
      console.error("Erro ao cancelar reserva:", error)

      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível cancelar a reserva.",
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        {/* CARD */}
        <Card
          onClick={() => setOpen(true)}
          className={`h-[105px] w-full cursor-pointer overflow-hidden rounded-xl border border-zinc-800 bg-[#191a1e] transition-colors hover:border-zinc-700 md:h-[132px] ${
            finished ? "opacity-70" : ""
          }`}
        >
          <CardContent className="flex h-full w-full p-0">
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 px-4 md:gap-2 md:px-5">
              <Badge
                className="w-fit px-2 py-0 text-[9px] leading-4 md:text-[11px]"
                variant={finished ? "secondary" : "default"}
              >
                {statusText}
              </Badge>

              <h3 className="truncate text-[12px] leading-4 font-semibold md:text-base">
                {booking.service.name}
              </h3>

              <div className="flex min-w-0 items-center gap-1.5">
                <Avatar className="h-6 w-6 shrink-0 md:h-8 md:w-8">
                  <AvatarImage
                    src={booking.service.imageUrl}
                    alt={booking.service.name}
                  />

                  <AvatarFallback className="text-[8px]">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <p className="truncate text-[9px] text-gray-400 md:text-xs">
                  {barbershopName}
                </p>
              </div>
            </div>

            <div className="flex w-[48px] shrink-0 flex-col items-center justify-center border-l border-zinc-800 px-1 md:w-[72px]">
              <p className="text-[8px] text-gray-400 capitalize md:text-[10px]">
                {month}
              </p>

              <p className="text-xl leading-none font-semibold md:text-2xl">
                {day}
              </p>

              <p className="mt-1 text-[9px] md:text-[11px]">{time}</p>
            </div>
          </CardContent>
        </Card>

        {/* SHEET */}
        <SheetContent
          side="right"
          className="flex h-dvh w-[340px] max-w-[90vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-[360px]"
        >
          <SheetHeader className="shrink-0 border-b px-4 py-3">
            <SheetTitle className="text-sm font-semibold">
              Detalhes do Agendamento
            </SheetTitle>

            <SheetDescription className="text-xs">
              Confira as informações do seu agendamento.
            </SheetDescription>
          </SheetHeader>

          <div className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto [&::-webkit-scrollbar]:hidden">
            <div className="space-y-4 p-4">
              {/* MAPA */}
              <div className="relative h-[180px] w-full overflow-hidden rounded-xl border border-zinc-800">
                <iframe
                  title="Localização da barbearia"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(
                    barbershopAddress,
                  )}&output=embed`}
                  className="absolute inset-0 h-full w-full border-0 grayscale-[25%]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />

                <div className="absolute right-3 bottom-3 left-3 z-10">
                  <Card className="overflow-hidden rounded-xl border border-white/10 bg-[#191a1e]/95 shadow-xl backdrop-blur-md">
                    <CardContent className="flex items-start gap-3 p-2.5">
                      <div className="relative h-[58px] w-[58px] shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src={booking.service.imageUrl}
                          alt={booking.service.name}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="text-xs font-semibold">
                          {booking.service.name}
                        </h3>

                        <p className="text-[10px] leading-tight break-words text-gray-400">
                          {booking.service.description}
                        </p>

                        <div className="flex items-center justify-between gap-2">
                          <p className="text-primary text-[11px] font-semibold">
                            {formattedPrice}
                          </p>

                          <Badge
                            variant={finished ? "secondary" : "default"}
                            className="shrink-0 px-2 py-0 text-[8px]"
                          >
                            {statusText}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* BARBEARIA */}
              <Card className="rounded-xl">
                <CardContent className="space-y-3 p-3">
                  <div>
                    <p className="text-[10px] text-gray-400">Barbearia</p>

                    <p className="text-sm font-semibold">{barbershopName}</p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-400">Endereço</p>

                    <p className="text-xs leading-relaxed">
                      {barbershopAddress}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* AGENDAMENTO */}
              <Card className="rounded-xl">
                <CardContent className="space-y-3 p-3">
                  <div className="flex w-full items-start justify-between gap-2">
                    <h4 className="min-w-0 flex-1 text-xs leading-tight font-semibold break-words">
                      {booking.service.name}
                    </h4>

                    <p className="shrink-0 text-xs font-semibold whitespace-nowrap">
                      {formattedPrice}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] text-gray-400">Data</p>

                    <p className="text-right text-[10px] capitalize">
                      {bookingDate.toLocaleDateString("pt-BR", {
                        weekday: "long",
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-gray-400">Horário</p>

                    <p className="text-[10px]">{time}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-gray-400">Status</p>

                    <Badge
                      variant={finished ? "secondary" : "default"}
                      className="px-2 py-0 text-[8px]"
                    >
                      {statusText}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* TELEFONES */}
              {phones.length > 0 && (
                <Card className="rounded-xl">
                  <CardContent className="space-y-3 p-3">
                    <div className="space-y-2">
                      <p className="text-[10px] text-gray-400">Telefone</p>

                      <p className="text-sm font-semibold">
                        Contato da barbearia
                      </p>
                    </div>

                    <div className="space-y-2">
                      {phones.map((phone) => (
                        <PhoneItem key={phone} phone={phone} />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* RODAPÉ */}
          <SheetFooter>
            <div className="flex w-full items-center justify-end gap-3">
              <SheetClose
                render={
                  <Button type="button" variant="outline">
                    Voltar
                  </Button>
                }
              />

              {!finished && (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={isDeleting}
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    setConfirmCancel(true)
                  }}
                >
                  Cancelar Reserva
                </Button>
              )}
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* CONFIRMAÇÃO FORA DO SHEET */}
      {confirmCancel && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm rounded-xl border border-zinc-800 bg-[#191a1e] p-5 shadow-2xl">
            <h2 className="text-base font-semibold">Cancelar reserva?</h2>

            <p className="mt-2 text-sm text-gray-400">
              Tem certeza que deseja cancelar esta reserva? Essa ação não poderá
              ser desfeita.
            </p>

            <div className="mt-5 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setConfirmCancel(false)}
              >
                Voltar
              </Button>

              <Button
                type="button"
                variant="destructive"
                disabled={isDeleting}
                onClick={handleDeleteBooking}
              >
                {isDeleting ? "Cancelando..." : "Confirmar cancelamento"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default BookingItem
