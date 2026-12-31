import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

const MAX_MACHINES = 3;

export async function POST(req: NextRequest) {
  const { key, fingerprint } = await req.json();

  if (!key || !fingerprint) {
    return NextResponse.json({ valid: false }, { status: 400 });
  }

  if (key.trim().toUpperCase() === process.env.MASTER_LICENSE_KEY?.toUpperCase()) {
    return NextResponse.json({ valid: true });
  }

  const { data, error } = await supabase
    .from("licenses")
    .select("machines")
    .eq("key", key.trim().toUpperCase())
    .single();

  if (error || !data) {
    return NextResponse.json({ valid: false });
  }

  const machines: string[] = data.machines ?? [];

  if (!machines.includes(fingerprint)) {
    if (machines.length >= MAX_MACHINES) {
      return NextResponse.json({ valid: false, reason: "machine_limit" });
    }
    await supabase
      .from("licenses")
      .update({ machines: [...machines, fingerprint] })
      .eq("key", key.trim().toUpperCase());
  }

  return NextResponse.json({ valid: true });
}
