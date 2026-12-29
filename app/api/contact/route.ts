import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { metric } from '@vercel/functions'

export const runtime = 'nodejs'

const DEFAULT_RECIPIENT = 'ciberprime01@gmail.com'
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type ContactPayload = {
  nome?: unknown
  email?: unknown
  empresa?: unknown
  servico?: unknown
  mensagem?: unknown
  website?: unknown
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildEmailHtml(data: {
  nome: string
  email: string
  empresa: string
  servico: string
  mensagem: string
  enviadoEm: string
}) {
  const safeNome = escapeHtml(data.nome)
  const safeEmail = escapeHtml(data.email)
  const safeEmpresa = escapeHtml(data.empresa || 'Não informada')
  const safeServico = escapeHtml(data.servico || 'Não especificado')
  const safeMensagem = escapeHtml(data.mensagem).replace(/\n/g, '<br />')
  const safeData = escapeHtml(data.enviadoEm)

  return `
<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Novo contato — Ciber Prime</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#0a1410;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f3f7f4;">
    <div style="max-width:600px;margin:0 auto;background-color:#111c17;border:1px solid #1f3329;border-radius:16px;overflow:hidden;">
      <div style="padding:24px 28px;border-bottom:1px solid #1f3329;background:linear-gradient(135deg,#0f241b 0%,#111c17 100%);">
        <p style="margin:0;font-family:monospace;font-size:12px;letter-spacing:2px;color:#22c55e;">// NOVO CONTATO DO SITE</p>
        <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;color:#ffffff;">Mensagem recebida via Ciber Prime</h1>
      </div>

      <div style="padding:28px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #1f3329;color:#94a89d;font-size:13px;width:130px;">Nome</td>
            <td style="padding:10px 0;border-bottom:1px solid #1f3329;color:#ffffff;font-size:14px;font-weight:600;">${safeNome}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #1f3329;color:#94a89d;font-size:13px;">E-mail</td>
            <td style="padding:10px 0;border-bottom:1px solid #1f3329;font-size:14px;">
              <a href="mailto:${safeEmail}" style="color:#22c55e;text-decoration:none;font-weight:600;">${safeEmail}</a>
            </td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #1f3329;color:#94a89d;font-size:13px;">Empresa</td>
            <td style="padding:10px 0;border-bottom:1px solid #1f3329;color:#ffffff;font-size:14px;">${safeEmpresa}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #1f3329;color:#94a89d;font-size:13px;">Serviço</td>
            <td style="padding:10px 0;border-bottom:1px solid #1f3329;color:#22c55e;font-size:14px;font-weight:600;">${safeServico}</td>
          </tr>
        </table>

        <div style="margin-top:22px;">
          <p style="margin:0 0 8px;font-family:monospace;font-size:12px;letter-spacing:1px;color:#94a89d;">MENSAGEM</p>
          <div style="padding:16px 18px;background-color:#0a1410;border:1px solid #1f3329;border-radius:12px;color:#e6f0ea;font-size:14px;line-height:1.6;">
            ${safeMensagem}
          </div>
        </div>

        <div style="margin-top:24px;">
          <a href="mailto:${safeEmail}?subject=${encodeURIComponent(`Re: Contato Ciber Prime — ${data.servico || 'Seu projeto'}`)}" style="display:inline-block;padding:12px 22px;background-color:#22c55e;color:#052e16;font-size:14px;font-weight:700;text-decoration:none;border-radius:9999px;">
            Responder para ${safeNome}
          </a>
        </div>
      </div>

      <div style="padding:16px 28px;border-top:1px solid #1f3329;background-color:#0c1712;color:#748b7e;font-size:12px;">
        Enviado em ${safeData} (Horário de Brasília) · Formulário "Vamos Conversar" — Ciber Prime 2.0
      </div>
    </div>
  </body>
</html>
  `.trim()
}

export async function POST(request: Request) {
  const startedAt = performance.now()

  try {
    const body = (await request.json().catch(() => null)) as ContactPayload | null
    if (!body || typeof body !== 'object') {
      metric('contact.submitted', 1, { outcome: 'invalid' })
      return NextResponse.json(
        { ok: false, error: 'Dados do formulário inválidos.' },
        { status: 400 },
      )
    }

    // Honeypot anti-spam silencioso
    if (cleanText(body.website, 100)) {
      metric('contact.submitted', 1, { outcome: 'spam' })
      return NextResponse.json({ ok: true })
    }

    const nome = stripHeaderBreaks(cleanText(body.nome, 120))
    const email = stripHeaderBreaks(cleanText(body.email, 160))
    const empresa = stripHeaderBreaks(cleanText(body.empresa, 160))
    const servico = stripHeaderBreaks(cleanText(body.servico, 120))
    const mensagem = cleanText(body.mensagem, 5000)

    if (nome.length < 2) {
      metric('contact.submitted', 1, { outcome: 'invalid' })
      return NextResponse.json(
        { ok: false, error: 'Por favor, informe seu nome.' },
        { status: 400 },
      )
    }

    if (!EMAIL_REGEX.test(email)) {
      metric('contact.submitted', 1, { outcome: 'invalid' })
      return NextResponse.json(
        { ok: false, error: 'Por favor, informe um e-mail válido.' },
        { status: 400 },
      )
    }

    if (mensagem.length < 5) {
      metric('contact.submitted', 1, { outcome: 'invalid' })
      return NextResponse.json(
        { ok: false, error: 'Por favor, escreva uma mensagem sobre o seu projeto.' },
        { status: 400 },
      )
    }

    const recipient = (process.env.CONTACT_TO_EMAIL || DEFAULT_RECIPIENT).trim()
    const gmailUser = (process.env.GMAIL_USER || recipient).trim()
    const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '')
    const n8nWebhookUrl = (process.env.N8N_WEBHOOK_URL || '').trim()

    if (!gmailAppPassword && !n8nWebhookUrl) {
      console.error('[contact] GMAIL_APP_PASSWORD (e N8N_WEBHOOK_URL) não configurados.')
      metric('contact.submitted', 1, { outcome: 'unconfigured' })
      return NextResponse.json(
        {
          ok: false,
          error:
            'O serviço de e-mail ainda não foi configurado no servidor. Por favor, fale conosco pelo WhatsApp ou diretamente em ciberprime01@gmail.com.',
        },
        { status: 503 },
      )
    }

    const enviadoEm = new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: 'America/Sao_Paulo',
    }).format(new Date())

    const deliveries: Promise<void>[] = []

    if (gmailAppPassword) {
      deliveries.push(
        (async () => {
          const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
              user: gmailUser,
              pass: gmailAppPassword,
            },
          })

          const subject = `[Ciber Prime] Novo contato de ${nome}${servico ? ` — ${servico}` : ''}`
          const textBody = [
            'Novo contato recebido pelo site Ciber Prime',
            '-------------------------------------------',
            `Nome: ${nome}`,
            `E-mail: ${email}`,
            `Empresa: ${empresa || 'Não informada'}`,
            `Serviço: ${servico || 'Não especificado'}`,
            `Data/Hora: ${enviadoEm}`,
            '',
            'Mensagem:',
            mensagem,
          ].join('\n')

          await transporter.sendMail({
            from: `"Site Ciber Prime" <${gmailUser}>`,
            to: recipient,
            replyTo: `"${nome.replace(/"/g, '')}" <${email}>`,
            subject,
            text: textBody,
            html: buildEmailHtml({ nome, email, empresa, servico, mensagem, enviadoEm }),
          })
        })(),
      )
    }

    if (n8nWebhookUrl) {
      deliveries.push(
        (async () => {
          const res = await fetch(n8nWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nome,
              email,
              empresa: empresa || null,
              servico: servico || null,
              mensagem,
              destinatario: recipient,
              origem: 'site-ciber-prime-2.0',
              enviadoEm,
            }),
          })
          if (!res.ok) {
            throw new Error(`Webhook n8n retornou status ${res.status}`)
          }
        })(),
      )
    }

    await Promise.all(deliveries)

    metric('contact.submitted', 1, { outcome: 'success' })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[contact] Erro ao enviar mensagem:', error)
    metric('contact.submitted', 1, { outcome: 'error' })
    return NextResponse.json(
      {
        ok: false,
        error:
          'Não foi possível enviar sua mensagem agora. Tente novamente ou chame no WhatsApp.',
      },
      { status: 500 },
    )
  } finally {
    metric('contact.duration_ms', performance.now() - startedAt)
  }
}
