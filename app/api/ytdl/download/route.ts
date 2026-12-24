import { NextRequest, NextResponse } from "next/server";

const WORKER_URL = "https://clipsports-ytdl.clipsports.workers.dev";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const quality = searchParams.get("quality") || "720";
  const mode = searchParams.get("mode") || "video";

  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  try {
    const params = new URLSearchParams({ url, quality, mode });
    const res = await fetch(`${WORKER_URL}?${params}`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Worker request failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
