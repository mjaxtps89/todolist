import { withHandler } from '../src/middleware/index.js';
import { sendData, AppError } from '../src/lib/http.js';
import { Feedback } from '../src/models/index.js';
import nodemailer from 'nodemailer';

const ALLOWED_CATEGORIES = new Set(['feature', 'review', 'bug', 'contact']);

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const ratingStars = (rating: number) =>
  `${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}`;

const emailShell = (content: string) => `
  <div style="margin:0;padding:32px 16px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <div style="max-width:620px;margin:0 auto;overflow:hidden;background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;box-shadow:0 12px 30px rgba(15,23,42,.08);">
      <div style="padding:28px 32px;background:linear-gradient(135deg,#2563eb,#4f46e5);color:#ffffff;">
        <div style="font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;opacity:.82;">To Do Lists</div>
        <div style="margin-top:10px;font-size:26px;font-weight:700;line-height:1.2;">${content}</div>
      </div>
      <div style="padding:28px 32px;">{{BODY}}</div>
      <div style="padding:20px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;line-height:1.6;">
        To Do Lists · Student productivity made simpler<br />This email was sent automatically.
      </div>
    </div>
  </div>`;

export default withHandler(
  async (req, res) => {
    if (req.method !== 'POST') {
      throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Only POST is allowed');
    }

    const body = (req.body ?? {}) as {
      category?: string;
      name?: string;
      email?: string;
      rating?: number;
      message?: string;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Message is required');
    }

    const category = ALLOWED_CATEGORIES.has(body.category ?? '')
      ? (body.category as 'feature' | 'review' | 'bug' | 'contact')
      : 'feature';

    const doc = await Feedback.create({
      category,
      name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : undefined,
      email: typeof body.email === 'string' && body.email.trim() ? body.email.trim() : undefined,
      rating:
        typeof body.rating === 'number' && body.rating >= 1 && body.rating <= 5
          ? body.rating
          : undefined,
      message,
    });

    const smtpUser = process.env.SMTP_USER;
    const smtpPassword = process.env.SMTP_APP_PASSWORD;
    const recipient = process.env.CONTACT_TO_EMAIL || smtpUser;
    if (smtpUser && smtpPassword && recipient) {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: smtpUser, pass: smtpPassword.replace(/\s/g, '') },
      });

      await transporter.sendMail({
        from: `To Do Lists Feedback <${smtpUser}>`,
        to: recipient,
        replyTo: typeof body.email === 'string' && body.email.trim() ? body.email.trim() : undefined,
        subject: `[To Do Lists] New ${category} feedback${body.name ? ` from ${body.name}` : ''}`,
        text: [
          'New feedback received from To Do Lists',
          '',
          `Category: ${category}`,
          body.name ? `Name: ${body.name}` : '',
          body.email ? `Email: ${body.email}` : '',
          category === 'review' && body.rating ? `Rating: ${ratingStars(body.rating)} (${body.rating}/5)` : '',
          '',
          message,
        ].filter(Boolean).join('\n'),
        html: emailShell('New feedback received').replace('{{BODY}}', `
          <p style="margin:0 0 22px;color:#475569;font-size:15px;line-height:1.6;">Someone shared feedback through your To Do Lists workspace.</p>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:12px 0;border-bottom:1px solid #e2e8f0;color:#64748b;width:34%;">Category</td><td style="padding:12px 0;border-bottom:1px solid #e2e8f0;font-weight:700;text-transform:capitalize;">${escapeHtml(category)}</td></tr>
            ${body.name ? `<tr><td style="padding:12px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Name</td><td style="padding:12px 0;border-bottom:1px solid #e2e8f0;">${escapeHtml(body.name.trim())}</td></tr>` : ''}
            ${body.email ? `<tr><td style="padding:12px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Email</td><td style="padding:12px 0;border-bottom:1px solid #e2e8f0;"><a href="mailto:${escapeHtml(body.email.trim())}" style="color:#2563eb;">${escapeHtml(body.email.trim())}</a></td></tr>` : ''}
            ${category === 'review' && body.rating ? `<tr><td style="padding:12px 0;color:#64748b;">Rating</td><td style="padding:12px 0;color:#f59e0b;font-size:22px;letter-spacing:2px;">${ratingStars(body.rating)} <span style="color:#64748b;font-size:13px;letter-spacing:0;vertical-align:2px;">(${body.rating}/5)</span></td></tr>` : ''}
          </table>
          <div style="margin-top:24px;padding:18px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;white-space:pre-wrap;font-size:15px;line-height:1.6;">${escapeHtml(message)}</div>
        `),
      });

      const senderEmail = typeof body.email === 'string' ? body.email.trim() : '';
      if (senderEmail) {
        await transporter.sendMail({
          from: `To Do Lists <${smtpUser}>`,
          to: senderEmail,
          subject: 'Thanks for helping improve To Do Lists',
          text: [
            `Hi${body.name ? ` ${body.name.trim()}` : ''},`,
            '',
            'Thanks for helping improve To Do Lists. We received your message and our team will review it shortly.',
            '',
            `Feedback category: ${category}`,
            body.rating ? `Rating: ${ratingStars(body.rating)} (${body.rating}/5)` : '',
            '',
            'Your message:',
            message,
            '',
            'This is an automatic confirmation; please do not reply to this email.',
            '',
            'To Do Lists',
          ].join('\n'),
          html: emailShell('Thanks for your feedback').replace('{{BODY}}', `
            <p style="margin:0;color:#334155;font-size:16px;line-height:1.7;">Hi${body.name ? ` ${escapeHtml(body.name.trim())}` : ''},</p>
            <p style="margin:14px 0 0;color:#475569;font-size:15px;line-height:1.7;">Thanks for helping improve To Do Lists. Your message has been received and our team will review it shortly.</p>
            <div style="margin-top:22px;padding:16px 18px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;color:#1e40af;font-size:14px;">Feedback category: <strong style="text-transform:capitalize;">${escapeHtml(category)}</strong></div>
            ${body.rating ? `<div style="margin-top:12px;padding:14px 16px;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;color:#92400e;font-size:14px;">Your rating: <span style="color:#f59e0b;font-size:22px;letter-spacing:2px;">${ratingStars(body.rating)}</span> <span>(${body.rating}/5)</span></div>` : ''}
            <div style="margin-top:18px;padding:18px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;white-space:pre-wrap;color:#334155;font-size:15px;line-height:1.6;"><strong>Your message:</strong><br />${escapeHtml(message)}</div>
            <p style="margin:22px 0 0;color:#64748b;font-size:13px;line-height:1.6;">This is an automatic confirmation. We’ll get back to you if a response is needed.</p>
          `),
        });
      }
    }

    return sendData(res, { id: doc._id.toString(), saved: true, emailed: Boolean(smtpUser && smtpPassword && recipient) }, 201);
  },
  { requireDb: true },
);
