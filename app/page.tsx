// ==========================
// COMPONENTES UI
// ==========================

import Header from "@/app/_components/ui/header"
import { Button } from "./_components/ui/button"

// ==========================
// COMPONENTES
// ==========================

import BarbershopItem from "./_components/barbershop-item"
import BookingItem from "./_components/booking-item"
import LoginButton from "./_components/login-button"
import Search from "./_components/search"

// ==========================
// BIBLIOTECAS
// ==========================

import Image from "next/image"
import { getServerSession } from "next-auth"

// ==========================
// AUTENTICAÇÃO
// ==========================

import { authOptions } from "@/app/api/auth/[...nextauth]/route"

// ==========================
// BANCO DE DADOS
// ==========================

import { db } from "./_lib/prisma"
import { ptBR } from "date-fns/locale/pt-BR"
import { format } from "date-fns/format"

// ==========================
// TIPAGEM
// ==========================

interface QuickSearchOption {
  icon: string
  title: string
}

// ==========================
// OPÇÕES DE BUSCA RÁPIDA
// ==========================

const quickSearchOptions: QuickSearchOption[] = [
  {
    icon: "/cabelo.svg",
    title: "Cabelo",
  },
  {
    icon: "/barba.svg",
    title: "Barba",
  },
  {
    icon: "/acabamento.svg",
    title: "Acabamento",
  },
  {
    icon: "/hidratacao.svg",
    title: "Hidratação",
  },
  {
    icon: "/sobrancelha.svg",
    title: "Sobrancelha",
  },
  {
    icon: "/massagem.svg",
    title: "Massagem",
  },
]

// ==========================
// PÁGINA INICIAL
// ==========================

export default async function Home() {
  // ==========================
  // SESSÃO DO USUÁRIO
  // ==========================

  const session = await getServerSession(authOptions)

  // ==========================
  // DATA E HORA ATUAL
  // ==========================

  const now = new Date()

  // ==========================
  // BUSCA BARBEARIAS
  // ==========================

  const barbershops = await db.barbershop.findMany()

  // ==========================
  // BUSCA BARBEARIAS POPULARES
  // ==========================

  const popularBarbershop = await db.barbershop.findMany({
    orderBy: {
      name: "desc",
    },
  })

  // ==========================
  // BUSCA OS 5 PRÓXIMOS
  // AGENDAMENTOS DO USUÁRIO
  // ==========================

  const bookings = session?.user
    ? await db.booking.findMany({
        where: {
          userId: session.user.id,
          date: {
            gte: now,
          },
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
        take: 5,
      })
    : []

  return (
    <div>
      {/* ========================== */}
      {/* CABEÇALHO */}
      {/* ========================== */}

      <Header />

      <main className="mx-auto grid w-full max-w-7xl min-w-0 grid-cols-1 gap-y-8 px-5 pt-8 pb-24 md:grid-cols-12 md:gap-x-6 md:gap-y-10 md:px-8 md:py-10 md:pb-12">
        {/* ========================== */}
        {/* SAUDAÇÃO */}
        {/* ========================== */}

        <section className="min-w-0 space-y-1 md:col-span-4 md:self-end">
          <h2 className="text-xl leading-tight font-bold md:text-3xl">
            Olá, {session?.user?.name || "Cliente"}
          </h2>

          <p className="text-sm leading-relaxed text-gray-400 capitalize">
            {format(new Date(), "EEEE, dd 'de' MMMM", {
              locale: ptBR,
            })}
          </p>
        </section>

        {/* ========================== */}
        {/* CAMPO DE BUSCA */}
        {/* ========================== */}

        <div className="md:col-span-8 md:self-end">
          <Search />
        </div>

        {/* ========================== */}
        {/* BUSCA RÁPIDA */}
        {/* ========================== */}

        <section className="flex min-w-0 gap-3 overflow-x-auto md:col-span-12 md:flex-wrap md:overflow-visible [&::-webkit-scrollbar]:hidden">
          {quickSearchOptions.map((option) => (
            <Button
              key={option.title}
              variant="secondary"
              className="shrink-0 gap-2 whitespace-nowrap"
            >
              <Image
                src={option.icon}
                alt={option.title}
                width={16}
                height={16}
              />

              {option.title}
            </Button>
          ))}
        </section>

        {/* ========================== */}
        {/* BANNER */}
        {/* ========================== */}

        <section className="min-w-0 md:col-span-12">
          <div className="relative -mx-5 h-[clamp(10rem,42vw,14rem)] w-[calc(100%+2.5rem)] overflow-hidden sm:mx-0 sm:w-full sm:rounded-xl">
            <Image
              src="/banner01.png"
              alt="Agende nos melhores com FSW Barber"
              fill
              priority
              sizes="100vw"
              className="scale-[1.08] object-cover"
            />
            {!session?.user && (
              <div className="absolute inset-0 z-10 flex items-center justify-center p-4">
                <LoginButton />
              </div>
            )}
          </div>
        </section>

        {/* ========================== */}
        {/* AGENDAMENTOS */}
        {/* ========================== */}

        {session?.user && bookings.length > 0 && (
          <section className="min-w-0 md:col-span-12">
            <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase md:text-sm">
              Agendamentos
            </h2>

            {/* ========================== */}
            {/* CARDS DOS AGENDAMENTOS */}
            {/* ========================== */}

            <div className="flex w-full [scrollbar-width:none] gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-2 md:overflow-visible xl:grid-cols-3 [&::-webkit-scrollbar]:hidden">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="w-[180px] min-w-[180px] shrink-0 md:w-full md:min-w-0"
                >
                  <BookingItem
                    booking={{
                      ...booking,
                      service: {
                        ...booking.service,
                        price: Number(booking.service.price),
                      },
                    }}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ========================== */}
        {/* RECOMENDADOS */}
        {/* ========================== */}

        <section className="min-w-0 md:col-span-12">
          <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase md:text-sm">
            Recomendados
          </h2>

          <div className="flex [scrollbar-width:none] gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible xl:grid-cols-4 [&::-webkit-scrollbar]:hidden">
            {barbershops.map((barbershop) => (
              <BarbershopItem key={barbershop.id} barbershop={barbershop} />
            ))}
          </div>
        </section>

        {/* ========================== */}
        {/* POPULARES */}
        {/* ========================== */}

        <section className="min-w-0 md:col-span-12">
          <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase md:text-sm">
            Populares
          </h2>

          <div className="flex [scrollbar-width:none] gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible xl:grid-cols-4 [&::-webkit-scrollbar]:hidden">
            {popularBarbershop.map((barbershop) => (
              <BarbershopItem key={barbershop.id} barbershop={barbershop} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
