"use server"

import { db } from "../_lib/prisma"
import { endOfDay, startOfDay } from "date-fns"

interface GetBookingsProps {
  serviceId: string
  date: Date
}

export const getBookings = async ({ serviceId, date }: GetBookingsProps) => {
  return db.booking.findMany({
    where: {
      serviceId,
      date: {
        lte: endOfDay(date),
        gte: startOfDay(date),
      },
      paymentStatus: {
        in: ["PAID", "PENDING"],
      },
    },
  })
}
