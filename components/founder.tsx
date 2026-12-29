import { Check, GraduationCap, Award } from 'lucide-react'
import Image from 'next/image'
import { assetPath } from '@/lib/assets'
import { Reveal } from './reveal'

const HIGHLIGHTS = [
  'Automações e agentes de IA com n8n em produção',
  'Integrações com Evolution API, RD Station, Google Agenda e Supabase',
  'Qualidade e Inteligência de Mercado (auditoria e análise de dados)',
  'Desenvolvimento web front-end responsivo',
]

const CERTS = [
  'Agentes de IA com n8n — Hashtag',
  'Front-end — Santander / Ada Tech',
  'Dev IA No Code — Lovable · n8n · Supabase',
  'Ciência da Computação — UNIP (2026)',
]

export function Founder() {
  return (
    <section id="fundador" className="relative border-y border-border bg-card/30 py-24 lg:py-32 overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
        <Reveal className="lg:col-span-2">
          <div className="relative rounded-3xl border border-border bg-background/60 p-8 card-transition hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
            <div className="flex items-center gap-4">
              <Image
                src={assetPath('/founder-photo.jpg')}
                alt="Gustavo Dias"
                width={64}
                height={64}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-primary/20"
              />
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold">Gustavo Dias</h3>
                <p className="font-mono text-xs text-primary">Fundador · Ciber Prime</p>
              </div>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              Profissional de TI especialista em automações com IA, suporte técnico e inteligência
              de mercado. Desenvolvo fluxos completos com n8n, agentes de IA humanizados e interfaces
              web responsivas.
            </p>

            <div className="mt-6 space-y-3 border-t border-border pt-6">
              <div className="flex items-center gap-2 text-sm">
                <GraduationCap className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-muted-foreground">Ciência da Computação · UNIP</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Award className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-muted-foreground">Praia Grande, SP · Disponível para remoto</span>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-3">
          <Reveal>
            <span className="font-mono text-sm tracking-widest text-primary">// QUEM CONSTRÓI</span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Experiência real, mão na massa em cada projeto
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
              Cada solução da Ciber Prime é construída por quem vive automação e IA no dia a dia — do
              diagnóstico à operação.
            </p>
          </Reveal>

          <Reveal className="mt-8 grid gap-3 sm:grid-cols-2" delay={80}>
            {HIGHLIGHTS.map((h) => (
              <div
                key={h}
                className="flex items-start gap-3 rounded-xl border border-border bg-background/60 p-4 card-transition hover:border-primary/30 hover:-translate-y-0.5"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Check className="h-3 w-3" />
                </span>
                <span className="text-sm text-muted-foreground">{h}</span>
              </div>
            ))}
          </Reveal>

          <Reveal className="mt-6" delay={140}>
            <p className="mb-3 font-mono text-xs tracking-widest text-muted-foreground">
              CERTIFICAÇÕES & FORMAÇÃO
            </p>
            <div className="flex flex-wrap gap-2">
              {CERTS.map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-border bg-secondary/50 px-3.5 py-1.5 text-xs text-muted-foreground transition-all duration-300 hover:border-primary/30 hover:text-foreground"
                >
                  {c}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
