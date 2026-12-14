// Instant Alert Notification Dispatcher for SinoTradeLink Leads

export interface InquiryNotificationPayload {
  inquiryId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string;
  buyerCountry?: string;
  targetBooth?: string;
  serviceType?: string;
  message: string;
  shopId?: string;
}

export async function dispatchInquiryAlerts(payload: InquiryNotificationPayload, customEnv?: any): Promise<void> {
  let env: any = {};
  if (customEnv && typeof customEnv === 'object') {
    try {
      env = { ...(customEnv.runtime?.env || customEnv) };
    } catch {
      // Astro v6 throws if runtime.env getter is accessed; fall through to cloudflare:workers
      env = {};
    }
  }
  try {
    // @ts-ignore
    const cf = await import('cloudflare:workers');
    if (cf?.env) env = { ...cf.env, ...env };
  } catch {
    // Fallback for non-workerd environments
  }
  if (typeof process !== 'undefined' && process?.env) {
    env = { ...process.env, ...env };
  }

  const promises: Promise<any>[] = [];

  // 1. Telegram Push Notification
  const telegramBotToken = env.TELEGRAM_BOT_TOKEN;
  const telegramChatId = env.TELEGRAM_CHAT_ID;

  if (telegramBotToken && telegramChatId) {
    promises.push(sendTelegramAlert(telegramBotToken, telegramChatId, payload));
  }

  // 2. Email Notification (via Resend)
  const resendApiKey = typeof env.RESEND_API_KEY === 'string' ? env.RESEND_API_KEY.trim() : '';
  const notificationEmail =
    (typeof env.ADMIN_NOTIFICATION_EMAIL === 'string' && env.ADMIN_NOTIFICATION_EMAIL.trim()) ||
    (typeof env.NOTIFICATION_EMAIL === 'string' && env.NOTIFICATION_EMAIL.trim()) ||
    '';
  const resendFromEmail = typeof env.RESEND_FROM_EMAIL === 'string' ? env.RESEND_FROM_EMAIL.trim() : '';

  if (resendApiKey) {
    if (!notificationEmail || !resendFromEmail) {
      console.warn(JSON.stringify({
        event: 'resend_notification_skipped',
        reason: !notificationEmail ? 'ADMIN_NOTIFICATION_EMAIL_unset' : 'RESEND_FROM_EMAIL_unset',
        inquiryId: payload.inquiryId
      }));
    } else {
      promises.push(sendResendEmail(resendApiKey, resendFromEmail, notificationEmail, payload));
    }
  }

  // 3. Webhook (Discord / Slack / Zapier / Make / n8n)
  const webhookUrl = env.NOTIFICATION_WEBHOOK_URL;
  if (webhookUrl) {
    promises.push(sendWebhookAlert(webhookUrl, payload));
  }

  // Execute all enabled notifications concurrently without failing customer request
  if (promises.length > 0) {
    await Promise.allSettled(promises);
  }
}

async function sendTelegramAlert(botToken: string, chatId: string, p: InquiryNotificationPayload): Promise<void> {
  try {
    const isUnlock = (p.serviceType || '').toLowerCase().includes('unlock');
    const title = isUnlock ? '📋 <b>NEW LISTING SOURCING INQUIRY</b> 📋' : '🚨 <b>NEW INBOUND BUYER INQUIRY</b> 🚨';
    const text = `${title}

👤 <b>Buyer:</b> ${escapeHtml(p.buyerName)}
📧 <b>Email:</b> ${escapeHtml(p.buyerEmail)}
${p.buyerPhone ? `📱 <b>Phone / WA:</b> ${escapeHtml(p.buyerPhone)}\n` : ''}🌍 <b>Origin:</b> ${escapeHtml(p.buyerCountry || 'Global')}
${p.targetBooth ? `🏬 <b>Target Listing:</b> Booth ${escapeHtml(p.targetBooth)}\n` : ''}💼 <b>Service:</b> ${escapeHtml(p.serviceType || 'Trade Facilitation Inquiry')}

📝 <b>Specifications:</b>
<i>"${escapeHtml(p.message)}"</i>

🔗 <a href="https://sinotradelink.com/app/admin">Open Leads Operations Portal</a>`;

    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('[Telegram Alert Error]:', err);
    }
  } catch (err) {
    console.error('[Telegram Exception]:', err);
  }
}

async function sendResendEmail(apiKey: string, fromEmail: string, toEmail: string, p: InquiryNotificationPayload): Promise<void> {
  try {
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 12px;">
        <div style="border-bottom: 1px solid #334155; padding-bottom: 16px; margin-bottom: 20px;">
          <h2 style="color: #f59e0b; margin: 0 0 4px 0; font-size: 20px;">SinoTradeLink · New Wholesale Inquiry</h2>
          <p style="color: #94a3b8; margin: 0; font-size: 13px;">Inquiry ID: ${escapeHtml(p.inquiryId)}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
          <tr>
            <td style="padding: 8px 0; color: #94a3b8; width: 140px;">Buyer Name:</td>
            <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${escapeHtml(p.buyerName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Email Address:</td>
            <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(p.buyerEmail)}" style="color: #38bdf8; text-decoration: none;">${escapeHtml(p.buyerEmail)}</a></td>
          </tr>
          ${p.buyerPhone ? `
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Phone / WhatsApp:</td>
            <td style="padding: 8px 0; color: #34d399; font-family: monospace;">${escapeHtml(p.buyerPhone)}</td>
          </tr>` : ''}
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Country:</td>
            <td style="padding: 8px 0; color: #ffffff;">${escapeHtml(p.buyerCountry || 'Global')}</td>
          </tr>
          ${p.targetBooth ? `
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Target Listing:</td>
            <td style="padding: 8px 0; color: #fbbf24; font-weight: bold;">Booth ${escapeHtml(p.targetBooth)}</td>
          </tr>` : ''}
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Service Requested:</td>
            <td style="padding: 8px 0; color: #ffffff;">${escapeHtml(p.serviceType || 'General Sourcing')}</td>
          </tr>
        </table>

        <div style="background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #334155; margin-bottom: 24px;">
          <h4 style="margin: 0 0 8px 0; color: #e2e8f0; font-size: 13px; text-transform: uppercase;">Inquiry Requirements & Specs:</h4>
          <p style="margin: 0; color: #cbd5e1; line-height: 1.6; font-size: 13px; white-space: pre-wrap;">${escapeHtml(p.message)}</p>
        </div>

        <div style="text-align: center;">
          <a href="https://sinotradelink.com/app/admin" style="display: inline-block; background: #f59e0b; color: #0f172a; font-weight: bold; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-size: 14px;">
            Open Leads Admin Portal
          </a>
        </div>
      </div>
    `;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail.includes('<') ? fromEmail : `SinoTradeLink <${fromEmail}>`,
        to: [toEmail],
        subject: `[New Inquiry] ${String(p.buyerName || '').replace(/[\r\n]+/g, ' ').slice(0, 80)} (${String(p.buyerCountry || 'Global').replace(/[\r\n]+/g, ' ').slice(0, 40)}) - ${p.targetBooth ? `Listing ${String(p.targetBooth).replace(/[\r\n]+/g, ' ').slice(0, 40)}` : 'B2B Inquiry'}`,
        html
      })
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('[Resend Email Error]:', err);
    }
  } catch (err) {
    console.error('[Resend Exception]:', err);
  }
}

async function sendWebhookAlert(url: string, p: InquiryNotificationPayload): Promise<void> {
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'new_inquiry',
        timestamp: new Date().toISOString(),
        payload: p
      })
    });
  } catch (err) {
    console.error('[Webhook Exception]:', err);
  }
}

function escapeHtml(text: string): string {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
