// =======================================================
// BANCO DE DADOS
// =======================================================
import { db } from "../../_lib/prisma"

// =======================================================
// COMPONENTES NEXT
// =======================================================
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

// =======================================================
// COMPONENTES DA APLICAÇÃO
// =======================================================
import { Button } from "../../_components/ui/button"
import SidebarButton from "../../_components/sidebar-button"
import ServiceItem from "@/app/_components/service-item"
import PhoneItem from "@/app/_components/phone-item"

// =======================================================
// ÍCONES
// =======================================================
import { ChevronLeft, MapPin, StarIcon } from "lucide-react"

// =======================================================
// TIPAGEM
// =======================================================
interface BarbershopPageProps {
  params: Promise<{
    id: string
  }>
}

// =======================================================
// PÁGINA DA BARBEARIA
// =======================================================
const BarbershopPage = async ({ params }: BarbershopPageProps) => {
  // =====================================================
  // RECUPERA O ID DA URL
  // =====================================================
  const { id } = await params

  // =====================================================
  // BUSCA A BARBEARIA NO BANCO
  // =====================================================
  const barbershop = await db.barbershop.findUnique({
    where: {
      id,
    },
    include: {
      services: true,
    },
  })

  // =====================================================
  // CASO NÃO ENCONTRE A BARBEARIA
  // =====================================================
  if (!barbershop) {
    return notFound()
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-0 pb-24 md:pb-10">
      {/* ================================================= */}
      {/* BANNER DA BARBEARIA */}
      {/* ================================================= */}

      <section className="relative h-[250px] w-full overflow-hidden md:mt-8 md:h-[360px] md:rounded-2xl">
        <Image
          src={barbershop.imageUrl}
          alt={barbershop.name}
          fill
          priority
          className="object-cover"
        />

        {/* Botão voltar */}

        <Link href="/">
          <Button
            size="icon"
            variant="secondary"
            className="absolute top-4 left-4 rounded-full"
          >
            <ChevronLeft size={18} />
          </Button>
        </Link>

        {/* Menu */}

        <div className="absolute top-4 right-4">
          <SidebarButton />
        </div>
      </section>

      {/* ================================================= */}
      {/* INFORMAÇÕES DA BARBEARIA */}
      {/* ================================================= */}

      <section className="space-y-4 border-b p-6 md:p-8">
        <h1 className="text-2xl font-bold">{barbershop.name}</h1>

        {/* Endereço */}

        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-primary" />

          <p className="text-sm text-gray-400">{barbershop.adress}</p>
        </div>

        {/* Avaliação */}

        <div className="flex items-center gap-2">
          <StarIcon size={16} className="fill-primary text-primary" />

          <p className="text-sm">5,0 (520 avaliações)</p>
        </div>
      </section>

      {/* ================================================= */}
      {/* SOBRE A BARBEARIA */}
      {/* ================================================= */}

      <section className="space-y-4 border-b p-6 md:p-8">
        <h2 className="text-xs font-bold text-gray-400 uppercase">Sobre nós</h2>

        <p className="text-justify text-sm leading-6 text-gray-300">
          {barbershop.description}
        </p>
      </section>

      {/* ================================================= */}
      {/* SERVIÇOS */}
      {/* ================================================= */}

      <section className="space-y-4 border-b p-6 md:p-8">
        <h2 className="text-xs font-bold text-gray-400 uppercase">Serviços</h2>

        <div className="grid gap-4 md:grid-cols-2 md:gap-5">
          {barbershop.services.map((service) => (
            <ServiceItem
              key={service.id}
              barbershop={barbershop}
              service={{
                ...service,
                price: Number(service.price),
              }}
            />
          ))}
        </div>
      </section>

      {/* ================================================= */}
      {/* CONTATO */}
      {/* ================================================= */}

      <section className="space-y-4 p-6 md:p-8">
        <h2 className="text-xs font-bold text-gray-400 uppercase">Contato</h2>

        {barbershop.phones.map((phone, index) => (
          <PhoneItem key={`${phone}-${index}`} phone={phone} />
        ))}
      </section>
    </main>
  )
}

export default BarbershopPage
