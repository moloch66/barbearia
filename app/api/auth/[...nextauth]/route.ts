import NextAuth, { AuthOptions } from "next-auth"

import GoogleProvider from "next-auth/providers/google"

import { db } from "../../../_lib/prisma"

import { Adapter } from "next-auth/adapters"

import { PrismaAdapter as PrismaAuthAdapter } from "@next-auth/prisma-adapter"

export const authOptions: AuthOptions = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  adapter: PrismaAuthAdapter(db as any) as Adapter,

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
  ],

  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id
      }

      return session
    },
  },

  secret: process.env.NEXT_AUTH_SECRET,
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
