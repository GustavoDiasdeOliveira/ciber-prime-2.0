'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { X, Send, MessageCircle } from 'lucide-react'
import { assetPath } from '@/lib/assets'

type Msg = { from: 'bot' | 'user'; text: string }

const DEFAULT_CHAT_API_URL = 'https://ciber-prime-2-0.vercel.app/api/chat'
const WHATSAPP_NUMBER = '5513991895950'

function getChatEndpoint(): string {
  const custom = process.env.NEXT_PUBLIC_CHAT_API_URL?.trim()
  if (custom) return custom

  if (typeof window !== 'undefined') {
    const host = window.location.hostname
    if (host.endsWith('.vercel.app') || host === 'localhost' || host === '127.0.0.1') {
      return '/api/chat'
    }
  }

  return DEFAULT_CHAT_API_URL
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([
    { from: 'bot', text: 'Olá! 👋 Sou o Dias, agente de IA da Ciber Prime.' },
    { from: 'bot', text: 'Como posso te ajudar a automatizar seu negócio hoje?' },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [leadSent, setLeadSent] = useState(false)
  const sessionIdRef = useRef<string>('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    if (!sessionIdRef.current) {
      sessionIdRef.current =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `dias-${Date.now()}`
    }
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, typing, open])

  async function send() {
    const text = input.trim()
    if (!text || typing) return

    const nextHistory: Msg[] = [...messages, { from: 'user', text }]
    setMessages(nextHistory)
    setInput('')
    setTyping(true)

    try {
      const response = await fetch(getChatEndpoint(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          messages: nextHistory,
          sessionId: sessionIdRef.current,
          leadAlreadySent: leadSent,
        }),
      })

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        replies?: string[]
        leadCaptured?: boolean
      } | null

      const replies =
        response.ok && data?.ok && Array.isArray(data.replies) && data.replies.length > 0
          ? data.replies
          : [
              'Tive uma pequena instabilidade na conexão agora 😅',
              'Pode tentar de novo ou chamar nossa equipe direto no WhatsApp ali embaixo!',
            ]

      if (data?.leadCaptured) {
        setLeadSent(true)
      }

      // Envio humanizado (picotado) com indicador de "digitando…" entre cada bolha
      for (let i = 0; i < replies.length; i++) {
        const bubble = replies[i]
        const delay = Math.min(1200, Math.max(550, bubble.length * 14))
        await sleep(delay)
        if (!mountedRef.current) return
        setMessages((prev) => [...prev, { from: 'bot', text: bubble }])
      }
    } catch {
      if (!mountedRef.current) return
      setMessages((prev) => [
        ...prev,
        {
          from: 'bot',
          text: 'Não consegui me conectar agora 😅 Se quiser agilizar, clique em "Continuar no WhatsApp" aqui embaixo!',
        },
      ])
    } finally {
      if (mountedRef.current) {
        setTyping(false)
      }
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault()
      void send()
    }
  }

  const userMessages = messages.filter((m) => m.from === 'user')
  const whatsappSummary =
    userMessages.length > 0
      ? `Olá! Conversei com o Dias no site da Ciber Prime sobre: ${userMessages
          .slice(-2)
          .map((m) => m.text)
          .join(' | ')}`
      : 'Olá! Vim pelo chat do Dias no site da Ciber Prime e quero automatizar meu negócio.'

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappSummary)}`

  return (
    <>
      {/* Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Fechar chat' : 'Conversar com o Dias'}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-primary/50 bg-[#050a08] text-primary shadow-lg shadow-primary/30 transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-primary/40 active:scale-95"
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <Image
            src={assetPath('/dias-avatar.jpg')}
            alt="Dias — Ciber Prime"
            width={56}
            height={56}
            className="h-full w-full rounded-full object-cover p-1"
          />
        )}
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
            <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-primary" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-background bg-primary" />
          </span>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div className="animate-slide-up-fade fixed bottom-24 right-5 z-50 flex w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-background/60 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-[#050a08]">
                <Image
                  src={assetPath('/dias-avatar.jpg')}
                  alt="Dias — Ciber Prime"
                  width={40}
                  height={40}
                  className="h-full w-full rounded-full object-cover p-0.5"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">Dias</p>
                <p className="font-mono text-[11px] text-primary">
                  {typing ? 'digitando…' : 'online agora · Ciber Prime'}
                </p>
              </div>
            </div>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              title="Continuar no WhatsApp"
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <MessageCircle className="h-3 w-3" />
              WhatsApp
            </a>
          </div>

          <div ref={scrollRef} className="flex h-80 flex-col gap-2 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-sm leading-snug transition-all duration-200 ${
                    m.from === 'user'
                      ? 'rounded-br-sm bg-primary text-primary-foreground'
                      : 'rounded-bl-sm bg-secondary text-secondary-foreground'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-secondary px-4 py-3">
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" style={{ animationDelay: '0ms' }} />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" style={{ animationDelay: '200ms' }} />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" style={{ animationDelay: '400ms' }} />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 border-t border-border bg-background/60 px-3 py-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={typing}
              placeholder={typing ? 'Dias está digitando…' : 'Digite sua mensagem…'}
              aria-label="Mensagem"
              className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground transition-all duration-300 focus:border-primary focus:shadow-[0_0_0_3px_oklch(0.75_0.2_150_/_15%)] disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => void send()}
              disabled={typing || !input.trim()}
              aria-label="Enviar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-300 hover:scale-110 hover:shadow-[0_0_16px_-4px_var(--color-primary)] active:scale-95 disabled:pointer-events-none disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
