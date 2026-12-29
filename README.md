# Ciber Prime 2.0

Site institucional da **Ciber Prime** — automações com IA (n8n), agentes inteligentes humanizados, desenvolvimento web, web design e análise de dados (Power BI).

## Tecnologias

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Nodemailer** (envio direto de e-mails do formulário de contato via Gmail SMTP)
- **Vercel Analytics & Vercel Functions Custom Metrics**

## Configuração do Formulário "Vamos Conversar" (`ciberprime01@gmail.com`)

O formulário envia os contatos diretamente para `ciberprime01@gmail.com` através da rota [`app/api/contact/route.ts`](app/api/contact/route.ts), sem precisar de n8n ou serviços pagos.

### 1. Gerar a Senha de App no Gmail (`ciberprime01@gmail.com`)

1. Acesse a conta Google **ciberprime01@gmail.com** e ative a **Verificação em duas etapas** (se ainda não estiver ativa).
2. Abra [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
3. Crie uma nova senha de app com o nome `Site Ciber Prime` e copie o código de 16 letras gerado.

### 2. Configurar as variáveis de ambiente

Copie `.env.example` para `.env.local` (para rodar localmente) e adicione as mesmas variáveis na **Vercel** (`Settings → Environment Variables`):

```env
GMAIL_USER=ciberprime01@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
CONTACT_TO_EMAIL=ciberprime01@gmail.com
```

> **Opcional (n8n):** se um dia quiser também encaminhar cada contato para um fluxo no n8n, basta adicionar `N8N_WEBHOOK_URL=https://seu-n8n/webhook/...` nas variáveis de ambiente.

## Rodar localmente

```bash
pnpm install
pnpm dev
```

Abra [http://localhost:3000](http://localhost:3000).
