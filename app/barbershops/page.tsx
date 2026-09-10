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

      <div className="my-6 px-5">
        <Search />
      </div>

      <div className="px-5">
        <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase">
          {search ? `Resultados para "${search}"` : "Barbearias"}
        </h2>

        {barbershops.length === 0 && (
          <p className="text-sm text-gray-400">Nenhuma barbearia encontrada.</p>
        )}

        <div className="grid grid-cols-2 gap-3">
          {barbershops.map((barbershop) => (
            <BarbershopItem key={barbershop.id} barbershop={barbershop} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default BarbershopsPage
