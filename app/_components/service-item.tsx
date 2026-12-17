"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Barbershop, BarbershopService } from "@/generated/prisma/client"

import { Button } from "./ui/button"
import { Card, CardContent } from "./ui/card"
import { Calendar } from "./ui/calendar"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "./ui/sheet"

import { ptBR } from "date-fns/locale/pt-BR"
import { format, setHours, setMinutes, isToday } from "date-fns"
import { useSession } from "next-auth/react"
import { toast } from "sonner"

import { createBooking } from "../_actions/create-booking"
import { createCheckoutSession } from "../_actions/create-checkout-session"
import { getBookings } from "../_actions/get-bookings"

type Service = Omit<BarbershopService, "price"> & {
  price: number
}

interface ServiceItemProps {
  service: Service
  barbershop: Pick<Barbershop, "name">
}

const TIME_LIST = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
]

const ServiceItem = ({ service, barbershop }: ServiceItemProps) => {
  const { data } = useSession()

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)

  const [selectedTime, setSelectedTime] = useState<string | undefined>(
    undefined,
  )

  const [isCreatingBooking, setIsCreatingBooking] = useState(false)
  const [isCreatingCheckout, setIsCreatingCheckout] = useState(false)

  const [bookedTimes, setBookedTimes] = useState<string[]>([])
  const [isLoadingBookings, setIsLoadingBookings] = useState(false)

  useEffect(() => {
    const fetchBookings = async () => {
      if (!selectedDate) {
        setBookedTimes([])
        return
      }

      try {
        setIsLoadingBookings(true)

        const bookings = await getBookings({
          serviceId: service.id,
          date: selectedDate,
        })

        const times = bookings.map((booking) => {
          const bookingDate = new Date(booking.date)

          const hours = String(bookingDate.getHours()).padStart(2, "0")
          const minutes = String(bookingDate.getMinutes()).padStart(2, "0")

          return `${hours}:${minutes}`
        })

        setBookedTimes(times)
      } catch (error) {
        console.error("Erro ao buscar agendamentos:", error)

        toast.error("Não foi possível carregar os horários.")
      } finally {
        setIsLoadingBookings(false)
      }
    }

    fetchBookings()
  }, [selectedDate, service.id])

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date)
    setSelectedTime(undefined)
  }

  const handleTimeSelect = (time: string) => {
    if (bookedTimes.includes(time)) {
      return
    }

    if (selectedDate && isToday(selectedDate)) {
      const [hour, minute] = time.split(":").map(Number)

      const selectedDateTime = setMinutes(setHours(selectedDate, hour), minute)

      if (selectedDateTime <= new Date()) {
        return
      }
    }

    setSelectedTime(time)
  }

  /*
   * Cria o agendamento sem pagamento.
   */
  const handleCreateBooking = async () => {
    try {
      if (!data?.user?.id) {
        toast.error("Você precisa estar logado para fazer uma reserva.")
        return
      }

      if (!selectedDate || !selectedTime) {
        toast.error("Selecione uma data e um horário.")
        return
      }

      if (bookedTimes.includes(selectedTime)) {
        toast.error("Esse horário já foi reservado por outro cliente.")
        setSelectedTime(undefined)
        return
      }

      const [hour, minute] = selectedTime.split(":").map(Number)

      const dateWithMinute = setMinutes(selectedDate, minute)
      const dateWithTime = setHours(dateWithMinute, hour)

      if (dateWithTime <= new Date()) {
        toast.error("Esse horário já passou. Escolha outro horário.")
        setSelectedTime(undefined)
        return
      }

      setIsCreatingBooking(true)

      await createBooking({
        serviceId: service.id,
        userId: data.user.id,
        date: dateWithTime,
      })

      toast.success("Agendamento realizado com sucesso!")

      setSelectedTime(undefined)

      // Atualiza os horários ocupados depois do agendamento.
      const bookings = await getBookings({
        serviceId: service.id,
        date: selectedDate,
      })

      const times = bookings.map((booking) => {
        const bookingDate = new Date(booking.date)

        const hours = String(bookingDate.getHours()).padStart(2, "0")
        const minutes = String(bookingDate.getMinutes()).padStart(2, "0")

        return `${hours}:${minutes}`
      })

      setBookedTimes(times)
    } catch (error) {
      console.error("Erro ao criar agendamento:", error)

      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível realizar o agendamento.",
      )
    } finally {
      setIsCreatingBooking(false)
    }
  }

  /*
   * Cria o checkout do Stripe.
   */
  const handleCreateCheckout = async () => {
    try {
      if (!data?.user?.id) {
        toast.error("Você precisa estar logado para fazer uma reserva.")
        return
      }

      if (!selectedDate || !selectedTime) {
        toast.error("Selecione uma data e um horário.")
        return
      }

      if (bookedTimes.includes(selectedTime)) {
        toast.error("Esse horário já foi reservado por outro cliente.")
        setSelectedTime(undefined)
        return
      }

      const [hour, minute] = selectedTime.split(":").map(Number)

      const dateWithMinute = setMinutes(selectedDate, minute)
      const dateWithTime = setHours(dateWithMinute, hour)

      if (dateWithTime <= new Date()) {
        toast.error("Esse horário já passou. Escolha outro horário.")
        setSelectedTime(undefined)
        return
      }

      setIsCreatingCheckout(true)

      const { url } = await createCheckoutSession({
        serviceId: service.id,
        date: dateWithTime,
      })

      if (url) {
        window.location.href = url
      } else {
        throw new Error("Não foi possível gerar a página de pagamento.")
      }
    } catch (error) {
      console.error("Erro ao criar checkout:", error)

      toast.error(
        error instanceof Error
          ? error.message
          : "Erro ao iniciar o processo de pagamento.",
      )

      setIsCreatingCheckout(false)
    }
  }

  const formattedPrice = Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(service.price)

  // Remove horários já reservados e horários que já passaram hoje.
  const availableTimes = selectedDate
    ? TIME_LIST.filter((time) => {
        if (bookedTimes.includes(time)) {
          return false
        }

        if (isToday(selectedDate)) {
          const [hour, minute] = time.split(":").map(Number)

          const timeDate = setMinutes(setHours(selectedDate, hour), minute)

          if (timeDate <= new Date()) {
            return false
          }
        }

        return true
      })
    : []

  const isProcessing = isCreatingBooking || isCreatingCheckout

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="relative h-[110px] w-[110px] shrink-0 overflow-hidden rounded-xl">
          <Image
            src={service.imageUrl}
            alt={service.name}
            fill
            className="object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col space-y-2">
          <h3 className="text-sm font-semibold">{service.name}</h3>

          <p className="line-clamp-2 text-sm text-gray-400">
            {service.description}
          </p>

          <div className="flex items-center justify-between gap-2">
            <p className="text-primary text-sm font-semibold">
              {formattedPrice}
            </p>

            <Sheet>
              <SheetTrigger
                render={
                  <Button variant="secondary" size="sm">
                    Reservar
                  </Button>
                }
              />

              <SheetContent
                side="right"
                className="flex h-dvh w-[340px] max-w-[90vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-[360px]"
              >
                <SheetHeader className="shrink-0 border-b px-4 py-2.5">
                  <SheetTitle className="text-sm font-semibold">
                    Fazer Reserva
                  </SheetTitle>
                </SheetHeader>

                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                  <div className="shrink-0 border-b px-3 py-2">
                    <div className="border-border bg-background rounded-xl border p-2">
                      <Calendar
                        mode="single"
                        locale={ptBR}
                        selected={selectedDate}
                        onSelect={handleDateSelect}
                        disabled={{ before: new Date() }}
                        className="mx-auto w-full p-0 capitalize [--cell-size:1.3rem]"
                        classNames={{
                          month_caption:
                            "flex h-5 w-full items-center justify-center",
                          caption_label: "text-xs font-semibold",
                          nav: "absolute right-0 top-0 flex items-center gap-0.5",
                          button_previous: "size-5 p-0",
                          button_next: "size-5 p-0",
                          weekdays: "flex w-full",
                          weekday:
                            "flex h-5 flex-1 items-center justify-center text-[9px] font-normal text-muted-foreground",
                          week: "mt-0 flex w-full",
                          day: "flex h-5 flex-1 items-center justify-center p-0",
                          day_button: "size-5 rounded-full p-0 text-[10px]",
                        }}
                      />
                    </div>
                  </div>

                  {selectedDate && (
                    <div className="shrink-0 border-b px-3 py-2">
                      {isLoadingBookings ? (
                        <p className="py-2 text-center text-xs text-gray-400">
                          Carregando horários...
                        </p>
                      ) : availableTimes.length === 0 ? (
                        <p className="py-2 text-center text-xs text-gray-400">
                          Não há horários disponíveis para este dia.
                        </p>
                      ) : (
                        <div className="grid w-full grid-cols-5 gap-1">
                          {availableTimes.map((time) => (
                            <Button
                              key={time}
                              type="button"
                              variant={
                                selectedTime === time ? "default" : "outline"
                              }
                              size="sm"
                              disabled={isProcessing}
                              className="h-7 w-full min-w-0 rounded-full px-0 text-[10px]"
                              onClick={() => handleTimeSelect(time)}
                            >
                              {time}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {selectedDate && selectedTime && (
                    <div className="shrink-0 px-3 pt-2 pb-3">
                      <Card className="w-full rounded-xl">
                        <CardContent className="space-y-1.5 p-2.5">
                          <div className="flex w-full items-start justify-between gap-2">
                            <h4 className="min-w-0 flex-1 text-[11px] leading-tight font-semibold break-words">
                              {service.name}
                            </h4>

                            <p className="shrink-0 text-[11px] font-semibold whitespace-nowrap">
                              {formattedPrice}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <p className="shrink-0 text-[10px] text-gray-400">
                              Data
                            </p>

                            <p className="text-right text-[10px] capitalize">
                              {format(selectedDate, "dd 'de' MMMM", {
                                locale: ptBR,
                              })}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <p className="shrink-0 text-[10px] text-gray-400">
                              Horário
                            </p>

                            <p className="text-[10px]">{selectedTime}</p>
                          </div>

                          <div className="flex items-start justify-between gap-2">
                            <p className="shrink-0 text-[10px] text-gray-400">
                              Barbearia
                            </p>

                            <p className="min-w-0 flex-1 text-right text-[10px] leading-tight break-words">
                              {barbershop.name}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  <div className="min-h-0 flex-1" />
                </div>

                <SheetFooter className="bg-background shrink-0 border-t px-4 py-3">
                  <div className="flex w-full flex-col gap-2">
                    <Button
                      type="button"
                      className="h-8 w-full text-xs"
                      onClick={handleCreateBooking}
                      disabled={!selectedDate || !selectedTime || isProcessing}
                    >
                      {isCreatingBooking ? "Agendando..." : "Agendar"}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      className="h-8 w-full text-xs"
                      onClick={handleCreateCheckout}
                      disabled={!selectedDate || !selectedTime || isProcessing}
                    >
                      {isCreatingCheckout
                        ? "Preparando pagamento..."
                        : "Agendar e pagar agora"}
                    </Button>
                  </div>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ServiceItem
