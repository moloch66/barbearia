"use server"

import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/app/_lib/prisma"
import { stripe } from "@/app/_lib/stripe"

interface CreateCheckoutSessionParams {
  serviceId: string
  date: Date
}

export const createCheckoutSession = async ({
  serviceId,
  date,
}: CreateCheckoutSessionParams) => {
  // 1. Autenticação do usuário
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    throw new Error(
      "Você precisa estar autenticado para realizar um agendamento.",
    )
  }

  const bookingDate = new Date(date)

  // 2. Validação se a data/horário é futuro
  if (bookingDate <= new Date()) {
    throw new Error("Não é possível agendar para um horário que já passou.")
  }

  // 3. Buscar serviço no banco de dados para obter o PREÇO REAL (segurança)
  const service = await db.barbershopService.findUnique({
    where: {
      id: serviceId,
    },
    include: {
      barbershop: true,
    },
  })

  if (!service) {
    throw new Error("Serviço não encontrado.")
  }

  // 4. Verificação no servidor contra dupla reserva
  const existingBooking = await db.booking.findFirst({
    where: {
      serviceId,
      date: bookingDate,
      paymentStatus: {
        in: ["PAID", "PENDING"],
      },
    },
  })

  if (existingBooking) {
    throw new Error(
      "Este horário já foi reservado por outro cliente. Por favor, escolha outro horário.",
    )
  }

  // 5. Criar registro de reserva com status PENDING no banco
  const booking = await db.booking.create({
    data: {
      userId: session.user.id,
      serviceId: service.id,
      date: bookingDate,
      paymentStatus: "PENDING",
    },
  })

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  // 6. Criar Stripe Checkout Session
  const priceInCents = Math.round(Number(service.price) * 100)

  const checkoutSession = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    success_url: `${appUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/payment/cancel?booking_id=${booking.id}`,
    metadata: {
      bookingId: booking.id,
      userId: session.user.id,
      serviceId: service.id,
    },
    line_items: [
      {
        price_data: {
          currency: "brl",
          unit_amount: priceInCents,
          product_data: {
            name: service.name,
            description: `Agendamento na ${service.barbershop.name}`,
            images: service.imageUrl ? [service.imageUrl] : [],
          },
        },
        quantity: 1,
      },
    ],
  })

  // 7. Atualizar booking com o id da sessão do Stripe
  await db.booking.update({
    where: {
      id: booking.id,
    },
    data: {
      stripeCheckoutSessionId: checkoutSession.id,
    },
  })

  return { url: checkoutSession.url }
}
