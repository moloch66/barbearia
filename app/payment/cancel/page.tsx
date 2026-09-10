import Header from "@/app/_components/ui/header"
import { Button } from "@/app/_components/ui/button"
import { XCircleIcon } from "lucide-react"
import Link from "next/link"

const CancelPage = () => {
  return (
    <div>
      <Header />

      <main className="mx-auto flex max-w-md flex-col items-center justify-center space-y-6 p-5 pt-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
          <XCircleIcon className="h-10 w-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold">Pagamento Cancelado</h1>
          <p className="text-sm text-gray-400">
            Você cancelou a etapa de pagamento do agendamento. Nenhuma cobrança
            foi realizada e o horário continua disponível.
          </p>
        </div>

        <div className="w-full space-y-2 pt-4">
          <Link href="/" className="block w-full">
            <Button className="w-full">Voltar para o início</Button>
          </Link>
        </div>
      </main>
    </div>
  )
}

export default CancelPage
