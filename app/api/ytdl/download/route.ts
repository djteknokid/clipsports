import { NextRequest, NextResponse } from "next/server";

function sanitize(s: string) {
  return s.replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "video";
}

export async function GET(req: NextRequest) {
  try {
    return await handler(req);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

async function handler(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const quality = searchParams.get("quality") || "720";
  const mode = searchParams.get("mode") || "video";

  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { Ytdl } = await import("@distube/ytdl-core") as any;
  const ytdl = new Ytdl();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let info: any;
  try {
    info = await ytdl.getInfo(url);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch video info";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  const title = sanitize(info.videoDetails?.title ?? "video");
  const maxHeight = parseInt(quality) || 720;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let chosenFormat: any;
  let ext: string;

  if (mode === "audio") {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chosenFormat = info.formats.filter((f: any) => !f.hasVideo && f.hasAudio).sort((a: any, b: any) => (b.audioBitrate ?? 0) - (a.audioBitrate ?? 0))[0];
    if (!chosenFormat) return NextResponse.json({ error: "No audio format found" }, { status: 500 });
    ext = "m4a";
  } else {
    // YouTube no longer provides combined (video+audio) formats
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chosenFormat = info.formats.filter((f: any) => f.hasVideo && !f.hasAudio && (f.height ?? 0) <= maxHeight).sort((a: any, b: any) => (b.height ?? 0) - (a.height ?? 0))[0]
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ?? info.formats.filter((f: any) => f.hasVideo).sort((a: any, b: any) => (b.height ?? 0) - (a.height ?? 0))[0];
    if (!chosenFormat) return NextResponse.json({ error: "No video format found" }, { status: 500 });
    ext = chosenFormat.container ?? "mp4";
  }

  if (!chosenFormat.url) {
    return NextResponse.json({ error: "No direct URL available for this format" }, { status: 500 });
  }

  // Return the signed stream URL + metadata to the client.
  // The browser fetches it directly — bypasses server IP blocks from YouTube.
  return NextResponse.json({
    streamUrl: chosenFormat.url,
    filename: `${title}.${ext}`,
    mimeType: chosenFormat.mimeType?.split(";")[0] ?? (mode === "audio" ? "audio/mp4" : "video/mp4"),
  });
}
