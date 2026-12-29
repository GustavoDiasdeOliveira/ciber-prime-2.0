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
SITE_URL = "https://gustavodiasdeoliveira.github.io/ciber-prime-2.0/"
LOGO_URL = "https://gustavodiasdeoliveira.github.io/ciber-prime-2.0/ciber-prime-logo.png"
WHATSAPP_URL = (
    "https://wa.me/5513991895950?text="
    "Ol%C3%A1!%20Vim%20pelo%20site%20da%20Ciber%20Prime%20e%20quero%20automatizar%20meu%20neg%C3%B3cio."
)
LINKEDIN_URL = "https://www.linkedin.com/in/gustavodias-de-oliveira-615073299"
EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")

ALLOWED_ORIGINS = {
    "https://gustavodiasdeoliveira.github.io",
    "https://ciber-prime-2-0.vercel.app",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
}


def resolve_cors_origin(origin: str) -> str:
    if not origin:
        return "https://gustavodiasdeoliveira.github.io"
    if origin in ALLOWED_ORIGINS or origin.endswith(".vercel.app"):
        return origin
    return "https://gustavodiasdeoliveira.github.io"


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


def build_footer_html(year: int) -> str:
    return f"""
      <!-- Footer Profissional Ciber Prime -->
      <tr>
        <td style="padding:28px 32px;background-color:#070f0c;border-top:1px solid #1b3025;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding-bottom:16px;">
                <img
                  src="{LOGO_URL}"
                  alt="Ciber Prime"
                  height="30"
                  style="display:block;height:30px;width:auto;border:0;"
                />
              </td>
            </tr>
            <tr>
              <td style="font-size:13px;line-height:1.6;color:#93a89d;padding-bottom:16px;">
                <strong style="color:#e7f3ec;">Ciber Prime</strong> · Automações com IA (n8n),
                Agentes Inteligentes Humanizados, Desenvolvimento Web &amp; Análise de Dados (Power BI).
              </td>
            </tr>
            <tr>
              <td style="font-size:12px;line-height:1.7;color:#789084;padding-bottom:18px;">
                📧 <a href="mailto:{DEFAULT_EMAIL}" style="color:#22c55e;text-decoration:none;">{DEFAULT_EMAIL}</a>
                &nbsp;&nbsp;·&nbsp;&nbsp;
                📱 <a href="tel:+5513991895950" style="color:#c4d6cc;text-decoration:none;">(13) 99189-5950</a>
                &nbsp;&nbsp;·&nbsp;&nbsp;
                📍 Praia Grande, SP · Atendimento Remoto
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:18px;">
                <a href="{SITE_URL}" style="display:inline-block;margin-right:10px;padding:7px 14px;border-radius:999px;border:1px solid #1f3a2c;background-color:#0e1d16;color:#d6e7dd;font-size:12px;text-decoration:none;">
                  Site Oficial
                </a>
                <a href="{WHATSAPP_URL}" style="display:inline-block;margin-right:10px;padding:7px 14px;border-radius:999px;border:1px solid #1f3a2c;background-color:#0e1d16;color:#22c55e;font-size:12px;text-decoration:none;">
                  WhatsApp
                </a>
                <a href="{LINKEDIN_URL}" style="display:inline-block;padding:7px 14px;border-radius:999px;border:1px solid #1f3a2c;background-color:#0e1d16;color:#d6e7dd;font-size:12px;text-decoration:none;">
                  LinkedIn
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding-top:14px;border-top:1px solid #15261d;font-family:monospace;font-size:11px;color:#5c7266;">
                © {year} Ciber Prime. Todos os direitos reservados. · Feito com automação, IA e foco em resultado.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    """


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
<body style="margin:0;padding:24px 12px;background-color:#060c09;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#eef6f1;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center">
        <table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;width:100%;background-color:#0e1813;border:1px solid #1d3529;border-radius:18px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="padding:28px 32px;background:linear-gradient(135deg,#0c2217 0%,#0e1813 100%);border-bottom:1px solid #1d3529;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <img src="{LOGO_URL}" alt="Ciber Prime" height="36" style="display:block;height:36px;width:auto;border:0;" />
                  </td>
                  <td align="right" style="font-family:monospace;font-size:11px;color:#22c55e;">
                    <span style="display:inline-block;padding:5px 11px;border-radius:999px;background-color:#113020;border:1px solid #1f5c3a;">
                      ● NOVO LEAD
                    </span>
                  </td>
                </tr>
              </table>
              <p style="margin:20px 0 6px;font-family:monospace;font-size:12px;letter-spacing:2px;color:#22c55e;">
                // VAMOS CONVERSAR · SITE CIBER PRIME 2.0
              </p>
              <h1 style="margin:0;font-size:24px;line-height:1.3;color:#ffffff;font-weight:700;">
                Nova solicitação de contato recebida
              </h1>
              <p style="margin:8px 0 0;font-size:13px;color:#8fa699;">
                Recebido em {safe_data} (Horário de Brasília)
              </p>
            </td>
          </tr>

          <!-- Dados do Lead -->
          <tr>
            <td style="padding:28px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #1a2e24;width:135px;font-family:monospace;font-size:12px;color:#839b8e;text-transform:uppercase;">
                    Nome
                  </td>
                  <td style="padding:12px 0;border-bottom:1px solid #1a2e24;font-size:15px;font-weight:600;color:#ffffff;">
                    {safe_nome}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #1a2e24;font-family:monospace;font-size:12px;color:#839b8e;text-transform:uppercase;">
                    E-mail
                  </td>
                  <td style="padding:12px 0;border-bottom:1px solid #1a2e24;font-size:14px;">
                    <a href="mailto:{safe_email}" style="color:#22c55e;font-weight:600;text-decoration:none;">{safe_email}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #1a2e24;font-family:monospace;font-size:12px;color:#839b8e;text-transform:uppercase;">
                    Empresa
                  </td>
                  <td style="padding:12px 0;border-bottom:1px solid #1a2e24;font-size:14px;color:#e3efe8;">
                    {safe_empresa}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #1a2e24;font-family:monospace;font-size:12px;color:#839b8e;text-transform:uppercase;">
                    Serviço
                  </td>
                  <td style="padding:12px 0;border-bottom:1px solid #1a2e24;">
                    <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#102b1d;border:1px solid #1f5c3a;color:#4ade80;font-size:13px;font-weight:600;">
                      {safe_servico}
                    </span>
                  </td>
                </tr>
              </table>

              <!-- Mensagem -->
              <div style="margin-top:24px;">
                <p style="margin:0 0 10px;font-family:monospace;font-size:12px;letter-spacing:1.5px;color:#839b8e;">
                  MENSAGEM DO CLIENTE
                </p>
                <div style="padding:18px 20px;background-color:#08110d;border:1px solid #1d3529;border-left:3px solid #22c55e;border-radius:12px;font-size:14px;line-height:1.65;color:#e6f2eb;">
                  {safe_msg}
                </div>
              </div>

              <!-- Ações Rápidas -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:26px;">
                <tr>
                  <td style="padding-right:12px;">
                    <a href="mailto:{safe_email}?subject={reply_subject}" style="display:inline-block;padding:13px 24px;border-radius:999px;background-color:#22c55e;color:#042412;font-size:14px;font-weight:700;text-decoration:none;">
                      Responder para {safe_nome}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          {build_footer_html(year)}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def build_client_confirmation_html(
    nome: str,
    empresa: str,
    servico: str,
    mensagem: str,
    year: int,
) -> str:
    primeiro_nome = html.escape(nome.split()[0] if nome.split() else nome)
    safe_empresa = html.escape(empresa or "Não informada")
    safe_servico = html.escape(servico or "Solução sob medida")
    safe_msg = html.escape(mensagem).replace("\n", "<br />")

    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Recebemos sua mensagem — Ciber Prime</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#060c09;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#eef6f1;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center">
        <table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;width:100%;background-color:#0e1813;border:1px solid #1d3529;border-radius:18px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="padding:28px 32px;background:linear-gradient(135deg,#0c2217 0%,#0e1813 100%);border-bottom:1px solid #1d3529;">
              <img src="{LOGO_URL}" alt="Ciber Prime" height="36" style="display:block;height:36px;width:auto;border:0;" />
              <p style="margin:20px 0 6px;font-family:monospace;font-size:12px;letter-spacing:2px;color:#22c55e;">
                // CONTATO RECEBIDO COM SUCESSO
              </p>
              <h1 style="margin:0;font-size:24px;line-height:1.3;color:#ffffff;font-weight:700;">
                Olá, {primeiro_nome}! Recebemos sua mensagem.
              </h1>
            </td>
          </tr>

          <!-- Corpo -->
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#d6e6dd;">
                Obrigado por entrar em contato com a <strong style="color:#ffffff;">Ciber Prime</strong>!
                Já recebemos os detalhes sobre <strong style="color:#4ade80;">{safe_servico}</strong> e nossa
                equipe está analisando o seu desafio para responder o quanto antes — sem enrolação.
              </p>

              <!-- Resumo do envio -->
              <div style="margin:22px 0;padding:18px 20px;background-color:#08110d;border:1px solid #1d3529;border-radius:12px;">
                <p style="margin:0 0 10px;font-family:monospace;font-size:11px;letter-spacing:1.5px;color:#22c55e;">
                  RESUMO DA SUA SOLICITAÇÃO
                </p>
                <p style="margin:0 0 6px;font-size:13px;color:#9bb0a4;">
                  <strong style="color:#e6f2eb;">Empresa:</strong> {safe_empresa}
                </p>
                <p style="margin:0 0 12px;font-size:13px;color:#9bb0a4;">
                  <strong style="color:#e6f2eb;">Serviço de interesse:</strong> {safe_servico}
                </p>
                <div style="padding-top:10px;border-top:1px solid #172b21;font-size:13px;line-height:1.6;color:#cfe0d6;">
                  {safe_msg}
                </div>
              </div>

              <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#9bb0a4;">
                Se quiser agilizar o atendimento agora mesmo, fale diretamente com a gente no WhatsApp:
              </p>

              <a href="{WHATSAPP_URL}" style="display:inline-block;padding:13px 26px;border-radius:999px;background-color:#22c55e;color:#042412;font-size:14px;font-weight:700;text-decoration:none;">
                Chamar no WhatsApp
              </a>
            </td>
          </tr>

          {build_footer_html(year)}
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

    # 1) E-mail principal para ciberprime01@gmail.com
    lead_msg = MIMEMultipart("alternative")
    lead_msg["Subject"] = f"[Ciber Prime] Novo contato de {nome}" + (
        f" — {servico}" if servico else ""
    )
    lead_msg["From"] = formataddr(("Site Ciber Prime", gmail_user))
    lead_msg["To"] = recipient
    lead_msg["Reply-To"] = formataddr((nome, email))

    lead_text = "\n".join(
        [
            "NOVO CONTATO — SITE CIBER PRIME 2.0",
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

        # 2) E-mail automático de confirmação profissional para o cliente
        if send_auto_reply and email.lower() != recipient.lower():
            try:
                reply_msg = MIMEMultipart("alternative")
                reply_msg["Subject"] = "Recebemos sua mensagem! — Ciber Prime"
                reply_msg["From"] = formataddr(("Ciber Prime", gmail_user))
                reply_msg["To"] = email
                reply_msg["Reply-To"] = formataddr(("Ciber Prime", recipient))

                reply_text = "\n".join(
                    [
                        f"Olá, {nome}!",
                        "",
                        "Recebemos sua mensagem pelo site da Ciber Prime.",
                        "Nossa equipe já está analisando o seu desafio e retornará em breve.",
                        "",
                        f"Serviço: {servico or 'Solução sob medida'}",
                        f"Empresa: {empresa or 'Não informada'}",
                        f"Mensagem: {mensagem}",
                        "",
                        f"Se preferir falar agora no WhatsApp: {WHATSAPP_URL}",
                        "",
                        "Abraços,",
                        f"Equipe Ciber Prime · {DEFAULT_EMAIL} · (13) 99189-5950",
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
