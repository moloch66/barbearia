import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"
import { db } from "@/app/_lib/prisma"

import Header from "@/app/_components/ui/header"
import BookingItem from "@/app/_components/booking-item"

const BookingsPage = async () => {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/")
  }

  const bookings = await db.booking.findMany({
    where: {
      userId: session.user.id,
      paymentStatus: {
        not: "CANCELED",
      },
    },
    include: {
      service: {
        include: {
          barbershop: true,
        },
      },
    },
    orderBy: {
      date: "asc",
    },
  })

  const now = new Date()

  const confirmedBookings = bookings.filter(
    (booking) => new Date(booking.date) >= now,
  )

  const finishedBookings = bookings.filter(
    (booking) => new Date(booking.date) < now,
  )

  return (
    <div>
      <Header />

      <main className="mx-auto w-full max-w-7xl space-y-8 p-6 pb-24 md:space-y-10 md:px-8 md:py-10 md:pb-10">
        <h1 className="text-xl font-bold md:text-3xl">Agendamentos</h1>

        {/* CONFIRMADOS */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase">
            Confirmados
          </h2>

          {confirmedBookings.length === 0 ? (
            <p className="text-sm text-gray-400">
              Nenhum agendamento confirmado.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {confirmedBookings.map((booking) => (
                <BookingItem
                  key={booking.id}
                  booking={{
                    ...booking,
                    service: {
                      ...booking.service,
                      price: Number(booking.service.price),
                    },
                  }}
                />
              ))}
            </div>
          )}
        </section>

        {/* FINALIZADOS */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase">
            Finalizados
          </h2>

          {finishedBookings.length === 0 ? (
            <p className="text-sm text-gray-400">
              Nenhum agendamento finalizado.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {finishedBookings.map((booking) => (
                <BookingItem
                  key={booking.id}
                  booking={{
                    ...booking,
                    service: {
                      ...booking.service,
                      price: Number(booking.service.price),
                    },
                  }}
                  finished
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default BookingsPage
