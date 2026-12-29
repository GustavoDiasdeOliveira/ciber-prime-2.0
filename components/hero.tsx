'use client'

import { ArrowUpRight, Sparkles } from 'lucide-react'
import { ParticleBackground } from './particle-background'
import { Typewriter } from './typewriter'
import { AgentPreview } from './agent-preview'

const STATS = [
  { value: '+40', label: 'Fluxos automatizados' },
  { value: '24/7', label: 'Agentes operando' },
  { value: '6', label: 'Frentes de atuação' },
  { value: '100%', label: 'Foco em resultado' },
]

export function Hero() {
  return (
    <section id="topo" className="relative overflow-hidden pt-18">
      <div className="absolute inset-0 grid-bg radial-fade" aria-hidden="true" />
      <ParticleBackground />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_auto] lg:gap-12 lg:py-20 lg:px-8">
        <div className="flex flex-col gap-8 min-w-0">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5">
            <span className="relative flex h-2 w-2">
              <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-primary" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="font-mono text-xs tracking-wide text-primary">
              AUTOMAÇÃO COM IA · N8N · AGENTES INTELIGENTES
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Nós automatizamos
            <span className="block text-primary text-glow mt-2 min-h-[75px] sm:min-h-[46px] lg:min-h-[60px]">
              <Typewriter
                words={[
                  'seu atendimento.',
                  'sua operação.',
                  'sua qualificação de leads.',
                  'seus dados.',
                ]}
              />
            </span>
          </h1>

          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            A <span className="font-semibold text-foreground">Ciber Prime</span> constrói automações
            ponta a ponta com <span className="text-primary">n8n</span>, agentes de IA humanizados e
            dashboards inteligentes que fazem sua empresa vender e operar no piloto automático.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="#contato"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_32px_-4px_var(--color-primary)] active:scale-[0.98]"
            >
              Começar meu projeto
              <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
            <a
              href="#servicos"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-secondary/40 px-7 py-3.5 text-base font-semibold text-foreground backdrop-blur transition-all duration-300 hover:scale-[1.02] hover:border-primary/50 hover:text-primary active:scale-[0.98]"
            >
              <Sparkles className="h-5 w-5" />
              Ver o que fazemos
            </a>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-t border-border pt-8 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <dt className="font-display text-xl font-bold text-primary sm:text-2xl">
                  {stat.value}
                </dt>
                <dd className="text-xs leading-snug text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="animate-float w-full max-w-sm lg:max-w-md lg:justify-self-end">
          <AgentPreview />
        </div>
      </div>
    </section>
  )
}
