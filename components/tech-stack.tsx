import { Reveal } from './reveal'

const TECHS = [
  'n8n',
  'Evolution API',
  'Groq AI',
  'OpenAI',
  'RD Station',
  'Google Agenda',
  'Calendly',
  'Supabase',
  'Power BI',
  'Webhooks',
  'APIs REST',
  'PostgreSQL',
  'HTML',
  'CSS',
  'JavaScript',
  'Figma',
  'GitHub',
]

export function TechStack() {
  const doubled = [...TECHS, ...TECHS]
  return (
    <section id="stack" className="py-24 lg:py-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-sm tracking-widest text-primary">// NOSSA STACK</span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            As ferramentas que dominamos
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
            Um arsenal de tecnologias integradas para construir soluções que realmente funcionam.
          </p>
        </Reveal>
      </div>

      <Reveal className="relative mt-14 overflow-hidden" delay={80}>
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent" />
        <div className="flex w-max animate-marquee gap-4">
          {doubled.map((tech, i) => (
            <span
              key={`${tech}-${i}`}
              className="flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card/60 px-5 py-2.5 font-mono text-sm text-muted-foreground transition-all duration-300 hover:border-primary/40 hover:text-foreground"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {tech}
            </span>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
