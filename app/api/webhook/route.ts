import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const resend = new Resend(process.env.RESEND_API_KEY!);

function generateKey(): string {
  const seg = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CS-${seg()}-${seg()}-${seg()}`;
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const email = session.customer_email ?? session.customer_details?.email;
    if (!email) return NextResponse.json({ ok: true });

    // Check if email already has a key (e.g. duplicate webhook)
    const { data: existing } = await supabase
      .from("licenses")
      .select("key")
      .eq("email", email.toLowerCase())
      .single();

    const key = existing?.key ?? generateKey();

    if (!existing) {
      await supabase.from("licenses").insert({ key, email: email.toLowerCase(), machines: [] });
    }

    await resend.emails.send({
      from: "ClipSports <noreply@clipsports.app>",
      to: email,
      subject: "Your ClipSports Pro key",
      html: `
        <p>Thanks for upgrading to ClipSports Pro!</p>
        <p>Your license key:</p>
        <h2 style="font-family:monospace;letter-spacing:3px;font-size:22px">${key}</h2>
        <p><a href="${process.env.NEXT_PUBLIC_BASE_URL}/unlock?key=${key}">Tap here to activate on this device</a></p>
        <p style="color:#666;font-size:13px">Save this email — you'll need this key on new devices. Max 6 devices per key.</p>
      `,
    });
  }

  return NextResponse.json({ ok: true });
}
