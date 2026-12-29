import { Polar } from "@polar-sh/sdk";
import { NextResponse } from "next/server";

const polar = new Polar({ accessToken: process.env.POLAR_API_KEY! });

export async function POST() {
  const checkout = await polar.checkouts.custom.create({
    productId: process.env.POLAR_PRODUCT_ID!,
    successUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/unlock?checkout_id={CHECKOUT_ID}`,
  });

  return NextResponse.json({ url: checkout.url });
}
