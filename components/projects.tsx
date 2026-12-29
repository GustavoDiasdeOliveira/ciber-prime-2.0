'use client'

import { useEffect, useRef, useState } from 'react'
import { Play, ArrowUpRight, Code, Sparkles, Database, ChevronLeft, ChevronRight, MessageCircle, LineChart, Bot } from 'lucide-react'
import { assetPath } from '@/lib/assets'
import { Reveal } from './reveal'

const PROJECTS = [
  {
    id: 1,
    title: 'Agente de IA Comercial (WhatsApp)',
    category: 'Agentes de IA',
    icon: Sparkles,
    description: 'Agente inteligente integrado ao WhatsApp e n8n que qualifica leads de forma humanizada e realiza agendamentos na agenda do Google de forma 100% autônoma.',

    // 👉 COLOQUE AQUI O LINK/CAMINHO DO VÍDEO DE DEMONSTRAÇÃO DESTE PROJETO
    videoSrc: '/projects/mock-video-1.mp4',

    // 👉 COLOQUE AQUI O CAMINHO DA IMAGEM DE CAPA (THUMBNAIL) DESTE PROJETO
    poster: '/placeholder.jpg',

    // 👉 COLOQUE AQUI O LINK DO PROJETO (site publicado, repositório, deploy, etc.)
    projectUrl: '#',

    tags: ['n8n', 'OpenAI', 'Evolution API', 'Google Agenda'],
  },
  {
    id: 2,
    title: 'Automação de Checkout & WhatsApp',
    category: 'Automações / n8n',
    icon: Code,
    description: 'Fluxo que conecta webhook de pagamento aprovado da plataforma à Evolution API para envio imediato de mensagens dinâmicas e onboarding do cliente.',

    // 👉 COLOQUE AQUI O LINK/CAMINHO DO VÍDEO DE DEMONSTRAÇÃO DESTE PROJETO
    videoSrc: '/projects/mock-video-2.mp4',

    // 👉 COLOQUE AQUI O CAMINHO DA IMAGEM DE CAPA (THUMBNAIL) DESTE PROJETO
    poster: '/placeholder.jpg',

    // 👉 COLOQUE AQUI O LINK DO PROJETO (site publicado, repositório, deploy, etc.)
    projectUrl: '#',

    tags: ['n8n', 'Webhooks', 'Stripe', 'WhatsApp API'],
  },
  {
    id: 3,
    title: 'Dashboard de Inteligência Comercial',
    category: 'Dados & Power BI',
    icon: Database,
    description: 'Painel interativo que extrai dados do banco Supabase em tempo real, consolida KPIs comerciais fundamentais e automatiza relatórios gerenciais.',

    // 👉 COLOQUE AQUI O LINK/CAMINHO DO VÍDEO DE DEMONSTRAÇÃO DESTE PROJETO
    videoSrc: '/projects/mock-video-3.mp4',

    // 👉 COLOQUE AQUI O CAMINHO DA IMAGEM DE CAPA (THUMBNAIL) DESTE PROJETO
    poster: '/placeholder.jpg',

    // 👉 COLOQUE AQUI O LINK DO PROJETO (site publicado, repositório, deploy, etc.)
    projectUrl: '#',

    tags: ['Power BI', 'Supabase', 'SQL', 'KPIs'],
  },
  {
    id: 4,
    title: 'Dashboard de Inteligência Comercial',
    category: 'Dados & Power BI',
    icon: Database,
    description: 'Painel interativo que extrai dados do banco Supabase em tempo real, consolida KPIs comerciais fundamentais e automatiza relatórios gerenciais.',

    // 👉 COLOQUE AQUI O LINK/CAMINHO DO VÍDEO DE DEMONSTRAÇÃO DESTE PROJETO
    videoSrc: '/projects/mock-video-3.mp4',

    // 👉 COLOQUE AQUI O CAMINHO DA IMAGEM DE CAPA (THUMBNAIL) DESTE PROJETO
    poster: '/placeholder.jpg',

    // 👉 COLOQUE AQUI O LINK DO PROJETO (site publicado, repositório, deploy, etc.)
    projectUrl: '#',

    tags: ['Power BI', 'Supabase', 'SQL', 'KPIs'],
  },

]

export function Projects() {
  const [playingId, setPlayingId] = useState<number | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const isProgrammaticScroll = useRef(false)

  // Descobre qual card está mais próximo do início visível do trilho
  const getClosestIndex = () => {
    const track = trackRef.current
    if (!track) return 0
    const cards = track.querySelectorAll<HTMLElement>('[data-card]')
    const trackLeft = track.getBoundingClientRect().left
    let closest = 0
    let minDist = Infinity
    cards.forEach((card, i) => {
      const dist = Math.abs(card.getBoundingClientRect().left - trackLeft)
      if (dist < minDist) {
        minDist = dist
        closest = i
      }
    })
    return closest
  }

  // Sincroniza o dot ativo quando o usuário arrasta manualmente.
  // Usa debounce (só recalcula quando o scroll PARA) pra não brigar
  // com os cliques nas setas/dots, que é o que causava o pulo de mais de 1 card.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let timeout: ReturnType<typeof setTimeout>
    const onScroll = () => {
      if (isProgrammaticScroll.current) return
      clearTimeout(timeout)
      timeout = setTimeout(() => setActiveIndex(getClosestIndex()), 120)
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      track.removeEventListener('scroll', onScroll)
      clearTimeout(timeout)
    }
  }, [])

  // Rola exatamente 1 card por vez até o índice pedido (com loop no início/fim)
  const scrollToIndex = (index: number) => {
    const track = trackRef.current
    if (!track) return
    const clamped = (index + PROJECTS.length) % PROJECTS.length
    const card = track.querySelectorAll<HTMLElement>('[data-card]')[clamped]
    if (card) {
      isProgrammaticScroll.current = true
      const trackRect = track.getBoundingClientRect()
      const cardRect = card.getBoundingClientRect()
      const delta = cardRect.left - trackRect.left
      track.scrollTo({ left: track.scrollLeft + delta, behavior: 'smooth' })
      // libera a sincronização por scroll de novo depois que a animação termina
      window.setTimeout(() => {
        isProgrammaticScroll.current = false
      }, 500)
    }
    setActiveIndex(clamped)
  }

  const goPrev = () => scrollToIndex(activeIndex - 1)
  const goNext = () => scrollToIndex(activeIndex + 1)

  return (
    <section id="projetos" className="relative border-t border-border bg-background py-20 lg:py-28 overflow-hidden">
      <div className="absolute inset-0 grid-bg radial-fade opacity-30" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-sm tracking-widest text-primary">// NOSSOS CASES</span>
          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl lg:text-4xl">
            Projetos que trazem <span className="text-primary">resultados reais</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground text-pretty">
            Veja em ação algumas das automações, agentes e dashboards desenvolvidos sob medida para nossos clientes.
          </p>
        </Reveal>

        {/* Wrapper relativo: setas grudadas nas laterais, fora dos cards */}
        <div className="relative mt-12">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Voltar"
            className="absolute -left-4 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-lg transition-colors hover:bg-primary hover:text-primary-foreground md:flex lg:-left-5"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Avançar"
            className="absolute -right-4 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-lg transition-colors hover:bg-primary hover:text-primary-foreground md:flex lg:-right-5"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/*
            Trilho do carrossel — "items-stretch" força todos os cards a terem a MESMA ALTURA.
            1 card no mobile (arrasta com o dedo), 2 no tablet, 3 no desktop.
          */}
          <div
            ref={trackRef}
            className="flex items-stretch gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 sm:gap-8 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {PROJECTS.map((project) => {
              const Icon = project.icon
              const isPlaying = playingId === project.id

              return (
                <div
                  key={project.id}
                  data-card
                  className="w-full shrink-0 snap-center sm:snap-start md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.3334rem)]"
                >
                  <Reveal className="h-full">
                    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card/60 card-transition hover:border-primary/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">

                      {/* Video/Thumbnail Section */}
                      <div className="relative aspect-video w-full overflow-hidden bg-black/40 border-b border-border">
                        {isPlaying ? (
                          <video
                            src={assetPath(project.videoSrc)}
                            poster={assetPath(project.poster)}
                            controls
                            autoPlay
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              console.log('Video error (expected mock placeholder)', e)
                            }}
                          />
                        ) : (
                          <div className="relative h-full w-full cursor-pointer" onClick={() => setPlayingId(project.id)}>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 z-10 transition-opacity duration-300 group-hover:opacity-75" />

                            <div className="absolute inset-0 flex items-center justify-center z-20">
                              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform duration-300 group-hover:scale-110 active:scale-95">
                                <Play className="h-6 w-6 fill-current ml-0.5" />
                              </span>
                            </div>

                            {/*
                              👉 IMAGEM DE CAPA (POSTER) do projeto — troque '/placeholder.jpg'
                              no campo "poster" lá em cima na lista PROJECTS pelo caminho real.
                            */}
                            <div
                              className="absolute inset-0 bg-card bg-cover bg-center flex flex-col items-center justify-center border-border border-b p-4 text-center"
                              style={{ backgroundImage: `url(${assetPath(project.poster)})` }}
                            >
                              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/20 mb-3">
                                <Icon className="h-6 w-6" />
                              </div>
                              <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                                Clique para assistir demonstração
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Body Content */}
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full border border-primary/20 bg-primary/5 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-primary">
                            {project.category}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-lg font-bold group-hover:text-primary transition-colors duration-300">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground flex-1">
                          {project.description}
                        </p>

                        <div className="mt-6 pt-4 border-t border-border/60">
                          <div className="flex flex-wrap gap-1.5">
                            {project.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-secondary/80 px-2 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors duration-300 hover:border-primary/20 hover:text-foreground"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          {/* 👉 Botão/link para acessar o projeto de verdade */}
                          <a
                            href={project.projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-primary transition-colors hover:text-primary/80"
                          >
                            Clique aqui para acessar o projeto
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </a>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                </div>
              )
            })}
          </div>

          {/* Bolinhas indicadoras (dots) */}
          <div className="mt-2 flex items-center justify-center gap-2">
            {PROJECTS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => scrollToIndex(i)}
                aria-label={`Ir para o projeto ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === activeIndex ? 'w-6 bg-primary' : 'w-2 bg-muted-foreground/40 hover:bg-primary/40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}