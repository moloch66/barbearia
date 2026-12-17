import Image from "next/image"
import { Card, CardContent } from "./card"
import Link from "next/link"
import SidebarButton from "../sidebar-button"

const Header = () => {
  return (
    <Card className="mx-auto w-full max-w-7xl rounded-none border-x-0 border-t-0 md:mt-6 md:rounded-xl md:border">
      <CardContent className="flex flex-row items-center justify-between gap-4 px-6 py-5 md:px-8 md:py-5">
        <Link href="/" className="flex items-center">
          <Image
            src="/logo.png"
            alt="Barbearia"
            width={200}
            height={60}
            className="h-auto w-[160px] object-contain md:w-[180px]"
            priority
          />
        </Link>

        <SidebarButton />
      </CardContent>
    </Card>
  )
}

export default Header
