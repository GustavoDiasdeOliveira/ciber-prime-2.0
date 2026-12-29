"""
Backend Python de envio de e-mails — Ciber Prime 2.0
====================================================
Roda automaticamente como Vercel Python Serverless Function em `/api/send-email`
a partir deste repositório no GitHub (sem dependências externas, 100% stdlib Python).

Variáveis de ambiente necessárias na Vercel:
  - GMAIL_USER          (padrão: ciberprime01@gmail.com)
  - GMAIL_APP_PASSWORD  (Senha de App de 16 caracteres do Google)
  - CONTACT_TO_EMAIL    (padrão: ciberprime01@gmail.com)
  - SEND_AUTO_REPLY     (padrão: "true" — envia confirmação profissional ao cliente)
"""

from datetime import datetime, timedelta, timezone
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.utils import formataddr
from http.server import BaseHTTPRequestHandler
import html
import json
import os
import re
import smtplib
import ssl
from urllib.parse import quote


DEFAULT_EMAIL = "ciberprime01@gmail.com"
SITE_URL = "https://ciber-prime-2-0.vercel.app/"
LOGO_URL = "https://ciber-prime-2-0.vercel.app/ciber-prime-logo.png"
FOUNDER_PHOTO_URL = "https://ciber-prime-2-0.vercel.app/founder-photo.jpg"
WHATSAPP_URL = (
    "https://wa.me/5513991895950?text="
    "Ol%C3%A1!%20Vim%20pelo%20e-mail%20da%20Ciber%20Prime%20e%20quero%20automatizar%20meu%20neg%C3%B3cio."
)
LINKEDIN_URL = "https://www.linkedin.com/in/gustavodias-de-oliveira-615073299"
GITHUB_URL = "https://gustavodiasdeoliveira.github.io/gd.project/"
EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")

ALLOWED_ORIGINS = {
    "https://gustavodiasdeoliveira.github.io",
    "https://ciber-prime-2-0.vercel.app",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
}


def resolve_cors_origin(origin: str) -> str:
    if not origin:
        return "https://ciber-prime-2-0.vercel.app"
    if origin in ALLOWED_ORIGINS or origin.endswith(".vercel.app"):
        return origin
    return "https://ciber-prime-2-0.vercel.app"


def clean_text(value: object, max_len: int) -> str:
    if not isinstance(value, str):
        return ""
    return value.strip()[:max_len]


def strip_header_breaks(value: str) -> str:
    return re.sub(r"[\r\n]+", " ", value).strip()


def now_brasilia() -> tuple[str, int]:
    tz_br = timezone(timedelta(hours=-3))
    dt = datetime.now(tz_br)
    return dt.strftime("%d/%m/%Y às %H:%M"), dt.year


def build_brand_signature_and_footer(year: int) -> str:
    return f"""
          <!-- Bloco Assinatura Visual da Marca (estilo corporativo / e-mail marketing) -->
          <tr>
            <td style="padding:32px 36px;background:linear-gradient(135deg,#071a11 0%,#0b3b22 55%,#126939 100%);text-align:center;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="padding-bottom:20px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="padding-right:16px;vertical-align:middle;">
                          <img
                            src="{FOUNDER_PHOTO_URL}"
                            alt="Gustavo Dias — Ciber Prime"
                            width="68"
                            height="68"
                            style="display:block;width:68px;height:68px;border-radius:50%;object-fit:cover;border:3px solid #22c55e;"
                          />
                        </td>
                        <td align="left" style="vertical-align:middle;">
                          <p style="margin:0;font-size:18px;font-weight:700;color:#ffffff;line-height:1.25;">
                            Gustavo Dias
                          </p>
                          <p style="margin:4px 0 0;font-size:13px;color:#bbf7d0;line-height:1.3;">
                            Fundador · Especialista em IA &amp; Automações
                          </p>
                          <p style="margin:4px 0 0;font-family:monospace;font-size:11px;color:#86efac;letter-spacing:0.5px;">
                            CIBER PRIME · SOLUÇÕES EM IA E DADOS
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Links Sociais em Botões Limpos (nunca quebram no Gmail) -->
                <tr>
                  <td align="center" style="padding:16px 0 22px;border-top:1px solid rgba(255,255,255,0.16);border-bottom:1px solid rgba(255,255,255,0.16);">
                    <a href="{SITE_URL}" style="display:inline-block;margin:4px 5px;padding:8px 16px;border-radius:8px;background-color:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);color:#ffffff;font-size:12px;font-weight:600;text-decoration:none;">
                      🌐 Site Oficial
                    </a>
                    <a href="{WHATSAPP_URL}" style="display:inline-block;margin:4px 5px;padding:8px 16px;border-radius:8px;background-color:#22c55e;border:1px solid #22c55e;color:#052e16;font-size:12px;font-weight:700;text-decoration:none;">
                      💬 WhatsApp
                    </a>
                    <a href="{LINKEDIN_URL}" style="display:inline-block;margin:4px 5px;padding:8px 16px;border-radius:8px;background-color:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);color:#ffffff;font-size:12px;font-weight:600;text-decoration:none;">
                      in LinkedIn
                    </a>
                    <a href="mailto:{DEFAULT_EMAIL}" style="display:inline-block;margin:4px 5px;padding:8px 16px;border-radius:8px;background-color:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);color:#ffffff;font-size:12px;font-weight:600;text-decoration:none;">
                      ✉ E-mail
                    </a>
                  </td>
                </tr>

                <!-- Logo centralizada no rodapé -->
                <tr>
                  <td align="center" style="padding-top:22px;">
                    <a href="{SITE_URL}" style="text-decoration:none;">
                      <img
                        src="{LOGO_URL}"
                        alt="Ciber Prime"
                        height="34"
                        style="display:block;height:34px;width:auto;border:0;margin:0 auto;"
                      />
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Sub-rodapé Institucional Cinza Claro -->
          <tr>
            <td style="padding:22px 32px;background-color:#eef2ef;text-align:center;">
              <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#1f2f27;">
                Ciber Prime · Automações com IA, Agentes Inteligentes &amp; Dados
              </p>
              <p style="margin:0 0 6px;font-size:11px;line-height:1.6;color:#52665c;">
                Praia Grande, SP · Atendimento Remoto para todo o Brasil<br />
                Telefone / WhatsApp: <a href="tel:+5513991895950" style="color:#15803d;text-decoration:none;font-weight:600;">(13) 99189-5950</a>
                &nbsp;·&nbsp;
                E-mail: <a href="mailto:{DEFAULT_EMAIL}" style="color:#15803d;text-decoration:none;font-weight:600;">{DEFAULT_EMAIL}</a>
              </p>
              <p style="margin:10px 0 0;font-size:11px;color:#73887d;">
                © {year} Ciber Prime. Todos os direitos reservados. ·
                <a href="{SITE_URL}" style="color:#52665c;text-decoration:underline;">Acessar site</a>
              </p>
            </td>
          </tr>
    """


def build_client_confirmation_html(
    nome: str,
    empresa: str,
    servico: str,
    mensagem: str,
    year: int,
) -> str:
    primeiro_nome = html.escape(nome.split()[0] if nome.split() else nome)
    safe_empresa = html.escape(empresa or "Não informada")
    safe_servico = html.escape(servico or "Automação e IA sob medida")
    safe_msg = html.escape(mensagem).replace("\n", "<br />")

    benefits = [
        ("Automações ponta a ponta com n8n", "integração completa entre WhatsApp, CRM, agenda e APIs."),
        ("Agentes de IA humanizados 24/7", "qualificação automática de leads e agendamentos sem intervenção manual."),
        ("Desenvolvimento Web &amp; Web Design", "sites rápidos, modernos e pensados para converter visitantes em clientes."),
        ("Análise de Dados &amp; Power BI", "dashboards em tempo real para decisões rápidas e orientadas a resultado."),
    ]

    benefits_rows = "".join(
        f"""
        <tr>
          <td width="34" valign="top" style="padding:7px 0;">
            <span style="display:inline-block;width:22px;height:22px;line-height:22px;text-align:center;border-radius:50%;background-color:#dcfce7;border:1px solid #86efac;color:#15803d;font-size:13px;font-weight:700;">
              ✓
            </span>
          </td>
          <td valign="top" style="padding:7px 0;font-size:14px;line-height:1.55;color:#273830;">
            <strong style="color:#0b1f15;">{title}:</strong> {desc}
          </td>
        </tr>
        """
        for title, desc in benefits
    )

    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Recebemos sua mensagem — Ciber Prime</title>
</head>
<body style="margin:0;padding:0;background-color:#ebefec;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1b2a22;">
  <!-- Pré-header invisível para preview do Gmail -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    Olá, {primeiro_nome}! Recebemos sua solicitação na Ciber Prime sobre {safe_servico}. Em breve retornaremos!
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ebefec;padding:24px 12px;">
    <tr>
      <td align="center">
        <!-- Barra superior estilo e-mail marketing -->
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;margin-bottom:10px;">
          <tr>
            <td align="left" style="font-size:11px;color:#62756b;padding:0 4px;">
              Ciber Prime · Automações com IA &amp; Dados
            </td>
            <td align="right" style="font-size:11px;color:#62756b;padding:0 4px;">
              <a href="{SITE_URL}" style="color:#15803d;text-decoration:underline;">Visitar site oficial</a>
            </td>
          </tr>
        </table>

        <!-- Container Principal Branco -->
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 6px 24px rgba(10,30,18,0.08);">
          <!-- Hero Banner de Marca (estilo Inter / Amazon / Polo Trial) -->
          <tr>
            <td style="padding:36px 36px 34px;background:linear-gradient(135deg,#061810 0%,#0b3b22 60%,#16a34a 100%);">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" style="padding-bottom:26px;">
                    <img
                      src="{LOGO_URL}"
                      alt="Ciber Prime"
                      height="42"
                      style="display:block;height:42px;width:auto;border:0;"
                    />
                  </td>
                  <td align="right" valign="top">
                    <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:rgba(34,197,94,0.2);border:1px solid rgba(134,239,172,0.5);font-family:monospace;font-size:11px;font-weight:700;color:#bbf7d0;letter-spacing:1px;">
                      CONTATO CONFIRMADO
                    </span>
                  </td>
                </tr>
              </table>

              <h1 style="margin:0;font-size:30px;line-height:1.2;font-weight:800;color:#ffffff;letter-spacing:-0.4px;">
                Pronto para colocar sua operação no piloto automático?
              </h1>
              <p style="margin:14px 0 0;font-size:15px;line-height:1.55;color:#dcfce7;">
                Recebemos sua mensagem e nossa equipe já está analisando a solução ideal para o seu negócio.
              </p>
            </td>
          </tr>

          <!-- Saudação + Introdução -->
          <tr>
            <td style="padding:34px 36px 24px;background-color:#ffffff;">
              <p style="margin:0 0 14px;font-size:18px;font-weight:700;color:#15803d;">
                Oi, {primeiro_nome}!
              </p>
              <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#273830;">
                Muito obrigado por entrar em contato com a <strong style="color:#0b1f15;">Ciber Prime</strong>!
                Na Ciber Prime, entendemos o valor do seu tempo e construímos soluções práticas em
                <strong style="color:#0b1f15;">Inteligência Artificial, automação e dados</strong> para
                destravar o crescimento da sua operação.
              </p>
              <p style="margin:0;font-size:15px;line-height:1.65;color:#273830;">
                Já recebemos seu pedido sobre <strong style="color:#15803d;">{safe_servico}</strong> e vamos
                te responder em breve — com clareza e sem enrolação.
              </p>
            </td>
          </tr>

          <!-- Bloco Cinza Destacado com o Resumo do Pedido (estilo Inter) -->
          <tr>
            <td style="padding:0 36px 28px;background-color:#ffffff;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f6f4;border:1px solid #dde6e0;border-left:4px solid #16a34a;border-radius:12px;">
                <tr>
                  <td style="padding:22px 24px;">
                    <p style="margin:0 0 12px;font-family:monospace;font-size:12px;font-weight:700;letter-spacing:1.2px;color:#15803d;text-transform:uppercase;">
                      ● Resumo da sua solicitação
                    </p>
                    <p style="margin:0 0 6px;font-size:14px;color:#33463d;">
                      <strong style="color:#0b1f15;">Empresa:</strong> {safe_empresa}
                    </p>
                    <p style="margin:0 0 12px;font-size:14px;color:#33463d;">
                      <strong style="color:#0b1f15;">Serviço de interesse:</strong>
                      <span style="display:inline-block;margin-left:4px;padding:2px 10px;border-radius:999px;background-color:#dcfce7;color:#166534;font-size:12px;font-weight:700;">
                        {safe_servico}
                      </span>
                    </p>
                    <div style="padding-top:12px;border-top:1px solid #d9e4dd;font-size:14px;line-height:1.6;color:#273830;">
                      <strong style="color:#0b1f15;">Sua mensagem:</strong><br />
                      {safe_msg}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Seção Checklist de Benefícios (estilo Polo Trial) -->
          <tr>
            <td style="padding:4px 36px 26px;background-color:#ffffff;">
              <h2 style="margin:0 0 16px;font-size:22px;line-height:1.25;font-weight:800;color:#0b1f15;">
                Com a <span style="color:#16a34a;">Ciber Prime</span> você tem:
              </h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                {benefits_rows}
              </table>
            </td>
          </tr>

          <!-- CTA Principal + Encerramento -->
          <tr>
            <td style="padding:6px 36px 36px;background-color:#ffffff;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;">
                <tr>
                  <td style="padding:22px 24px;text-align:center;">
                    <p style="margin:0 0 14px;font-size:15px;line-height:1.5;color:#14532d;font-weight:600;">
                      Quer agilizar um bate-papo rápido de 15 minutos sobre o seu projeto?
                    </p>
                    <a href="{WHATSAPP_URL}" style="display:inline-block;padding:14px 30px;border-radius:999px;background-color:#16a34a;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;">
                      Chamar agora no WhatsApp →
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:24px 0 6px;font-size:14px;line-height:1.6;color:#41554b;">
                Se quiser acrescentar algum detalhe, basta responder diretamente a este e-mail.
              </p>
              <p style="margin:0;font-size:15px;font-weight:700;color:#15803d;">
                Um abraço da equipe Ciber Prime 🚀
              </p>
            </td>
          </tr>

          {build_brand_signature_and_footer(year)}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def build_internal_lead_html(
    nome: str,
    email: str,
    empresa: str,
    servico: str,
    mensagem: str,
    enviado_em: str,
    year: int,
) -> str:
    safe_nome = html.escape(nome)
    safe_email = html.escape(email)
    safe_empresa = html.escape(empresa or "Não informada")
    safe_servico = html.escape(servico or "Não especificado")
    safe_msg = html.escape(mensagem).replace("\n", "<br />")
    safe_data = html.escape(enviado_em)
    reply_subject = quote(f"Re: Contato Ciber Prime — {servico or 'Seu projeto'}")

    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Novo Lead — Ciber Prime</title>
</head>
<body style="margin:0;padding:0;background-color:#ebefec;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1b2a22;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    Novo contato comercial de {safe_nome} ({safe_servico}) recebido pelo site Ciber Prime 2.0.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ebefec;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;margin-bottom:10px;">
          <tr>
            <td align="left" style="font-size:11px;color:#62756b;padding:0 4px;">
              Alerta Comercial · Site Ciber Prime 2.0
            </td>
            <td align="right" style="font-size:11px;color:#62756b;padding:0 4px;">
              {safe_data} (Brasília)
            </td>
          </tr>
        </table>

        <!-- Card Principal Branco -->
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 6px 24px rgba(10,30,18,0.08);">
          <!-- Banner Hero Ciber Prime -->
          <tr>
            <td style="padding:32px 36px;background:linear-gradient(135deg,#061810 0%,#0b3b22 60%,#16a34a 100%);">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" style="padding-bottom:22px;">
                    <img
                      src="{LOGO_URL}"
                      alt="Ciber Prime"
                      height="40"
                      style="display:block;height:40px;width:auto;border:0;"
                    />
                  </td>
                  <td align="right" valign="top">
                    <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:#22c55e;font-family:monospace;font-size:11px;font-weight:800;color:#052e16;letter-spacing:1px;">
                      ● NOVO LEAD
                    </span>
                  </td>
                </tr>
              </table>

              <h1 style="margin:0;font-size:26px;line-height:1.25;font-weight:800;color:#ffffff;">
                Novo contato recebido no site!
              </h1>
              <p style="margin:10px 0 0;font-size:14px;color:#dcfce7;">
                {safe_nome} entrou em contato pelo formulário <strong>Vamos Conversar</strong>.
              </p>
            </td>
          </tr>

          <!-- Dados do Lead -->
          <tr>
            <td style="padding:30px 36px 20px;background-color:#ffffff;">
              <p style="margin:0 0 14px;font-family:monospace;font-size:12px;font-weight:700;letter-spacing:1.2px;color:#15803d;text-transform:uppercase;">
                ● Dados do contato
              </p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #e5ece7;width:130px;font-size:13px;font-weight:600;color:#5a6e63;">
                    Nome
                  </td>
                  <td style="padding:12px 0;border-bottom:1px solid #e5ece7;font-size:15px;font-weight:700;color:#0b1f15;">
                    {safe_nome}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #e5ece7;font-size:13px;font-weight:600;color:#5a6e63;">
                    E-mail
                  </td>
                  <td style="padding:12px 0;border-bottom:1px solid #e5ece7;font-size:14px;">
                    <a href="mailto:{safe_email}" style="color:#15803d;font-weight:700;text-decoration:none;">{safe_email}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #e5ece7;font-size:13px;font-weight:600;color:#5a6e63;">
                    Empresa
                  </td>
                  <td style="padding:12px 0;border-bottom:1px solid #e5ece7;font-size:14px;color:#1b2a22;">
                    {safe_empresa}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #e5ece7;font-size:13px;font-weight:600;color:#5a6e63;">
                    Serviço
                  </td>
                  <td style="padding:12px 0;border-bottom:1px solid #e5ece7;">
                    <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#dcfce7;color:#166534;font-size:13px;font-weight:700;">
                      {safe_servico}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Caixa Cinza da Mensagem -->
          <tr>
            <td style="padding:6px 36px 30px;background-color:#ffffff;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f6f4;border:1px solid #dde6e0;border-left:4px solid #16a34a;border-radius:12px;">
                <tr>
                  <td style="padding:20px 22px;">
                    <p style="margin:0 0 8px;font-family:monospace;font-size:11px;font-weight:700;letter-spacing:1.2px;color:#15803d;text-transform:uppercase;">
                      MENSAGEM ENVIADA
                    </p>
                    <p style="margin:0;font-size:14px;line-height:1.65;color:#1b2a22;">
                      {safe_msg}
                    </p>
                  </td>
                </tr>
              </table>

              <div style="margin-top:26px;text-align:center;">
                <a href="mailto:{safe_email}?subject={reply_subject}" style="display:inline-block;padding:14px 30px;border-radius:999px;background-color:#16a34a;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;">
                  Responder para {safe_nome} →
                </a>
                <p style="margin:12px 0 0;font-size:12px;color:#62756b;">
                  Dica: basta clicar em <strong>Responder</strong> no Gmail que a resposta já vai direto para {safe_email}.
                </p>
              </div>
            </td>
          </tr>

          {build_brand_signature_and_footer(year)}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def send_contact_emails(payload: dict) -> dict:
    # Honeypot anti-spam silencioso
    if clean_text(payload.get("website"), 100):
        return {"ok": True, "status": 200}

    nome = strip_header_breaks(clean_text(payload.get("nome"), 120))
    email = strip_header_breaks(clean_text(payload.get("email"), 160))
    empresa = strip_header_breaks(clean_text(payload.get("empresa"), 160))
    servico = strip_header_breaks(clean_text(payload.get("servico"), 120))
    mensagem = clean_text(payload.get("mensagem"), 5000)

    if len(nome) < 2:
        return {"ok": False, "status": 400, "error": "Por favor, informe seu nome."}
    if not EMAIL_REGEX.match(email):
        return {"ok": False, "status": 400, "error": "Por favor, informe um e-mail válido."}
    if len(mensagem) < 5:
        return {
            "ok": False,
            "status": 400,
            "error": "Por favor, escreva uma mensagem sobre o seu projeto.",
        }

    gmail_user = (os.environ.get("GMAIL_USER") or DEFAULT_EMAIL).strip()
    recipient = (os.environ.get("CONTACT_TO_EMAIL") or DEFAULT_EMAIL).strip()
    gmail_pass = re.sub(r"\s+", "", os.environ.get("GMAIL_APP_PASSWORD") or "")
    send_auto_reply = (os.environ.get("SEND_AUTO_REPLY") or "true").lower() != "false"

    if not gmail_pass:
        return {
            "ok": False,
            "status": 503,
            "error": (
                "Falta configurar a variável GMAIL_APP_PASSWORD na Vercel para ativar o envio "
                "pelo Gmail ciberprime01@gmail.com."
            ),
        }

    enviado_em, year = now_brasilia()

    # 1) E-mail principal de Lead para ciberprime01@gmail.com
    lead_msg = MIMEMultipart("alternative")
    lead_msg["Subject"] = f"[Ciber Prime] Novo Lead: {nome}" + (
        f" — {servico}" if servico else ""
    )
    lead_msg["From"] = formataddr(("Ciber Prime", gmail_user))
    lead_msg["To"] = recipient
    lead_msg["Reply-To"] = formataddr((nome, email))

    lead_text = "\n".join(
        [
            "NOVO LEAD — SITE CIBER PRIME 2.0",
            "====================================",
            f"Nome: {nome}",
            f"E-mail: {email}",
            f"Empresa: {empresa or 'Não informada'}",
            f"Serviço: {servico or 'Não especificado'}",
            f"Data/Hora: {enviado_em} (Brasília)",
            "",
            "Mensagem:",
            mensagem,
            "",
            "------------------------------------",
            f"Ciber Prime · {DEFAULT_EMAIL} · (13) 99189-5950",
        ]
    )
    lead_html = build_internal_lead_html(
        nome=nome,
        email=email,
        empresa=empresa,
        servico=servico,
        mensagem=mensagem,
        enviado_em=enviado_em,
        year=year,
    )
    lead_msg.attach(MIMEText(lead_text, "plain", "utf-8"))
    lead_msg.attach(MIMEText(lead_html, "html", "utf-8"))

    context = ssl.create_default_context()
    with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=context, timeout=20) as server:
        server.login(gmail_user, gmail_pass)
        server.sendmail(gmail_user, [recipient], lead_msg.as_string())

        # 2) E-mail automático de confirmação (estilo e-mail marketing corporativo) para o cliente
        if send_auto_reply and email.lower() != recipient.lower():
            try:
                reply_msg = MIMEMultipart("alternative")
                reply_msg["Subject"] = "Recebemos sua mensagem! — Ciber Prime"
                reply_msg["From"] = formataddr(("Ciber Prime", gmail_user))
                reply_msg["To"] = email
                reply_msg["Reply-To"] = formataddr(("Ciber Prime", recipient))

                reply_text = "\n".join(
                    [
                        f"Oi, {nome}!",
                        "",
                        "Recebemos sua mensagem na Ciber Prime.",
                        "Nossa equipe já está analisando o seu desafio e retornará em breve.",
                        "",
                        f"Serviço: {servico or 'Automação e IA sob medida'}",
                        f"Empresa: {empresa or 'Não informada'}",
                        f"Mensagem: {mensagem}",
                        "",
                        f"Quer agilizar? Fale agora no WhatsApp: {WHATSAPP_URL}",
                        "",
                        "Um abraço da equipe Ciber Prime!",
                        f"{DEFAULT_EMAIL} · (13) 99189-5950 · {SITE_URL}",
                    ]
                )
                reply_html = build_client_confirmation_html(
                    nome=nome,
                    empresa=empresa,
                    servico=servico,
                    mensagem=mensagem,
                    year=year,
                )
                reply_msg.attach(MIMEText(reply_text, "plain", "utf-8"))
                reply_msg.attach(MIMEText(reply_html, "html", "utf-8"))
                server.sendmail(gmail_user, [email], reply_msg.as_string())
            except Exception as auto_reply_err:
                print(f"[ciber-prime] Auto-reply falhou (lead principal entregue): {auto_reply_err}")

    return {"ok": True, "status": 200}


class handler(BaseHTTPRequestHandler):
    def _send_cors_headers(self) -> None:
        origin = self.headers.get("Origin", "")
        self.send_header("Access-Control-Allow-Origin", resolve_cors_origin(origin))
        self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")

    def _send_json(self, status_code: int, data: dict) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self) -> None:
        configured = bool(re.sub(r"\s+", "", os.environ.get("GMAIL_APP_PASSWORD") or ""))
        self._send_json(
            200,
            {
                "ok": True,
                "service": "ciber-prime-email-python",
                "recipient": (os.environ.get("CONTACT_TO_EMAIL") or DEFAULT_EMAIL).strip(),
                "configured": configured,
            },
        )

    def do_POST(self) -> None:
        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(min(content_length, 64_000))
            payload = json.loads(raw_body.decode("utf-8")) if raw_body else {}
            if not isinstance(payload, dict):
                self._send_json(400, {"ok": False, "error": "Payload JSON inválido."})
                return

            result = send_contact_emails(payload)
            status = int(result.pop("status", 200))
            self._send_json(status, result)
        except json.JSONDecodeError:
            self._send_json(400, {"ok": False, "error": "Dados do formulário inválidos."})
        except smtplib.SMTPAuthenticationError:
            self._send_json(
                502,
                {
                    "ok": False,
                    "error": (
                        "Falha de autenticação no Gmail. Verifique se a GMAIL_APP_PASSWORD "
                        "na Vercel foi gerada na conta ciberprime01@gmail.com."
                    ),
                },
            )
        except Exception as err:
            print(f"[ciber-prime] Erro ao enviar e-mail: {err}")
            self._send_json(
                500,
                {
                    "ok": False,
                    "error": (
                        "Não foi possível enviar sua mensagem agora. "
                        "Tente novamente ou chame no WhatsApp."
                    ),
                },
            )
