import { ArrowUpRight, Sparkles } from "lucide-react"

export default function PortfolioFloat() {
  return (
    <a
      className="portfolio-float"
      href="https://www.jandervs.com.br/"
      target="_blank"
      rel="noreferrer"
      aria-label="Conheça meu portfólio, abre em uma nova aba"
    >
      <span className="portfolio-float__icon" aria-hidden="true">
        <Sparkles size={15} strokeWidth={1.8} />
      </span>
      <span>Conheça meu portfólio</span>
      <ArrowUpRight
        className="portfolio-float__arrow"
        size={15}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </a>
  )
}
