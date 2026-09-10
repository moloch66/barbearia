import { headers } from "next/headers"
import { NextResponse } from "next/server"
import Stripe from "stripe"
import { stripe } from "@/app/_lib/stripe"
import { db } from "@/app/_lib/prisma"
import { revalidatePath } from "next/cache"

export async function POST(req: Request) {
  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get("stripe-signature")

  if (!signature) {
    return NextResponse.json(
      { error: "Assinatura do Stripe ausente." },
      { status: 400 },
    )
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET não configurada.")
    return NextResponse.json(
      { error: "Webhook secret não configurada no servidor." },
      { status: 500 },
    )
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error("Erro ao validar assinatura do webhook Stripe:", err)
    return NextResponse.json(
      {
        error: `Webhook error: ${err instanceof Error ? err.message : "Assinatura inválida"}`,
      },
      { status: 400 },
    )
  }

  // Tratamento de Eventos
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session

      const bookingId = session.metadata?.bookingId

      let booking = null

      if (bookingId) {
        booking = await db.booking.findUnique({
          where: { id: bookingId },
        })
      } else if (session.id) {
        booking = await db.booking.findFirst({
          where: { stripeCheckoutSessionId: session.id },
        })
      }

      if (booking) {
        // IDEMPOTÊNCIA: Se já foi processado e está marcado como PAID, ignorar
        if (booking.paymentStatus === "PAID") {
          console.log(
            `Evento ${event.id} já processado para o booking ${booking.id}`,
          )
          return NextResponse.json({
            received: true,
            message: "Já processado.",
          })
        }

        const paymentIntentId =
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : null

        await db.booking.update({
          where: { id: booking.id },
          data: {
            paymentStatus: "PAID",
            stripePaymentIntentId: paymentIntentId,
            paidAt: new Date(),
          },
        })

        revalidatePath("/bookings")
        revalidatePath("/barbershops/[id]")
      }
      break
    }

    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session

      const bookingId = session.metadata?.bookingId

      let booking = null

      if (bookingId) {
        booking = await db.booking.findUnique({
          where: { id: bookingId },
        })
      } else if (session.id) {
        booking = await db.booking.findFirst({
          where: { stripeCheckoutSessionId: session.id },
        })
      }

      if (booking && booking.paymentStatus === "PENDING") {
        await db.booking.update({
          where: { id: booking.id },
          data: {
            paymentStatus: "CANCELED",
          },
        })

        revalidatePath("/bookings")
      }
      break
    }

    default:
      console.log(`Evento do Stripe não tratado: ${event.type}`)
  }

  return NextResponse.json({ received: true })
}
