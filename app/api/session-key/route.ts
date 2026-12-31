import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function POST(req: NextRequest) {
  const { sessionId } = await req.json();
  if (!sessionId) return NextResponse.json({ error: "Missing session ID" }, { status: 400 });

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  // For subscriptions, payment_status is "unpaid"; check session.status instead
  if (session.status !== "complete") {
    return NextResponse.json({ error: "Payment not completed" }, { status: 402 });
  }

  const email = session.customer_email ?? session.customer_details?.email;
  if (!email) return NextResponse.json({ error: "No email on session" }, { status: 400 });

  const { data } = await supabase
    .from("licenses")
    .select("key")
    .eq("email", email.toLowerCase())
    .single();

  if (!data?.key) return NextResponse.json({ error: "Key not found — check your email." }, { status: 404 });

  return NextResponse.json({ key: data.key });
}
