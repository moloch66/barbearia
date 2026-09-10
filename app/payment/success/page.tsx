import { db } from "@/app/_lib/prisma"
import Header from "@/app/_components/ui/header"
import { Card, CardContent } from "@/app/_components/ui/card"
import { Button } from "@/app/_components/ui/button"
import { Badge } from "@/app/_components/ui/badge"
import { CheckCircle2Icon, CalendarIcon } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale/pt-BR"

interface SuccessPageProps {
  searchParams: Promise<{
    session_id?: string
  }>
}

const SuccessPage = async ({ searchParams }: SuccessPageProps) => {
  const { session_id } = await searchParams

  let booking = null

  if (session_id) {
    booking = await db.booking.findFirst({
      where: {
        stripeCheckoutSessionId: session_id,
      },
      include: {
        service: {
          include: {
            barbershop: true,
          },
        },
      },
    })
  }

  const isConfirmed = booking?.paymentStatus === "PAID"

  return (
    <div>
      <Header />

      <main className="mx-auto flex max-w-md flex-col items-center justify-center space-y-6 p-5 pt-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
          <CheckCircle2Icon className="h-10 w-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold">Reserva Solicitada com Sucesso!</h1>
          <p className="text-sm text-gray-400">
            {isConfirmed
              ? "Seu pagamento foi confirmado e seu agendamento está garantido."
              : "Estamos confirmando seu pagamento com o provedor. Em poucos instantes seu agendamento estará atualizado."}
          </p>
        </div>

        {booking && (
          <Card className="w-full rounded-xl border border-zinc-800 bg-[#191a1e] text-left">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">
                  {booking.service.name}
                </h3>
                <Badge variant={isConfirmed ? "default" : "secondary"}>
                  {isConfirmed ? "Pago" : "Aguardando confirmação"}
                </Badge>
              </div>

              <div className="space-y-1 text-xs text-gray-300">
                <p>
                  <span className="text-gray-400">Barbearia:</span>{" "}
                  {booking.service.barbershop.name}
                </p>
                <p>
                  <span className="text-gray-400">Data:</span>{" "}
                  <span className="capitalize">
                    {format(new Date(booking.date), "dd 'de' MMMM 'de' yyyy", {
                      locale: ptBR,
                    })}
                  </span>
                </p>
                <p>
                  <span className="text-gray-400">Horário:</span>{" "}
                  {format(new Date(booking.date), "HH:mm")}
                </p>
                <p>
                  <span className="text-gray-400">Valor Pago:</span>{" "}
                  <span className="text-primary font-semibold">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(Number(booking.service.price))}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="w-full space-y-2 pt-2">
          <Link href="/bookings" className="block w-full">
            <Button className="w-full gap-2">
              <CalendarIcon className="h-4 w-4" /> Ver meus agendamentos
            </Button>
          </Link>

          <Link href="/" className="block w-full">
            <Button variant="outline" className="w-full">
              Voltar para a página inicial
            </Button>
          </Link>
        </div>
      </main>
    </div>
  )
}

export default SuccessPage
