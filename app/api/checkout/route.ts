import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const PRICES = {
  monthly: "price_1UsX1M2sO3kbdBmAkvuoJRZ2",
  yearly: "price_1UsX2X2sO3kbdBmAN7bwwey3",
};

export async function POST(req: NextRequest) {
  const { email, plan } = await req.json();

  const priceId = plan === "yearly" ? PRICES.yearly : PRICES.monthly;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: email || undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unlock?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}`,
  });

  return NextResponse.json({ url: session.url });
}
