import { Resend } from "resend";

import type { DailyReminderRecipient } from "@/lib/types";

export function getAppUrl() {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}

export function createResendClient() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("Missing RESEND_API_KEY.");
  }

  return new Resend(apiKey);
}

export function buildDailyReminderEmail(recipient: DailyReminderRecipient) {
  const appUrl = getAppUrl();
  const resonanceLine =
    recipient.yesterdayResonanceCount > 0
      ? `<p style="margin:0 0 16px;color:#a89e8e;font-size:14px;line-height:24px;">${recipient.yesterdayResonanceCount} people resonated with what you wrote yesterday.</p>`
      : "";

  if (recipient.missedThreeDays) {
    return {
      subject: "We saved your question. No pressure.",
      text: `${recipient.firstName},\n\nWe saved your question. No pressure. It will still be here when you want a quiet minute.\n\n${appUrl}/question`,
      html: `
        <div style="background:#111009;padding:32px 18px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
          <div style="max-width:420px;margin:0 auto;border:1px solid rgba(42,37,32,0.9);border-radius:28px;background:linear-gradient(180deg, rgba(32,28,22,0.94), rgba(26,23,18,0.98));padding:28px 24px;color:#f0ebe3;">
            <p style="margin:0 0 18px;color:#6e6458;font-size:11px;letter-spacing:0.32em;text-transform:uppercase;">ember</p>
            <p style="margin:0 0 16px;font-size:15px;line-height:28px;color:#f0ebe3;">${recipient.firstName},</p>
            <p style="margin:0 0 18px;font-size:15px;line-height:28px;color:#a89e8e;">We saved your question. No pressure. It will still be here when you want a quiet minute.</p>
            <a href="${appUrl}/question" style="display:inline-block;border:1px solid rgba(200,169,110,0.45);border-radius:999px;padding:12px 18px;color:#f0ebe3;text-decoration:none;background:rgba(200,169,110,0.12);font-size:12px;letter-spacing:0.22em;text-transform:uppercase;">Open Ember</a>
          </div>
        </div>
      `,
    };
  }

  return {
    subject: "Your question for today is waiting.",
    text: `${recipient.firstName},\n\nYour question for today is waiting. Come back when you have a quiet minute.\n${
      recipient.yesterdayResonanceCount > 0
        ? `\n${recipient.yesterdayResonanceCount} people resonated with what you wrote yesterday.\n`
        : "\n"
    }\n${appUrl}/question`,
    html: `
      <div style="background:#111009;padding:32px 18px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
        <div style="max-width:420px;margin:0 auto;border:1px solid rgba(42,37,32,0.9);border-radius:28px;background:linear-gradient(180deg, rgba(32,28,22,0.94), rgba(26,23,18,0.98));padding:28px 24px;color:#f0ebe3;">
          <p style="margin:0 0 18px;color:#6e6458;font-size:11px;letter-spacing:0.32em;text-transform:uppercase;">ember</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:28px;color:#f0ebe3;">${recipient.firstName},</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:28px;color:#a89e8e;">Your question for today is waiting. Come back when you have a quiet minute.</p>
          ${resonanceLine}
          <a href="${appUrl}/question" style="display:inline-block;border:1px solid rgba(200,169,110,0.45);border-radius:999px;padding:12px 18px;color:#f0ebe3;text-decoration:none;background:rgba(200,169,110,0.12);font-size:12px;letter-spacing:0.22em;text-transform:uppercase;">Open Ember</a>
        </div>
      </div>
    `,
  };
}
