"use server"

import { getServerSession } from "next-auth"
import { revalidatePath } from "next/cache"

import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/app/_lib/prisma"

export const deleteBooking = async (bookingId: string) => {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    throw new Error("Você precisa estar logado.")
  }

  const booking = await db.booking.findFirst({
    where: {
      id: bookingId,
      userId: session.user.id,
    },
  })

  if (!booking) {
    throw new Error("Agendamento não encontrado.")
  }

  if (booking.paymentStatus === "PAID") {
    // Para reservas pagas, apenas atualiza o status para CANCELED mantendo o histórico
    // para viabilizar conciliação/reembolsos manuais no futuro sem fazer refund automático
    await db.booking.update({
      where: {
        id: booking.id,
      },
      data: {
        paymentStatus: "CANCELED",
      },
    })
  } else {
    await db.booking.delete({
      where: {
        id: booking.id,
      },
    })
  }

  revalidatePath("/bookings")

  return true
}
