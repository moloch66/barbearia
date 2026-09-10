// ==========================
// COMPONENTES UI
// ==========================

import Header from "@/app/_components/ui/header"
import { Button } from "./_components/ui/button"
import Footer from "./_components/ui/footer"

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

      <main className="space-y-6 p-5 pb-24">
        {/* ========================== */}
        {/* SAUDAÇÃO */}
        {/* ========================== */}

        <section>
          <h2 className="text-xl font-bold">
            Olá, {session?.user?.name || "Cliente"}
          </h2>

          <p className="text-sm text-gray-400 capitalize">
            {format(new Date(), "EEEE, dd 'de' MMMM", {
              locale: ptBR,
            })}
          </p>
        </section>

        {/* ========================== */}
        {/* CAMPO DE BUSCA */}
        {/* ========================== */}

        <div>
          <Search />
        </div>

        {/* ========================== */}
        {/* BUSCA RÁPIDA */}
        {/* ========================== */}

        <section className="flex gap-3 overflow-x-auto [&::-webkit-scrollbar]:hidden">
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

        <section>
          <div className="relative h-[150px] w-full overflow-hidden rounded-xl">
            <Image
              src="/banner01.png"
              alt="Agende nos melhores com FSW Barber"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </section>

        {/* ========================== */}
        {/* BOTÃO DE LOGIN */}
        {/* (SÓ APARECE SE NÃO ESTIVER LOGADO) */}
        {/* ========================== */}

        {!session?.user && (
          <section>
            <LoginButton />
          </section>
        )}

        {/* ========================== */}
        {/* AGENDAMENTOS */}
        {/* ========================== */}

        {session?.user && bookings.length > 0 && (
          <section className="min-w-0">
            <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase">
              Agendamentos
            </h2>

            {/* ========================== */}
            {/* CARDS DOS AGENDAMENTOS */}
            {/* ========================== */}

            <div className="flex w-full [scrollbar-width:none] gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="w-[180px] min-w-[180px] shrink-0"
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

        <section>
          <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase">
            Recomendados
          </h2>

          <div className="flex [scrollbar-width:none] gap-3 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
            {barbershops.map((barbershop) => (
              <BarbershopItem key={barbershop.id} barbershop={barbershop} />
            ))}
          </div>
        </section>

        {/* ========================== */}
        {/* POPULARES */}
        {/* ========================== */}

        <section>
          <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase">
            Populares
          </h2>

          <div className="flex [scrollbar-width:none] gap-3 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
            {popularBarbershop.map((barbershop) => (
              <BarbershopItem key={barbershop.id} barbershop={barbershop} />
            ))}
          </div>
        </section>
      </main>

      {/* ========================== */}
      {/* RODAPÉ */}
      {/* ========================== */}

      <Footer />
    </div>
  )
}
