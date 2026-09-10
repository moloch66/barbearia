import Image from "next/image"
import { Card, CardContent } from "./card"
import Link from "next/link"
import SidebarButton from "../sidebar-button"

const Header = () => {
  return (
    <Card>
      <CardContent className="flex flex-row items-center justify-between p-5">
        <Link href="/" className="flex items-center">
          <Image
            src="/logo.png"
            alt="Barbearia"
            width={200}
            height={60}
            className="h-auto w-[160px] object-contain"
            priority
          />
        </Link>

        <SidebarButton />
      </CardContent>
    </Card>
  )
}

export default Header
