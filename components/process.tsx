import { Search, PencilRuler, Cpu, Rocket } from 'lucide-react'
import { Reveal } from './reveal'

const STEPS = [
  {
    icon: Search,
    step: '01',
    title: 'Diagnóstico',
    description:
      'Entendemos sua operação, mapeamos gargalos e identificamos onde a IA gera o maior impacto no seu negócio.',
  },
  {
    icon: PencilRuler,
    step: '02',
    title: 'Arquitetura',
    description:
      'Desenhamos o fluxo ideal: integrações, agentes, gatilhos e a lógica de inteligência por trás de cada etapa.',
  },
  {
    icon: Cpu,
    step: '03',
    title: 'Construção',
    description:
      'Desenvolvemos e conectamos tudo com n8n, LLMs e suas ferramentas. Testado, humanizado e pronto para escalar.',
  },
  {
    icon: Rocket,
    step: '04',
    title: 'Operação',
    description:
      'Colocamos no ar, monitoramos e otimizamos. Sua máquina de automação rodando 24/7, sem parar.',
  },
]

export function Process() {
  return (
    <section id="processo" className="relative border-y border-border bg-card/30 py-24 lg:py-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-sm tracking-widest text-primary">// COMO FUNCIONA</span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Do problema ao piloto automático
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
            Um processo claro e sem enrolação, do primeiro papo até a solução operando sozinha.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => {
            const Icon = s.icon
            return (
              <Reveal key={s.step} delay={i * 90}>
                <div className="group relative flex h-full flex-col gap-4 rounded-2xl border border-border bg-background/60 p-6 card-transition hover:border-primary/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary transition-all duration-300 group-hover:scale-110 group-hover:shadow-[0_0_16px_-4px_var(--color-primary)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-4xl font-bold text-border transition-colors duration-500 group-hover:text-primary/30">
                      {s.step}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
