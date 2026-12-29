'use client'

import { useEffect, useRef, useState } from 'react'
import { Bot, X, Send } from 'lucide-react'

type Msg = { from: 'bot' | 'user'; text: string }

const BOT_REPLIES = [
  ['Perfeito!', 'Automatizamos isso com n8n e um agente de IA no seu WhatsApp. 🤖'],
  ['Boa pergunta!', 'O agente qualifica o lead e já agenda direto na sua agenda.'],
  ['Com certeza.', 'Posso te conectar com o time comercial pra detalhar. Quer?'],
  ['Legal!', 'Trabalhamos com IA, automação, dev web, design e Power BI.'],
]

export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([
    { from: 'bot', text: 'Olá! 👋 Sou o agente da Ciber Prime.' },
    { from: 'bot', text: 'Como posso te ajudar a automatizar seu negócio hoje?' },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [replyIndex, setReplyIndex] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, typing, open])

  function send() {
    const text = input.trim()
    if (!text) return
    setMessages((prev) => [...prev, { from: 'user', text }])
    setInput('')
    setTyping(true)

    const reply = BOT_REPLIES[replyIndex % BOT_REPLIES.length]
    setReplyIndex((i) => i + 1)

    // picotada: manda em partes com "digitando..."
    setTimeout(() => {
      setMessages((prev) => [...prev, { from: 'bot', text: reply[0] }])
      setTimeout(() => {
        setMessages((prev) => [...prev, { from: 'bot', text: reply[1] }])
        setTyping(false)
      }, 900)
    }, 1000)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault()
      send()
    }
  }

  return (
    <>
      {/* Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Fechar chat' : 'Abrir chat com o agente'}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-primary/40 active:scale-95"
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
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
          <div className="flex items-center gap-3 border-b border-border bg-background/60 px-4 py-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Bot className="h-5 w-5" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">Agente Ciber Prime</p>
              <p className="font-mono text-[11px] text-primary">
                {typing ? 'digitando…' : 'online agora'}
              </p>
            </div>
          </div>

          <div ref={scrollRef} className="flex h-80 flex-col gap-2 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-snug transition-all duration-200 ${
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
              placeholder="Digite sua mensagem…"
              aria-label="Mensagem"
              className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground transition-all duration-300 focus:border-primary focus:shadow-[0_0_0_3px_oklch(0.75_0.2_150_/_15%)]"
            />
            <button
              type="button"
              onClick={send}
              aria-label="Enviar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-300 hover:scale-110 hover:shadow-[0_0_16px_-4px_var(--color-primary)] active:scale-95"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
