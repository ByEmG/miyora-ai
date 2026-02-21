import os
import resend


def _init_resend():
    resend.api_key = os.getenv("RESEND_API_KEY", "")


def _format_recommendation_html(recommendation: str) -> str:
    """Convert the structured recommendation text into styled HTML."""
    lines = recommendation.strip().split("\n")
    sections_html = []

    for line in lines:
        line = line.strip()
        if not line:
            continue

        if line.startswith("OPENING:"):
            content = line.replace("OPENING:", "").strip()
            sections_html.append(
                f'<p style="font-family: \'Cormorant Garamond\', Georgia, serif; '
                f'font-size: 18px; color: #f0ece4; line-height: 1.7; '
                f'margin-bottom: 24px;">{content}</p>'
            )
        elif line.startswith("STEP"):
            sections_html.append(
                f'<div style="border-left: 2px solid #c9a96e; padding-left: 16px; '
                f'margin-bottom: 20px;">'
                f'<p style="font-family: \'DM Mono\', monospace; font-size: 14px; '
                f'color: #c9a96e; margin-bottom: 4px;">{line.split(":")[0].strip()}</p>'
                f'<p style="font-family: \'DM Mono\', monospace; font-size: 13px; '
                f'color: #f0ece4; line-height: 1.6;">'
                f'{":".join(line.split(":")[1:]).strip()}</p></div>'
            )
        elif line.startswith("HABIT:"):
            content = line.replace("HABIT:", "").strip()
            sections_html.append(
                f'<div style="background: rgba(201,169,110,0.08); border: 1px solid '
                f'rgba(201,169,110,0.2); padding: 16px; margin: 24px 0;">'
                f'<p style="font-family: \'DM Mono\', monospace; font-size: 11px; '
                f'color: #c9a96e; text-transform: uppercase; letter-spacing: 2px; '
                f'margin-bottom: 8px;">Daily Habit</p>'
                f'<p style="font-family: \'DM Mono\', monospace; font-size: 13px; '
                f'color: #f0ece4;">{content}</p></div>'
            )
        elif line.startswith("CLOSING:"):
            content = line.replace("CLOSING:", "").strip()
            sections_html.append(
                f'<p style="font-family: \'Cormorant Garamond\', Georgia, serif; '
                f'font-size: 18px; color: #c9a96e; font-style: italic; '
                f'margin-top: 24px; text-align: center;">{content}</p>'
            )

    return "\n".join(sections_html)


async def send_consultation_email(email: str, recommendation: str) -> bool:
    """Send the initial consultation result email."""
    _init_resend()

    recommendation_html = _format_recommendation_html(recommendation)

    html = f"""
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="margin: 0; padding: 0; background-color: #000000;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #000000;
                    padding: 40px 24px;">

            <!-- Logo -->
            <div style="text-align: center; margin-bottom: 40px;">
                <h1 style="font-family: 'Cormorant Garamond', Georgia, serif;
                           font-size: 28px; color: #c9a96e; letter-spacing: 4px;
                           font-weight: 300; margin: 0;">MIYORA AI</h1>
                <p style="font-family: 'DM Mono', monospace; font-size: 10px;
                          color: #9a9690; letter-spacing: 3px; margin-top: 8px;
                          text-transform: uppercase;">Intelligence-Driven Skincare</p>
            </div>

            <!-- Divider -->
            <div style="height: 1px; background: linear-gradient(90deg,
                 transparent, #c9a96e, transparent); margin-bottom: 32px;"></div>

            <!-- Title -->
            <h2 style="font-family: 'Cormorant Garamond', Georgia, serif;
                       font-size: 22px; color: #f0ece4; text-align: center;
                       font-weight: 400; margin-bottom: 32px;">
                Your Personalised Skin Consultation
            </h2>

            <!-- Recommendation -->
            {recommendation_html}

            <!-- CTA -->
            <div style="text-align: center; margin: 40px 0;">
                <a href="#" style="display: inline-block; background-color: #c9a96e;
                   color: #000000; font-family: 'DM Mono', monospace; font-size: 12px;
                   letter-spacing: 2px; text-transform: uppercase; text-decoration: none;
                   padding: 14px 32px; border: 1px solid #c9a96e;">
                   Discover Your Products
                </a>
            </div>

            <!-- Divider -->
            <div style="height: 1px; background: linear-gradient(90deg,
                 transparent, #c9a96e, transparent); margin: 32px 0;"></div>

            <!-- Footer -->
            <p style="font-family: 'DM Mono', monospace; font-size: 10px;
                      color: #9a9690; text-align: center; letter-spacing: 1px;">
                Miyora AI &middot; London &middot; Intelligence-driven skincare
            </p>
        </div>
    </body>
    </html>
    """

    try:
        resend.Emails.send(
            {
                "from": "Miyora AI <consultation@miyora.ai>",
                "to": [email],
                "subject": "Your Miyora AI Skin Consultation",
                "html": html,
            }
        )
        return True
    except Exception as e:
        print(f"Email send error: {e}")
        return False


async def send_weekly_report_email(
    email: str, report: str, week_number: int
) -> bool:
    """Send the weekly skin report email."""
    _init_resend()

    sections = {}
    current_key = ""
    for line in report.strip().split("\n"):
        line = line.strip()
        if not line:
            continue
        for key in ["PROGRESS:", "CONCERN:", "ADJUST:", "FOCUS:", "NEXT WEEK:"]:
            if line.startswith(key):
                current_key = key.replace(":", "")
                sections[current_key] = line.replace(key, "").strip()
                break

    def section_block(title: str, content: str, color: str = "#f0ece4") -> str:
        return f"""
        <div style="margin-bottom: 24px;">
            <p style="font-family: 'DM Mono', monospace; font-size: 11px;
                      color: #c9a96e; text-transform: uppercase; letter-spacing: 2px;
                      margin-bottom: 8px;">{title}</p>
            <p style="font-family: 'DM Mono', monospace; font-size: 13px;
                      color: {color}; line-height: 1.6;">{content}</p>
        </div>"""

    sections_html = ""
    for key in ["PROGRESS", "CONCERN", "ADJUST", "FOCUS", "NEXT WEEK"]:
        sections_html += section_block(key, sections.get(key, "—"))

    html = f"""
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="margin: 0; padding: 0; background-color: #000000;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #000000;
                    padding: 40px 24px;">
            <div style="text-align: center; margin-bottom: 40px;">
                <h1 style="font-family: 'Cormorant Garamond', Georgia, serif;
                           font-size: 28px; color: #c9a96e; letter-spacing: 4px;
                           font-weight: 300; margin: 0;">MIYORA AI</h1>
            </div>
            <div style="height: 1px; background: linear-gradient(90deg,
                 transparent, #c9a96e, transparent); margin-bottom: 32px;"></div>
            <h2 style="font-family: 'Cormorant Garamond', Georgia, serif;
                       font-size: 22px; color: #f0ece4; text-align: center;
                       font-weight: 400; margin-bottom: 32px;">
                Week {week_number} Skin Report
            </h2>
            {sections_html}
            <div style="height: 1px; background: linear-gradient(90deg,
                 transparent, #c9a96e, transparent); margin: 32px 0;"></div>
            <p style="font-family: 'DM Mono', monospace; font-size: 10px;
                      color: #9a9690; text-align: center; letter-spacing: 1px;">
                Miyora AI &middot; London &middot; Intelligence-driven skincare
            </p>
        </div>
    </body>
    </html>
    """

    try:
        resend.Emails.send(
            {
                "from": "Miyora AI <reports@miyora.ai>",
                "to": [email],
                "subject": f"Your Week {week_number} Skin Report — Miyora AI",
                "html": html,
            }
        )
        return True
    except Exception as e:
        print(f"Weekly email send error: {e}")
        return False
