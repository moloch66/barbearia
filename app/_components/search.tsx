"use client"

import { SearchIcon } from "lucide-react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { useRouter } from "next/navigation"
import * as z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

const formSchema = z.object({
  search: z.string().trim().min(1, "Digite algo para buscar"),
})

const Search = () => {
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      search: "",
    },
  })

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    router.push(`/barbershops?search=${data.search}`)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <Input placeholder="Faça sua busca..." {...register("search")} />

        <Button type="submit">
          <SearchIcon />
        </Button>
      </div>

      {errors.search && (
        <p className="text-xs text-red-500">{errors.search.message}</p>
      )}
    </form>
  )
}

export default Search
