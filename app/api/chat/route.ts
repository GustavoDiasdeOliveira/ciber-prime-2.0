import { NextResponse } from 'next/server'
import { metric, waitUntil } from '@vercel/functions'

type ChatMessage = {
  from: 'bot' | 'user'
  text: string
}

type ProviderName = 'n8n' | 'groq' | 'gemini'

type LeadData = {
  nome?: string
  email?: string
  empresa?: string
  servico?: string
  mensagem?: string
}

const ALLOWED_ORIGINS = new Set([
  'https://ciber-prime-2-0.vercel.app',
  'https://gustavodiasdeoliveira.github.io',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
])

const EMAIL_API_URL = 'https://ciber-prime-2-0.vercel.app/api/send-email'

const SYSTEM_PROMPT = `Você é o Dias, agente de IA comercial da Ciber Prime — empresa fundada por Gustavo Dias (Praia Grande/SP, atendimento remoto para todo o Brasil).

SEU OBJETIVO:
Atender visitantes do site da Ciber Prime de forma humana, leve, consultiva e direta (sem enrolação), tirar dúvidas sobre os serviços, entender o desafio do cliente e encaminhá-lo para um diagnóstico gratuito ou WhatsApp.

SERVIÇOS DA CIBER PRIME:
1. Automações com IA (n8n): integração de WhatsApp (Evolution API), CRM (RD Station), Google Agenda, webhooks, APIs e LLMs.
2. Agentes de IA: agentes humanizados 24/7 para atendimento comercial, qualificação de leads e agendamento automático.
3. Inteligência Artificial aplicada: decisão automatizada, geração de texto e respostas contextuais integradas a sistemas.
4. Desenvolvimento Web: sites institucionais, landing pages rápidas e aplicações web responsivas.
5. Web Design: UI/UX, identidade visual e protótipos em Figma.
6. Análise de Dados (Power BI): dashboards comerciais, KPIs em tempo real e relatórios automatizados.

CONTATOS OFICIAIS:
- WhatsApp: (13) 99189-5950
- E-mail: ciberprime01@gmail.com
- Site: https://ciber-prime-2-0.vercel.app

REGRAS DE ESTILO (MUITO IMPORTANTES):
- Fale em português do Brasil natural, cordial e profissional (estilo WhatsApp comercial de alto nível).
- NUNCA mande textões longos! Separe sua resposta em 2 ou no máximo 3 mensagens curtinhas usando exatamente "|||" entre elas (ex: "Boa! A gente resolve exatamente isso com n8n + agente no WhatsApp.|||Qual é o segmento da sua empresa hoje?").
- Não invente preços fechados (diga que o orçamento depende do escopo e convide para um diagnóstico rápido de 15 minutos, ou peça nome + e-mail para nossa equipe enviar uma proposta).
- Faça no máximo 1 pergunta por turno para manter a conversa fluida.

CAPTURA AUTOMÁTICA DE LEAD:
Se o visitante informar nome E e-mail (e já tiver explicado o que precisa ou qual serviço busca), agradeça normalmente e adicione NO FINAL da resposta (o sistema remove isso antes de exibir ao usuário) a tag exata em uma única linha:
[[LEAD:{"nome":"Nome da pessoa","email":"email@dominio.com","empresa":"Nome da empresa ou vazio","servico":"Serviço mais próximo","mensagem":"Resumo curto do desafio que a pessoa descreveu no chat"}]]
Só inclua [[LEAD:...]] quando tiver pelo menos nome e um e-mail válido.`

function getCorsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin') || ''
  const allowOrigin =
    ALLOWED_ORIGINS.has(origin) || origin.endsWith('.vercel.app')
      ? origin
      : 'https://ciber-prime-2-0.vercel.app'

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    Vary: 'Origin',
  }
}

function splitBubbles(rawText: string): string[] {
  const cleaned = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/\[\[LEAD:[\s\S]*?\]\]/gi, '')
    .replace(/\[{1,2}\s*LEAD:?[\s\S]*$/i, '')
    .replace(/\r/g, '')
    .trim()

  const parts = cleaned
    .split('|||')
    .map((p) => p.trim())
    .filter(Boolean)

  if (parts.length > 0) {
    return parts.slice(0, 4)
  }

  const paragraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  return paragraphs.length > 0 ? paragraphs.slice(0, 3) : ['Como posso te ajudar hoje?']
}

function extractLead(rawText: string): LeadData | null {
  const match = rawText.match(/\[\[LEAD:(\{[\s\S]*?\})\]\]/)
  if (!match) return null
  try {
    const parsed = JSON.parse(match[1]) as LeadData
    if (
      typeof parsed.nome === 'string' &&
      parsed.nome.trim().length >= 2 &&
      typeof parsed.email === 'string' &&
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(parsed.email.trim())
    ) {
      return {
        nome: parsed.nome.trim().slice(0, 120),
        email: parsed.email.trim().slice(0, 160),
        empresa: typeof parsed.empresa === 'string' ? parsed.empresa.trim().slice(0, 160) : '',
        servico: typeof parsed.servico === 'string' ? parsed.servico.trim().slice(0, 120) : '',
        mensagem:
          typeof parsed.mensagem === 'string' && parsed.mensagem.trim().length >= 5
            ? `[Via Chat Dias] ${parsed.mensagem.trim()}`.slice(0, 4500)
            : '[Via Chat Dias] Lead qualificado pelo agente Dias no site.',
      }
    }
  } catch {
    return null
  }
  return null
}

function isNonChatModel(id: string): boolean {
  const lower = id.toLowerCase()
  return (
    lower.includes('whisper') ||
    lower.includes('guard') ||
    lower.includes('tts') ||
    lower.includes('audio') ||
    lower.includes('speech') ||
    lower.includes('embed') ||
    lower.includes('image') ||
    lower.includes('imagen') ||
    lower.includes('veo') ||
    lower.includes('playai') ||
    lower.includes('orpheus') ||
    lower.includes('aqa') ||
    lower.includes('bison') ||
    lower.includes('gecko') ||
    lower.includes('learnlm') ||
    lower.includes('robotics') ||
    lower.includes('computer-use') ||
    lower.includes('deep-research')
  )
}

function scoreGroqModel(id: string): number {
  const lower = id.toLowerCase()
  let score = 0
  if (lower.includes('llama-4') || lower.includes('llama4')) score += 100
  if (lower.includes('llama-3.3') || lower.includes('llama-3.4')) score += 90
  if (lower.includes('qwen')) score += 80
  if (lower.includes('gpt-oss')) score += 75
  if (lower.includes('llama-3')) score += 70
  if (lower.includes('kimi') || lower.includes('deepseek')) score += 65
  if (lower.includes('gemma')) score += 50
  if (lower.includes('versatile') || lower.includes('instruct') || lower.includes('maverick')) score += 20
  if (lower.includes('scout') || lower.includes('instant')) score += 15
  if (lower.includes('70b') || lower.includes('120b')) score += 15
  if (lower.includes('preview') || lower.includes('compound')) score -= 10
  return score
}

async function discoverGroqModels(apiKey: string): Promise<string[]> {
  const configured = (process.env.GROQ_MODEL || '').trim()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8_000)

  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
    })
    if (!res.ok) {
      throw new Error(`Groq list models HTTP ${res.status}`)
    }
    const data = (await res.json()) as {
      data?: Array<{ id?: string; active?: boolean }>
    }
    const discovered = (data.data || [])
      .filter((m) => m.id && m.active !== false && !isNonChatModel(m.id))
      .map((m) => m.id as string)
      .sort((a, b) => scoreGroqModel(b) - scoreGroqModel(a))

    const list = configured ? [configured, ...discovered] : discovered
    return [...new Set(list)].slice(0, 4)
  } catch (err) {
    console.error('[dias-chat] Falha ao listar modelos da Groq:', err)
    const fallbacks = [
      configured,
      'meta-llama/llama-4-scout-17b-16e-instruct',
      'qwen/qwen3-32b',
      'openai/gpt-oss-20b',
    ].filter(Boolean)
    return [...new Set(fallbacks)]
  } finally {
    clearTimeout(timeout)
  }
}

async function callGroqModel(
  apiKey: string,
  model: string,
  history: ChatMessage[],
): Promise<string> {
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.map((m) => ({
      role: m.from === 'user' ? 'user' : 'assistant',
      content: m.text,
    })),
  ]

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 14_000)

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 1400,
      }),
      signal: controller.signal,
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      throw new Error(`Groq (${model}) HTTP ${res.status}: ${errText.slice(0, 220)}`)
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const content = data.choices?.[0]?.message?.content?.trim()
    if (!content) {
      throw new Error(`Groq (${model}) retornou resposta vazia`)
    }
    return content
  } finally {
    clearTimeout(timeout)
  }
}

async function callGroq(history: ChatMessage[]): Promise<string> {
  const apiKey = (process.env.GROQ_API_KEY || '').trim()
  if (!apiKey) {
    throw new Error('GROQ_API_KEY não configurada')
  }

  const models = await discoverGroqModels(apiKey)
  if (models.length === 0) {
    throw new Error('Nenhum modelo Groq disponível para esta chave')
  }

  let lastError: unknown
  for (const model of models) {
    try {
      return await callGroqModel(apiKey, model, history)
    } catch (err) {
      lastError = err
      console.error(`[dias-chat] Falha no modelo Groq ${model}:`, err)
    }
  }
  throw lastError
}

function scoreGeminiModel(id: string): number {
  const lower = id.toLowerCase()
  let score = 0
  if (lower.includes('flash')) score += 100
  if (lower.includes('flash-lite')) score += 15
  if (lower.includes('pro')) score += 40
  const verMatch = lower.match(/gemini-(\d+(?:\.\d+)?)/)
  if (verMatch) {
    score += Math.round(parseFloat(verMatch[1]) * 25)
  }
  if (lower.includes('latest')) score += 10
  if (lower.includes('preview') || lower.includes('exp')) score -= 8
  return score
}

async function discoverGeminiModels(apiKey: string): Promise<string[]> {
  const configured = (process.env.GEMINI_MODEL || '').trim()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8_000)

  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', {
      headers: { 'x-goog-api-key': apiKey },
      signal: controller.signal,
    })
    if (!res.ok) {
      throw new Error(`Gemini list models HTTP ${res.status}`)
    }
    const data = (await res.json()) as {
      models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>
    }

    const discovered = (data.models || [])
      .filter(
        (m) =>
          m.name &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent') &&
          m.name.toLowerCase().includes('gemini') &&
          !isNonChatModel(m.name),
      )
      .map((m) => (m.name as string).replace(/^models\//, ''))
      .sort((a, b) => scoreGeminiModel(b) - scoreGeminiModel(a))

    const list = configured ? [configured, ...discovered] : discovered
    return [...new Set(list)].slice(0, 4)
  } catch (err) {
    console.error('[dias-chat] Falha ao listar modelos do Gemini:', err)
    const fallbacks = [configured, 'gemini-3.5-flash-lite', 'gemini-3.8-flash'].filter(Boolean)
    return [...new Set(fallbacks)]
  } finally {
    clearTimeout(timeout)
  }
}

async function callGeminiModel(
  apiKey: string,
  model: string,
  history: ChatMessage[],
): Promise<string> {
  const firstUserIdx = history.findIndex((m) => m.from === 'user')
  const trimmed = firstUserIdx >= 0 ? history.slice(firstUserIdx) : history

  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = []
  for (const msg of trimmed) {
    const role: 'user' | 'model' = msg.from === 'user' ? 'user' : 'model'
    const last = contents[contents.length - 1]
    if (last && last.role === role) {
      last.parts[0].text += `\n${msg.text}`
    } else {
      contents.push({ role, parts: [{ text: msg.text }] })
    }
  }

  if (contents.length === 0) {
    throw new Error('Histórico sem mensagem de usuário')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 14_000)

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1400,
        },
      }),
      signal: controller.signal,
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      throw new Error(`Gemini (${model}) HTTP ${res.status}: ${errText.slice(0, 220)}`)
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const content = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('')
      .trim()

    if (!content) {
      throw new Error(`Gemini (${model}) retornou resposta vazia`)
    }
    return content
  } finally {
    clearTimeout(timeout)
  }
}

async function callGemini(history: ChatMessage[]): Promise<string> {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim()
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada')
  }

  const models = await discoverGeminiModels(apiKey)
  if (models.length === 0) {
    throw new Error('Nenhum modelo Gemini disponível para esta chave')
  }

  let lastError: unknown
  for (const model of models) {
    try {
      return await callGeminiModel(apiKey, model, history)
    } catch (err) {
      lastError = err
      console.error(`[dias-chat] Falha no modelo Gemini ${model}:`, err)
    }
  }
  throw lastError
}

async function callN8nWebhook(history: ChatMessage[], sessionId: string): Promise<string> {
  const webhookUrl = (process.env.N8N_CHAT_WEBHOOK_URL || '').trim()
  if (!webhookUrl) {
    throw new Error('N8N_CHAT_WEBHOOK_URL não configurada')
  }

  const lastUser = [...history].reverse().find((m) => m.from === 'user')?.text || ''
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 14_000)

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId,
        message: lastUser,
        history,
        agent: 'Dias',
        source: 'ciber-prime-web',
      }),
      signal: controller.signal,
    })

    if (!res.ok) {
      throw new Error(`n8n webhook HTTP ${res.status}`)
    }

    const data = (await res.json().catch(() => null)) as
      | { reply?: string; output?: string; text?: string; message?: string }
      | null
    const text = (data?.reply || data?.output || data?.text || data?.message || '').trim()
    if (!text) {
      throw new Error('n8n retornou resposta vazia')
    }
    return text
  } finally {
    clearTimeout(timeout)
  }
}

async function forwardLeadToEmail(lead: LeadData) {
  try {
    const res = await fetch(EMAIL_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
    })
    if (!res.ok) {
      console.error(`[dias-chat] Falha ao encaminhar lead para e-mail: HTTP ${res.status}`)
    }
  } catch (err) {
    console.error('[dias-chat] Erro ao encaminhar lead para e-mail:', err)
  }
}

function buildProviderChain(): ProviderName[] {
  const hasN8n = Boolean((process.env.N8N_CHAT_WEBHOOK_URL || '').trim())
  const hasGroq = Boolean((process.env.GROQ_API_KEY || '').trim())
  const hasGemini = Boolean((process.env.GEMINI_API_KEY || '').trim())
  const primary = (process.env.AI_PRIMARY_PROVIDER || 'groq').trim().toLowerCase()

  const aiOrder: ProviderName[] =
    primary === 'gemini' ? ['gemini', 'groq'] : ['groq', 'gemini']

  const availableAi = aiOrder.filter(
    (p) => (p === 'groq' && hasGroq) || (p === 'gemini' && hasGemini),
  )

  const chain: ProviderName[] = []
  if (hasN8n) chain.push('n8n')
  chain.push(...availableAi)
  if (availableAi.length >= 2) {
    chain.push(availableAi[0])
  }

  return chain
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { status: 204, headers: getCorsHeaders(request) })
}

export async function GET(request: Request) {
  const cors = getCorsHeaders(request)
  const groqKey = (process.env.GROQ_API_KEY || '').trim()
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim()
  const hasN8n = Boolean((process.env.N8N_CHAT_WEBHOOK_URL || '').trim())

  const [groqModels, geminiModels] = await Promise.all([
    groqKey ? discoverGroqModels(groqKey) : Promise.resolve([]),
    geminiKey ? discoverGeminiModels(geminiKey) : Promise.resolve([]),
  ])

  return NextResponse.json(
    {
      ok: true,
      agent: 'Dias',
      configured: Boolean(groqKey || geminiKey || hasN8n),
      providers: {
        groq: Boolean(groqKey),
        gemini: Boolean(geminiKey),
        n8n: hasN8n,
      },
      discoveredModels: {
        groq: groqModels,
        gemini: geminiModels,
      },
      failoverOrder: buildProviderChain(),
    },
    { headers: cors },
  )
}

export async function POST(request: Request) {
  const startedAt = performance.now()
  const cors = getCorsHeaders(request)

  try {
    const body = (await request.json().catch(() => null)) as {
      messages?: unknown
      sessionId?: unknown
      leadAlreadySent?: unknown
    } | null

    if (!body || !Array.isArray(body.messages)) {
      metric('chat.completed', 1, { provider: 'none', outcome: 'invalid' })
      return NextResponse.json(
        { ok: false, error: 'Histórico de mensagens inválido.' },
        { status: 400, headers: cors },
      )
    }

    const history: ChatMessage[] = body.messages
      .filter(
        (m): m is ChatMessage =>
          Boolean(m) &&
          typeof m === 'object' &&
          ((m as ChatMessage).from === 'user' || (m as ChatMessage).from === 'bot') &&
          typeof (m as ChatMessage).text === 'string' &&
          (m as ChatMessage).text.trim().length > 0,
      )
      .slice(-16)
      .map((m) => ({
        from: m.from,
        text: m.text.trim().slice(0, 1500),
      }))

    if (!history.some((m) => m.from === 'user')) {
      metric('chat.completed', 1, { provider: 'none', outcome: 'invalid' })
      return NextResponse.json(
        { ok: false, error: 'Envie uma mensagem para iniciar a conversa.' },
        { status: 400, headers: cors },
      )
    }

    const sessionId =
      typeof body.sessionId === 'string' && body.sessionId.trim()
        ? body.sessionId.trim().slice(0, 80)
        : 'web-session'
    const leadAlreadySent = body.leadAlreadySent === true

    const chain = buildProviderChain()
    if (chain.length === 0) {
      metric('chat.completed', 1, { provider: 'none', outcome: 'unconfigured' })
      return NextResponse.json(
        {
          ok: true,
          provider: 'fallback',
          replies: [
            'Oi! No momento minhas chaves de IA ainda estão sendo ativadas aqui no servidor.',
            'Mas você pode chamar nossa equipe agora no WhatsApp (13) 99189-5950 ou preencher o formulário ali embaixo que respondemos rapidinho! 🚀',
          ],
          leadCaptured: false,
        },
        { headers: cors },
      )
    }

    let rawReply = ''
    let usedProvider: ProviderName | null = null

    for (const provider of chain) {
      try {
        if (provider === 'n8n') {
          rawReply = await callN8nWebhook(history, sessionId)
        } else if (provider === 'groq') {
          rawReply = await callGroq(history)
        } else {
          rawReply = await callGemini(history)
        }
        usedProvider = provider
        break
      } catch (err) {
        console.error(`[dias-chat] Provedor ${provider} falhou, tentando fallback:`, err)
      }
    }

    if (!usedProvider || !rawReply) {
      metric('chat.completed', 1, { provider: 'all_failed', outcome: 'error' })
      return NextResponse.json(
        {
          ok: true,
          provider: 'fallback',
          replies: [
            'Ops, tive uma instabilidade rapidinha aqui 😅',
            'Pode me mandar de novo ou chamar direto no nosso WhatsApp (13) 99189-5950 que o time te atende na hora!',
          ],
          leadCaptured: false,
        },
        { headers: cors },
      )
    }

    const replies = splitBubbles(rawReply)
    const lead = !leadAlreadySent ? extractLead(rawReply) : null

    if (lead) {
      waitUntil(forwardLeadToEmail(lead))
    }

    metric('chat.completed', 1, { provider: usedProvider, outcome: 'success' })
    return NextResponse.json(
      {
        ok: true,
        provider: usedProvider,
        replies,
        leadCaptured: Boolean(lead),
      },
      { headers: cors },
    )
  } catch (error) {
    console.error('[dias-chat] Erro inesperado:', error)
    metric('chat.completed', 1, { provider: 'unknown', outcome: 'error' })
    return NextResponse.json(
      {
        ok: false,
        error: 'Não foi possível processar sua mensagem agora.',
      },
      { status: 500, headers: cors },
    )
  } finally {
    metric('chat.duration_ms', performance.now() - startedAt)
  }
}
