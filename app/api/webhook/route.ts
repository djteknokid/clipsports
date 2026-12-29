import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const resend = new Resend(process.env.RESEND_API_KEY!);

function generateKey(): string {
  const seg = () => crypto.randomBytes(3).toString("hex").toUpperCase();
  return `CLIP-${seg()}-${seg()}-${seg()}`;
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

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const email = session.customer_details?.email;
  if (!email) return NextResponse.json({ error: "No email" }, { status: 400 });

  const key = generateKey();

  await supabase.from("licenses").insert({ key, email, machines: [] });

  await resend.emails.send({
    from: "ClipSports <noreply@clipsports.app>",
    to: email,
    subject: "Your ClipSports Pro license key",
    html: `
      <p>Thanks for upgrading to ClipSports Pro!</p>
      <p>Your license key:</p>
      <h2 style="font-family:monospace;letter-spacing:2px">${key}</h2>
      <p><a href="${process.env.NEXT_PUBLIC_BASE_URL}/unlock?key=${key}">Click here to activate on this device</a></p>
      <p style="color:#666;font-size:13px">Save this email — you'll need this key to activate on new devices. If you ever lose it, reply to this email.</p>
    `,
  });

  return NextResponse.json({ received: true });
}
