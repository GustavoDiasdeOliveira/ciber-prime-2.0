import {
  Workflow,
  Bot,
  BrainCircuit,
  Code2,
  Palette,
  BarChart3,
  ArrowUpRight,
} from 'lucide-react'
import { Reveal } from './reveal'

const SERVICES = [
  {
    icon: Workflow,
    tag: 'CARRO-CHEFE',
    title: 'Automações com IA · n8n',
    description:
      'Fluxos de trabalho ponta a ponta com n8n. Integramos seus sistemas — CRM, WhatsApp, agenda e APIs — usando LLMs como motor de inteligência.',
    features: ['RD Station CRM', 'Evolution API', 'Webhooks & APIs REST', 'Groq AI / OpenAI'],
    featured: true,
  },
  {
    icon: Bot,
    tag: 'AGENTES',
    title: 'Criação de Agentes de IA',
    description:
      'Agentes com persona humanizada — mensagens picotadas e indicador de "digitando…". Qualificam leads, agendam e atualizam o pipeline sozinhos.',
    features: ['Atendimento comercial', 'Agendamento nativo', 'Widget no site'],
  },
  {
    icon: BrainCircuit,
    tag: 'IA APLICADA',
    title: 'Inteligência Artificial',
    description:
      'IA como camada de inteligência em produtos e processos — não só chatbots. Geração de texto, decisão automatizada e respostas contextuais.',
    features: ['Tomada de decisão', 'Respostas contextuais', 'Geração de conteúdo'],
  },
  {
    icon: Code2,
    tag: 'DEV WEB',
    title: 'Desenvolvimento Web',
    description:
      'Sites institucionais, landing pages e aplicações web rápidas e responsivas, construídas com as melhores práticas de performance.',
    features: ['HTML · CSS · JavaScript', 'Interfaces responsivas', 'Alta performance'],
  },
  {
    icon: Palette,
    tag: 'DESIGN',
    title: 'Web Design',
    description:
      'Design de interface, identidade visual e UX/UI que convertem. Protótipos em Figma que transformam sua marca em experiência.',
    features: ['UI/UX', 'Identidade visual', 'Protótipos em Figma'],
  },
  {
    icon: BarChart3,
    tag: 'DADOS',
    title: 'Análise de Dados · Power BI',
    description:
      'Dashboards de análise que dão clareza ao seu negócio. Suporte à tomada de decisão orientada a dados, do bruto ao insight.',
    features: ['Dashboards de vendas', 'KPIs em tempo real', 'Decisão orientada a dados'],
  },
]

export function Services() {
  return (
    <section id="servicos" className="relative py-20 lg:py-28 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-sm tracking-widest text-primary">// O QUE FAZEMOS</span>
          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl lg:text-4xl">
            Seis frentes, um objetivo:{' '}
            <span className="text-primary">fazer sua empresa crescer</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground text-pretty">
            Da automação inteligente ao dado que vira decisão. Tudo conectado, tudo pensado para
            gerar resultado.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, i) => {
            const Icon = service.icon
            return (
              <Reveal
                key={service.title}
                delay={i * 70}
                className=""
              >
                <article
                  className="group relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl border p-6 card-transition hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5 border-border bg-card/60 hover:border-primary/40"
                >
                  <div
                    className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/20 transition-all duration-300 group-hover:scale-110 group-hover:shadow-[0_0_16px_-4px_var(--color-primary)]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[10px] tracking-widest text-primary transition-all duration-300 group-hover:bg-primary/20">
                      {service.tag}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold">{service.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>

                  <ul className="mt-auto flex flex-wrap gap-2 pt-2">
                    {service.features.map((f) => (
                      <li
                        key={f}
                        className="rounded-md border border-border bg-secondary/50 px-2.5 py-1 font-mono text-[11px] text-muted-foreground transition-colors duration-300 hover:border-primary/30 hover:text-foreground"
                      >
                        {f}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            )
          })}
        </div>

        <Reveal className="mt-12 text-center" delay={100}>
          <a
            href="#contato"
            className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-7 py-3.5 text-base font-semibold text-primary transition-all duration-300 hover:scale-[1.03] hover:bg-primary hover:text-primary-foreground hover:shadow-[0_0_24px_-4px_var(--color-primary)] active:scale-[0.98]"
          >
            Quero uma solução sob medida
            <ArrowUpRight className="h-5 w-5 transition-transform duration-300" />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
