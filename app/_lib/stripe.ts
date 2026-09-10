import Stripe from "stripe"

const apiKey = process.env.STRIPE_SECRET_KEY || "dummy_key_for_build"

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn(
    "AVISO: STRIPE_SECRET_KEY não foi definida nas variáveis de ambiente.",
  )
}

export const stripe = new Stripe(apiKey, {
  apiVersion: "2026-08-26.dahlia",
  appInfo: {
    name: "Barbearia SaaS",
    version: "0.1.0",
  },
})
