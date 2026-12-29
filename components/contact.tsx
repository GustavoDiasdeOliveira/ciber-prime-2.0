'use client'

import { useState, type FormEvent } from 'react'
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  CheckCircle2,
  Send,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { Reveal } from './reveal'

const CONTACT_EMAIL = 'ciberprime01@gmail.com'
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`
const IS_STATIC_PAGES = Boolean(process.env.NEXT_PUBLIC_BASE_PATH)

const CONTACTS = [
  { icon: Mail, label: 'E-mail', value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  { icon: Phone, label: 'Telefone', value: '(13) 99189-5950', href: 'tel:+5513991895950' },
  { icon: MapPin, label: 'Localização', value: 'Praia Grande, SP · Remoto', href: undefined },
]

async function sendViaFormSubmit(payload: {
  nome: string
  email: string
  empresa: string
  servico: string
  mensagem: string
  website: string
}) {
  const response = await fetch(FORMSUBMIT_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      Nome: payload.nome,
      'E-mail': payload.email,
      Empresa: payload.empresa || 'Não informada',
      Serviço: payload.servico || 'Não especificado',
      Mensagem: payload.mensagem,
      _subject: `[Ciber Prime] Novo contato de ${payload.nome}${payload.servico ? ` — ${payload.servico}` : ''}`,
      _replyto: payload.email,
      _template: 'table',
      _captcha: 'false',
      _honey: payload.website,
    }),
  })

  const data = (await response.json().catch(() => ({}))) as {
    success?: boolean | string
    message?: string
  }

  const succeeded = response.ok && (data.success === true || data.success === 'true')
  if (!succeeded) {
    const rawMsg = data.message || ''
    if (rawMsg.toLowerCase().includes('activation')) {
      return {
        ok: false as const,
        error:
          'Primeiro envio detectado! Abra o e-mail ciberprime01@gmail.com e clique no botão de ativação do FormSubmit (só precisa fazer isso uma única vez).',
      }
    }
    return {
      ok: false as const,
      error:
        'Não foi possível enviar sua mensagem agora. Tente novamente ou chame no WhatsApp.',
    }
  }

  return { ok: true as const }
}

export function Contact() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'submitting') return

    const form = e.currentTarget
    const formData = new FormData(form)

    const payload = {
      nome: String(formData.get('nome') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      empresa: String(formData.get('empresa') ?? '').trim(),
      servico: String(formData.get('servico') ?? '').trim(),
      mensagem: String(formData.get('mensagem') ?? '').trim(),
      website: String(formData.get('website') ?? '').trim(),
    }

    // Honeypot anti-spam
    if (payload.website) {
      form.reset()
      setStatus('sent')
      return
    }

    setStatus('submitting')
    setErrorMessage(null)

    try {
      if (IS_STATIC_PAGES) {
        const result = await sendViaFormSubmit(payload)
        if (!result.ok) {
          setStatus('error')
          setErrorMessage(result.error)
          return
        }
        form.reset()
        setStatus('sent')
        return
      }

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (response.status === 404 || response.status === 405 || response.status === 503) {
        const fallback = await sendViaFormSubmit(payload)
        if (!fallback.ok) {
          setStatus('error')
          setErrorMessage(fallback.error)
          return
        }
        form.reset()
        setStatus('sent')
        return
      }

      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string }

      if (!response.ok || !data.ok) {
        setStatus('error')
        setErrorMessage(
          data.error ||
            'Não foi possível enviar sua mensagem agora. Tente novamente ou chame no WhatsApp.',
        )
        return
      }

      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
      setErrorMessage(
        'Erro de conexão ao enviar sua mensagem. Verifique sua internet ou chame no WhatsApp.',
      )
    }
  }

  return (
    <section id="contato" className="relative py-24 lg:py-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <span className="font-mono text-sm tracking-widest text-primary">// VAMOS CONVERSAR</span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
              Pronto para automatizar seu negócio?
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
              Conte seu desafio e a gente desenha a solução ideal em IA, automação e dados. Resposta
              rápida, sem enrolação.
            </p>

            <div className="mt-8 space-y-3">
              {CONTACTS.map((c) => {
                const Icon = c.icon
                const content = (
                  <div className="flex items-center gap-4 rounded-xl border border-border bg-card/60 p-4 card-transition hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary transition-all duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-muted-foreground">{c.label}</p>
                      <p className="text-sm font-medium truncate">{c.value}</p>
                    </div>
                  </div>
                )
                return c.href ? (
                  <a key={c.label} href={c.href} className="group block">
                    {content}
                  </a>
                ) : (
                  <div key={c.label} className="group">{content}</div>
                )
              })}
            </div>

            <a
              href="https://wa.me/5513991895950?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20Ciber%20Prime%20e%20quero%20automatizar%20meu%20neg%C3%B3cio."
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_24px_-2px_var(--color-primary)] active:scale-[0.98]"
            >
              <MessageCircle className="h-5 w-5" />
              Chamar no WhatsApp
            </a>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-3xl border border-border bg-card/60 p-6 backdrop-blur sm:p-8">
              {status === 'sent' ? (
                <div className="flex h-full min-h-80 flex-col items-center justify-center text-center">
                  <CheckCircle2 className="h-14 w-14 text-primary" />
                  <h3 className="mt-4 font-display text-xl font-bold">Mensagem enviada!</h3>
                  <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                    Obrigado pelo contato. Sua mensagem foi encaminhada para a equipe da Ciber
                    Prime e retornaremos em breve.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('idle')
                      setErrorMessage(null)
                    }}
                    className="mt-6 rounded-full border border-border bg-background/80 px-5 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                  >
                    Enviar outra mensagem
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  {/* Campo honeypot invisível contra spam */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Nome" id="nome">
                      <input
                        id="nome"
                        name="nome"
                        required
                        minLength={2}
                        maxLength={120}
                        disabled={status === 'submitting'}
                        placeholder="Seu nome"
                        className="input-base"
                      />
                    </Field>
                    <Field label="E-mail" id="email">
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        maxLength={160}
                        disabled={status === 'submitting'}
                        placeholder="voce@email.com"
                        className="input-base"
                      />
                    </Field>
                  </div>

                  <Field label="Empresa" id="empresa">
                    <input
                      id="empresa"
                      name="empresa"
                      maxLength={160}
                      disabled={status === 'submitting'}
                      placeholder="Nome da sua empresa"
                      className="input-base"
                    />
                  </Field>

                  <Field label="O que você precisa?" id="servico">
                    <select
                      id="servico"
                      name="servico"
                      className="input-base"
                      defaultValue=""
                      disabled={status === 'submitting'}
                    >
                      <option value="" disabled>
                        Selecione um serviço
                      </option>
                      <option>Automações com IA (n8n)</option>
                      <option>Agente de IA</option>
                      <option>Inteligência Artificial</option>
                      <option>Desenvolvimento Web</option>
                      <option>Web Design</option>
                      <option>Análise de Dados (Power BI)</option>
                    </select>
                  </Field>

                  <Field label="Mensagem" id="mensagem">
                    <textarea
                      id="mensagem"
                      name="mensagem"
                      required
                      minLength={5}
                      maxLength={5000}
                      rows={4}
                      disabled={status === 'submitting'}
                      placeholder="Conte um pouco sobre seu projeto…"
                      className="input-base resize-none"
                    />
                  </Field>

                  {status === 'error' && errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <p>{errorMessage}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_28px_-4px_var(--color-primary)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Enviando…
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Enviar mensagem
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>

      <style>{`
        .input-base {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid var(--border);
          background: var(--background);
          padding: 0.75rem 1rem;
          font-size: 0.875rem;
          color: var(--foreground);
          transition: border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.2s ease;
        }
        .input-base::placeholder { color: var(--muted-foreground); }
        .input-base:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px oklch(0.75 0.2 150 / 15%);
          transform: translateY(-1px);
        }
        .input-base:hover:not(:focus) {
          border-color: oklch(0.3 0.015 160 / 80%);
        }
        .input-base:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
      `}</style>
    </section>
  )
}

function Field({
  label,
  id,
  children,
}: {
  label: string
  id: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-mono text-xs tracking-wide text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  )
}
