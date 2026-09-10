import Stripe from "stripe"

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn(
    "AVISO: STRIPE_SECRET_KEY não foi definida nas variáveis de ambiente.",
  )
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2024-06-20",
  appInfo: {
    name: "Barbearia SaaS",
    version: "0.1.0",
  },
})
