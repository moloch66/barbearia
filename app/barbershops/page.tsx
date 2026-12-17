import { db } from "@/app/_lib/prisma"
import Header from "@/app/_components/ui/header"
import BarbershopItem from "@/app/_components/barbershop-item"
import Search from "@/app/_components/search"

interface BarbershopsPageProps {
  searchParams: Promise<{ search?: string }>
}

const BarbershopsPage = async ({ searchParams }: BarbershopsPageProps) => {
  const { search } = await searchParams

  const barbershops = await db.barbershop.findMany({
    where: search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              services: {
                some: {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
          ],
        }
      : undefined,
  })

  return (
    <div>
      <Header />

      <main className="mx-auto w-full max-w-7xl px-6 pb-24 md:px-8 md:py-10 md:pb-10">
        <div className="my-8 md:my-0 md:mb-8 md:max-w-2xl">
          <Search />
        </div>

        <section>
          <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase md:text-sm">
            {search ? `Resultados para "${search}"` : "Barbearias"}
          </h2>

          {barbershops.length === 0 && (
            <p className="text-sm text-gray-400">
              Nenhuma barbearia encontrada.
            </p>
          )}

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
            {barbershops.map((barbershop) => (
              <BarbershopItem key={barbershop.id} barbershop={barbershop} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default BarbershopsPage
