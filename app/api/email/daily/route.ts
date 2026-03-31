import { NextResponse } from "next/server";

import { getDailyReminderRecipients } from "@/lib/data";
import { buildDailyReminderEmail, createResendClient } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret) {
    return NextResponse.json({ error: "Missing CRON_SECRET." }, { status: 500 });
  }

  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const resend = createResendClient();
    const from = process.env.RESEND_FROM_EMAIL ?? "Ember <onboarding@resend.dev>";
    const recipients = await getDailyReminderRecipients();

    const results = await Promise.allSettled(
      recipients.map(async (recipient) => {
        const email = buildDailyReminderEmail(recipient);

        return resend.emails.send({
          from,
          to: recipient.email,
          subject: email.subject,
          html: email.html,
          text: email.text,
        });
      }),
    );

    return NextResponse.json({
      processed: recipients.length,
      sent: results.filter((result) => result.status === "fulfilled").length,
      failed: results.filter((result) => result.status === "rejected").length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to send daily reminder emails.",
      },
      { status: 500 },
    );
  }
}
