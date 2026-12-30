'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { CheckCheck } from 'lucide-react'
import { assetPath } from '@/lib/assets'

type Msg = { from: 'bot' | 'user'; text: string }

const SCRIPT: Msg[] = [
  { from: 'user', text: 'Oi! Vi o site de vocês, queria automatizar meu WhatsApp' },
  { from: 'bot', text: 'Olá! Que ótimo 🚀' },
  { from: 'bot', text: 'Eu sou o Dias, agente de IA da Ciber Prime.' },
  { from: 'bot', text: 'Posso qualificar seus leads e já agendar na sua agenda.' },
  { from: 'user', text: 'Sério? E consegue marcar reunião sozinho?' },
  { from: 'bot', text: 'Consigo sim!' },
  { from: 'bot', text: 'Verifico sua disponibilidade em tempo real e confirmo pelo Google Agenda.' },
  { from: 'user', text: 'Perfeito, quero isso pra minha empresa' },
  { from: 'bot', text: 'Fechou! Vou te passar pro time comercial agora mesmo ✅' },
]

export function AgentPreview() {
  const [visible, setVisible] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let i = 0
    let cancelled = false
    const timers: ReturnType<typeof setTimeout>[] = []

    function next() {
      if (cancelled) return
      if (i >= SCRIPT.length) {
        const reset = setTimeout(() => {
          if (cancelled) return
          setVisible([])
          i = 0
          next()
        }, 3500)
        timers.push(reset)
        return
      }
      const msg = SCRIPT[i]
      const delay = msg.from === 'bot' ? 900 : 700

      if (msg.from === 'bot') setTyping(true)
      const t = setTimeout(() => {
        if (cancelled) return
        setTyping(false)
        setVisible((prev) => [...prev, msg])
        i += 1
        const gap = setTimeout(next, msg.from === 'bot' ? 600 : 500)
        timers.push(gap)
      }, delay)
      timers.push(t)
    }

    next()
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [visible, typing])

  return (
    <div className="w-full rounded-3xl border border-border bg-card/70 p-2 shadow-2xl backdrop-blur-xl">
      <div className="rounded-[1.35rem] border border-border/60 bg-background/80">
        {/* header */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-[#050a08]">
            <Image
              src={assetPath('/dias-avatar.jpg')}
              alt="Dias — Ciber Prime"
              width={40}
              height={40}
              className="h-full w-full rounded-full object-cover p-0.5"
            />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background bg-primary" />
          </div>
          <div className="min-w-0 flex flex-col">
            <span className="text-sm font-semibold truncate">Dias</span>
            <span className="font-mono text-[11px] text-primary">
              {typing ? 'digitando…' : 'online · Ciber Prime'}
            </span>
          </div>
        </div>

        {/* messages */}
        <div
          ref={scrollRef}
          className="flex h-72 flex-col gap-2 overflow-hidden px-3 py-3 sm:h-80 sm:px-4 sm:py-4"
        >
          {visible.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-snug transition-all duration-300 ${
                  m.from === 'user'
                    ? 'rounded-br-sm bg-primary text-primary-foreground'
                    : 'rounded-bl-sm bg-secondary text-secondary-foreground'
                }`}
              >
                {m.text}
                {m.from === 'user' && (
                  <CheckCheck className="ml-1 inline h-3.5 w-3.5 opacity-70" />
                )}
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

        {/* input mock */}
        <div className="flex items-center gap-2 border-t border-border px-3 py-3 sm:px-4">
          <div className="flex-1 rounded-full bg-secondary px-4 py-2 text-xs text-muted-foreground truncate">
            Digite uma mensagem…
          </div>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-300 hover:scale-110 hover:shadow-[0_0_16px_-2px_var(--color-primary)]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
