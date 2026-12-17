import Image from "next/image"
import { Barbershop } from "../../generated/prisma/client"
import { Card, CardContent } from "./ui/card"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Star } from "lucide-react"
import Link from "next/link"

interface BarbershopItemProps {
  barbershop: Barbershop
}

const BarbershopItem = ({ barbershop }: BarbershopItemProps) => {
  return (
    <Card className="w-[159px] min-w-[159px] shrink-0 gap-0 overflow-hidden rounded-lg py-0 md:w-full md:min-w-0">
      <CardContent className="p-0">
        {/* Imagem encostada no topo e nas laterais */}
        <div className="relative h-[159px] w-full md:h-48">
          <Image
            fill
            sizes="(min-width: 1280px) 280px, (min-width: 768px) 30vw, 159px"
            src={barbershop.imageUrl}
            alt={barbershop.name}
            className="object-cover"
          />

          <Badge className="absolute top-2 left-2" variant="secondary">
            <Star size={12} className="fill primary text-primary" />
            <p className="space-x-1 text-xs font-semibold">5,0</p>
          </Badge>
        </div>

        {/* Informações abaixo da imagem */}
        <div className="flex flex-col gap-2 p-2 md:gap-3 md:p-4">
          <div>
            <h3 className="truncate text-sm font-semibold md:text-base">
              {barbershop.name}
            </h3>

            <p className="line-clamp-2 text-xs text-gray-400 md:text-sm">
              {barbershop.adress}
            </p>
          </div>

          <Button className="w-full md:h-10" variant="secondary">
            <Link href={`/barbershops/${barbershop.id}`}>Reservar</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default BarbershopItem
