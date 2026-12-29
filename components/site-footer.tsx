import Image from 'next/image'
import { Mail, Phone } from 'lucide-react'
import { assetPath } from '@/lib/assets'

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  )
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.9 1.2 1.9 1.2 3.2 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3z" />
    </svg>
  )
}

const LINKS = [
  { label: 'Serviços', href: '#servicos' },
  { label: 'Projetos', href: '#projetos' },
  { label: 'Como funciona', href: '#processo' },
  { label: 'Stack', href: '#stack' },
  { label: 'Fundador', href: '#fundador' },
  { label: 'Contato', href: '#contato' },
]

const SERVICES = [
  'Automações com IA (n8n)',
  'Agentes de IA',
  'Inteligência Artificial',
  'Desenvolvimento Web',
  'Web Design',
  'Análise de Dados (Power BI)',
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Image
              src={assetPath('/ciber-prime-logo.png')}
              alt="Ciber Prime"
              width={500}
              height={140}
              className="h-10 w-auto object-contain"
            />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Automações com IA, agentes inteligentes e dados que colocam sua empresa no piloto
              automático.
            </p>
            <div className="mt-5 flex gap-3">
              <SocialLink
                href="https://www.linkedin.com/in/gustavodias-de-oliveira-615073299"
                label="LinkedIn"
              >
                <LinkedinIcon className="h-4 w-4" />
              </SocialLink>
              <SocialLink href="https://gustavodiasdeoliveira.github.io/gd.project/" label="GitHub">
                <GithubIcon className="h-4 w-4" />
              </SocialLink>
              <SocialLink href="mailto:ciberprime01@gmail.com" label="E-mail">
                <Mail className="h-4 w-4" />
              </SocialLink>
              <SocialLink href="tel:+5513991895950" label="Telefone">
                <Phone className="h-4 w-4" />
              </SocialLink>
            </div>
          </div>

          <div>
            <h3 className="font-mono text-xs tracking-widest text-foreground">NAVEGAÇÃO</h3>
            <ul className="mt-4 space-y-2.5">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-sm text-muted-foreground transition-all duration-300 hover:text-primary hover:translate-x-1 inline-block"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs tracking-widest text-foreground">SERVIÇOS</h3>
            <ul className="mt-4 space-y-2.5">
              {SERVICES.map((s) => (
                <li key={s} className="text-sm text-muted-foreground">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs tracking-widest text-foreground">CONTATO</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li className="break-all">ciberprime01@gmail.com</li>
              <li>(13) 99189-5950</li>
              <li>Praia Grande, SP · Remoto</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-8 sm:flex-row">
          <p className="font-mono text-xs text-muted-foreground">
            © {new Date().getFullYear()} Ciber Prime. Todos os direitos reservados.
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            Feito com automação, IA e cafeína.
          </p>
        </div>
      </div>
    </footer>
  )
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string
  label: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background/60 text-muted-foreground transition-all duration-300 hover:scale-110 hover:border-primary/50 hover:text-primary hover:shadow-[0_0_12px_-4px_var(--color-primary)]"
    >
      {children}
    </a>
  )
}
