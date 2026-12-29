"""
Backend Python de envio de e-mails — Ciber Prime 2.0
====================================================
Roda automaticamente como Vercel Python Serverless Function em `/api/send-email`
a partir deste repositório no GitHub (sem dependências externas, 100% stdlib Python).

Variáveis de ambiente na Vercel:
  - GMAIL_USER          (padrão: ciberprime01@gmail.com)
  - GMAIL_APP_PASSWORD  (Senha de App de 16 caracteres do Google)
  - CONTACT_TO_EMAIL    (padrão: ciberprime01@gmail.com)
  - SEND_AUTO_REPLY     (padrão: "true" — envia confirmação ao cliente)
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

# Banners oficiais da Ciber Prime hospedados na Vercel (public/email/)
HEADER_BANNER_URL = "https://ciber-prime-2-0.vercel.app/email/header-banner.jpg"
FOOTER_BANNER_URL = "https://ciber-prime-2-0.vercel.app/email/footer-banner.jpg"

# Links oficiais dos ícones do rodapé (troque aqui se quiser adicionar Instagram/YouTube)
WHATSAPP_URL = (
    "https://wa.me/5513991895950?text="
    "Ol%C3%A1!%20Vim%20pelo%20e-mail%20da%20Ciber%20Prime%20e%20quero%20automatizar%20meu%20neg%C3%B3cio."
)
LINKEDIN_URL = "https://www.linkedin.com/in/gustavodias-de-oliveira-615073299"
PORTFOLIO_URL = "https://gustavodiasdeoliveira.github.io/gd.project/"

# Ícones PNG compatíveis com Gmail (Gmail remove SVG inline)
ICON_USER = "https://img.icons8.com/ios-filled/48/00a859/user.png"
ICON_MAIL = "https://img.icons8.com/ios-filled/48/00a859/new-post.png"
ICON_COMPANY = "https://img.icons8.com/ios-filled/48/00a859/organization.png"
ICON_SERVICE = "https://img.icons8.com/ios-filled/48/00a859/services.png"
ICON_MESSAGE = "https://img.icons8.com/ios-filled/48/00a859/speech-bubble-with-dots.png"
ICON_SHIELD = "https://img.icons8.com/ios-filled/64/00a859/security-checked.png"

SOCIAL_ICON_WHATSAPP = "https://img.icons8.com/ios-filled/48/ffffff/whatsapp.png"
SOCIAL_ICON_LINKEDIN = "https://img.icons8.com/ios-filled/48/ffffff/linkedin-2.png"
SOCIAL_ICON_GITHUB = "https://img.icons8.com/ios-filled/48/ffffff/github.png"
SOCIAL_ICON_WEB = "https://img.icons8.com/ios-filled/48/ffffff/globe--v1.png"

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


def build_detail_row(icon_url: str, label: str, value_html: str) -> str:
    return f"""
      <tr>
        <td width="40" valign="top" align="center" style="padding:8px 10px 8px 0;border-right:1px solid #96d8b5;">
          <img src="{icon_url}" alt="" width="20" height="20" style="display:block;width:20px;height:20px;border:0;" />
        </td>
        <td width="92" valign="top" style="padding:8px 8px 8px 16px;font-size:15px;font-weight:500;color:#1f2937;white-space:nowrap;">
          {label}
        </td>
        <td valign="top" style="padding:8px 0 8px 6px;font-size:15px;font-weight:500;color:#111827;line-height:1.45;word-break:break-word;">
          {value_html}
        </td>
      </tr>
    """


def build_social_circle(href: str, icon_url: str, label: str) -> str:
    return f"""
      <td align="center" valign="middle" style="padding:0 4px;">
        <a href="{href}" target="_blank" rel="noopener noreferrer" title="{label}" style="display:inline-block;width:36px;height:36px;line-height:36px;text-align:center;border-radius:50%;background-color:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.22);text-decoration:none;">
          <img src="{icon_url}" alt="{label}" width="18" height="18" style="display:inline-block;vertical-align:middle;width:18px;height:18px;border:0;" />
        </a>
      </td>
    """


def build_email_shell(
    preview_text: str,
    title_dark: str,
    title_green: str,
    subtitle_html: str,
    rows_html: str,
    cta_label: str,
    cta_url: str,
    footer_note_html: str,
) -> str:
    social_buttons = "".join(
        [
            build_social_circle(WHATSAPP_URL, SOCIAL_ICON_WHATSAPP, "WhatsApp Ciber Prime"),
            build_social_circle(LINKEDIN_URL, SOCIAL_ICON_LINKEDIN, "LinkedIn Gustavo Dias"),
            build_social_circle(PORTFOLIO_URL, SOCIAL_ICON_GITHUB, "Portfólio & GitHub"),
            build_social_circle(SITE_URL, SOCIAL_ICON_WEB, "Site Oficial Ciber Prime"),
        ]
    )

    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{html.escape(title_dark)} {html.escape(title_green)} — Ciber Prime</title>
</head>
<body style="margin:0;padding:0;background-color:#eef2f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <!-- Preview oculto na caixa de entrada -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    {html.escape(preview_text)}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eef2f0;padding:24px 10px;">
    <tr>
      <td align="center">
        <!-- Container principal 600px -->
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 8px 28px rgba(4,24,13,0.10);">
          <!-- 1) HEADER BANNER OFICIAL CIBER PRIME -->
          <tr>
            <td style="padding:0;line-height:0;background-color:#04160c;">
              <a href="{SITE_URL}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:block;">
                <img
                  src="{HEADER_BANNER_URL}"
                  alt="Ciber Prime — Automações com IA, Agentes de IA, Web e Dados"
                  width="600"
                  style="display:block;width:600px;max-width:100%;height:auto;border:0;"
                />
              </a>
            </td>
          </tr>

          <!-- 2) TÍTULO E SUBTÍTULO CENTRALIZADOS -->
          <tr>
            <td align="center" style="padding:36px 36px 24px;background-color:#ffffff;">
              <h1 style="margin:0;font-size:32px;line-height:1.2;font-weight:800;letter-spacing:-0.6px;color:#111827;">
                {html.escape(title_dark)} <span style="color:#00a859;">{html.escape(title_green)}</span>
              </h1>
              <p style="margin:14px 0 0;font-size:16px;line-height:1.55;color:#1f2937;">
                {subtitle_html}
              </p>
            </td>
          </tr>

          <!-- 3) CARD CINZA ARREDONDADO COM ÍCONES VERDES + LINHA VERTICAL -->
          <tr>
            <td style="padding:0 34px 28px;background-color:#ffffff;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eff3f2;border-radius:16px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      {rows_html}
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 4) BOTÃO CTA VERDE GRADIENTE -->
          <tr>
            <td align="center" style="padding:0 36px 28px;background-color:#ffffff;">
              <a
                href="{cta_url}"
                target="_blank"
                rel="noopener noreferrer"
                style="display:inline-block;padding:15px 38px;border-radius:999px;background-color:#00a859;background:linear-gradient(90deg,#00d66f 0%,#007a3d 100%);color:#ffffff;font-size:16px;font-weight:700;text-decoration:none;letter-spacing:0.1px;box-shadow:0 6px 18px rgba(0,168,89,0.28);"
              >
                {html.escape(cta_label)} &rarr;
              </a>
            </td>
          </tr>

          <!-- 5) LINHA DIVISÓRIA + BLOCO ESCUDO DE CONFIANÇA -->
          <tr>
            <td style="padding:0 34px;background-color:#ffffff;">
              <div style="height:1px;background-color:#e2e8f0;line-height:1px;font-size:1px;">&nbsp;</div>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:22px 42px 26px;background-color:#ffffff;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="44" valign="middle" align="center" style="padding-right:12px;">
                    <img src="{ICON_SHIELD}" alt="" width="32" height="32" style="display:block;width:32px;height:32px;border:0;" />
                  </td>
                  <td valign="middle" align="left" style="font-size:14px;line-height:1.5;color:#1f2937;">
                    A <strong style="color:#007a3d;">Ciber Prime</strong> está sempre pronta para transformar seu negócio
                    com tecnologia, automação e inteligência artificial.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 6) FOOTER BANNER OFICIAL COM OS 4 ÍCONES CLICÁVEIS NO CENTRO -->
          <tr>
            <td
              width="600"
              height="200"
              valign="top"
              background="{FOOTER_BANNER_URL}"
              style="width:600px;height:200px;background-color:#04160c;background-image:url('{FOOTER_BANNER_URL}');background-size:600px 200px;background-repeat:no-repeat;background-position:center top;"
            >
              <!--[if gte mso 9]>
              <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;height:200px;">
                <v:fill type="frame" src="{FOOTER_BANNER_URL}" color="#04160c" />
                <v:textbox inset="0,0,0,0">
              <![endif]-->
              <table role="presentation" width="600" height="200" cellpadding="0" cellspacing="0" border="0" style="width:600px;height:200px;">
                <!-- Espaço superior acima da linha verde -->
                <tr>
                  <td colspan="3" height="32" style="height:32px;line-height:32px;font-size:1px;">&nbsp;</td>
                </tr>
                <!-- Faixa central: Logo (esquerda) | 4 Ícones Clicáveis (centro) | Slogan (direita) -->
                <tr>
                  <td width="272" height="80" style="width:272px;height:80px;">
                    <a href="{SITE_URL}" target="_blank" rel="noopener noreferrer" style="display:block;width:272px;height:80px;text-decoration:none;">&nbsp;</a>
                  </td>
                  <td width="192" height="80" align="center" valign="middle" style="width:192px;height:80px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                      <tr>
                        {social_buttons}
                      </tr>
                    </table>
                  </td>
                  <td width="136" height="80" style="width:136px;height:80px;">&nbsp;</td>
                </tr>
                <!-- Faixa inferior: texto institucional centralizado -->
                <tr>
                  <td colspan="3" height="88" align="center" valign="middle" style="height:88px;padding:0 28px;font-size:12px;line-height:1.55;color:#d9eee2;">
                    {footer_note_html}
                  </td>
                </tr>
              </table>
              <!--[if gte mso 9]>
                </v:textbox>
              </v:rect>
              <![endif]-->
            </td>
          </tr>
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

    rows_html = "".join(
        [
            build_detail_row(ICON_USER, "Nome:", f"<strong>{safe_nome}</strong>"),
            build_detail_row(
                ICON_MAIL,
                "E-mail:",
                f'<a href="mailto:{safe_email}" style="color:#111827;text-decoration:none;">{safe_email}</a>',
            ),
            build_detail_row(ICON_COMPANY, "Empresa:", safe_empresa),
            build_detail_row(ICON_SERVICE, "Serviço:", safe_servico),
            build_detail_row(ICON_MESSAGE, "Mensagem:", safe_msg),
        ]
    )

    footer_note = (
        f"Novo lead recebido em {safe_data} (Horário de Brasília) pelo site da Ciber Prime.<br />"
        f"© {year} Ciber Prime · "
        f'<a href="{SITE_URL}" style="color:#22c55e;text-decoration:underline;">Acessar site oficial</a>'
    )

    return build_email_shell(
        preview_text=f"Novo contato de {nome} ({servico or 'Site Ciber Prime'}) recebido agora!",
        title_dark="Novo contato",
        title_green="recebido!",
        subtitle_html=(
            "Alguém acaba de preencher o formulário de contato em nosso site.<br />"
            "Confira os detalhes abaixo:"
        ),
        rows_html=rows_html,
        cta_label=f"Responder para {nome.split()[0] if nome.split() else nome}",
        cta_url=f"mailto:{safe_email}?subject={reply_subject}",
        footer_note_html=footer_note,
    )


def build_client_confirmation_html(
    nome: str,
    empresa: str,
    servico: str,
    mensagem: str,
    year: int,
) -> str:
    primeiro_nome = html.escape(nome.split()[0] if nome.split() else nome)
    safe_nome = html.escape(nome)
    safe_empresa = html.escape(empresa or "Não informada")
    safe_servico = html.escape(servico or "Solução sob medida")
    safe_msg = html.escape(mensagem).replace("\n", "<br />")

    rows_html = "".join(
        [
            build_detail_row(ICON_USER, "Nome:", f"<strong>{safe_nome}</strong>"),
            build_detail_row(ICON_COMPANY, "Empresa:", safe_empresa),
            build_detail_row(ICON_SERVICE, "Serviço:", safe_servico),
            build_detail_row(ICON_MESSAGE, "Mensagem:", safe_msg),
        ]
    )

    footer_note = (
        "Você recebeu este e-mail por entrar em contato através do site oficial da Ciber Prime.<br />"
        f"© {year} Ciber Prime · Praia Grande, SP · "
        f'<a href="{WHATSAPP_URL}" style="color:#22c55e;text-decoration:underline;">Falar no WhatsApp</a>'
    )

    return build_email_shell(
        preview_text=f"Olá, {primeiro_nome}! Recebemos sua mensagem na Ciber Prime e retornaremos em breve.",
        title_dark="Contato",
        title_green="confirmado!",
        subtitle_html=(
            f"Olá, <strong>{primeiro_nome}</strong>! Recebemos sua mensagem em nosso site.<br />"
            "Nossa equipe já está analisando e retornará em breve:"
        ),
        rows_html=rows_html,
        cta_label="Falar agora no WhatsApp",
        cta_url=WHATSAPP_URL,
        footer_note_html=footer_note,
    )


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
    lead_msg["Subject"] = "Novo contato recebido no site!" + (
        f" — {nome}" if nome else ""
    )
    lead_msg["From"] = formataddr(("Ciber Prime", gmail_user))
    lead_msg["To"] = recipient
    lead_msg["Reply-To"] = formataddr((nome, email))

    lead_text = "\n".join(
        [
            "NOVO CONTATO RECEBIDO — CIBER PRIME",
            "===================================",
            f"Nome: {nome}",
            f"E-mail: {email}",
            f"Empresa: {empresa or 'Não informada'}",
            f"Serviço: {servico or 'Não especificado'}",
            f"Data/Hora: {enviado_em} (Brasília)",
            "",
            "Mensagem:",
            mensagem,
            "",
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

        # 2) E-mail automático de confirmação para o cliente
        if send_auto_reply and email.lower() != recipient.lower():
            try:
                reply_msg = MIMEMultipart("alternative")
                reply_msg["Subject"] = "Contato confirmado! — Ciber Prime"
                reply_msg["From"] = formataddr(("Ciber Prime", gmail_user))
                reply_msg["To"] = email
                reply_msg["Reply-To"] = formataddr(("Ciber Prime", recipient))

                reply_text = "\n".join(
                    [
                        f"Olá, {nome}!",
                        "",
                        "Recebemos sua mensagem no site da Ciber Prime.",
                        "Nossa equipe já está analisando e retornará em breve.",
                        "",
                        f"Empresa: {empresa or 'Não informada'}",
                        f"Serviço: {servico or 'Solução sob medida'}",
                        f"Mensagem: {mensagem}",
                        "",
                        f"Fale agora no WhatsApp: {WHATSAPP_URL}",
                        "",
                        f"Ciber Prime · {DEFAULT_EMAIL} · (13) 99189-5950 · {SITE_URL}",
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
