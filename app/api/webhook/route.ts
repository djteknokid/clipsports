import { Webhooks } from "@polar-sh/nextjs";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const resend = new Resend(process.env.RESEND_API_KEY!);

export const POST = Webhooks({
  webhookSecret: process.env.POLAR_WEBHOOK_SECRET!,
  onOrderCreated: async (payload) => {
    const email = payload.data.customer?.email;
    const grants = (payload.data as { benefitGrants?: { licenseKey?: { key?: string } }[] }).benefitGrants;
    const licenseKey = grants?.[0]?.licenseKey?.key;

    if (!email || !licenseKey) return;

    await supabase.from("licenses").upsert({ key: licenseKey, email, machines: [] });

    await resend.emails.send({
      from: "ClipSports <noreply@clipsports.app>",
      to: email,
      subject: "Your ClipSports Pro license key",
      html: `
        <p>Thanks for upgrading to ClipSports Pro!</p>
        <p>Your license key:</p>
        <h2 style="font-family:monospace;letter-spacing:2px">${licenseKey}</h2>
        <p><a href="${process.env.NEXT_PUBLIC_BASE_URL}/unlock?key=${licenseKey}">Click here to activate on this device</a></p>
        <p style="color:#666;font-size:13px">Save this email — you'll need this key to activate on new devices. If you ever lose it, reply to this email.</p>
      `,
    });
  },
});
