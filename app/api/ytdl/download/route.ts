import { NextRequest, NextResponse } from "next/server";
import { Ytdl } from "@distube/ytdl-core";

const ytdl = new Ytdl();

function sanitize(s: string) {
  return s.replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "video";
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const quality = searchParams.get("quality") || "720";
  const mode = searchParams.get("mode") || "video";

  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  let info: Awaited<ReturnType<typeof ytdl.getInfo>>;
  try {
    info = await ytdl.getInfo(url);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch video info";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  const title = sanitize(info.videoDetails?.title ?? "video");
  const maxHeight = parseInt(quality) || 720;

  let streamUrl: string | undefined;
  let contentType: string;
  let ext: string;

  if (mode === "audio") {
    // Best audio-only stream
    const fmt = info.formats
      .filter((f) => !f.hasVideo && f.hasAudio && f.url)
      .sort((a, b) => (b.audioBitrate ?? 0) - (a.audioBitrate ?? 0))[0];
    streamUrl = fmt?.url;
    contentType = "audio/mp4";
    ext = "m4a";
  } else {
    // Prefer combined video+audio at requested height
    const combined = info.formats
      .filter((f) => f.hasVideo && f.hasAudio && f.url && (f.height ?? 0) <= maxHeight)
      .sort((a, b) => (b.height ?? 0) - (a.height ?? 0))[0];

    if (combined) {
      streamUrl = combined.url;
    } else {
      // Fall back to video-only (no audio) — best available at height
      const videoOnly = info.formats
        .filter((f) => f.hasVideo && f.url && (f.height ?? 0) <= maxHeight)
        .sort((a, b) => (b.height ?? 0) - (a.height ?? 0))[0];
      streamUrl = videoOnly?.url;
    }
    contentType = "video/mp4";
    ext = "mp4";
  }

  if (!streamUrl) {
    return NextResponse.json({ error: "No downloadable stream found for this video" }, { status: 404 });
  }

  // Proxy the stream so the browser gets a proper filename via Content-Disposition
  const upstream = await fetch(streamUrl);
  if (!upstream.ok || !upstream.body) {
    return NextResponse.json({ error: "Failed to fetch stream from YouTube" }, { status: 502 });
  }

  return new NextResponse(upstream.body, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${title}.${ext}"`,
      ...(upstream.headers.get("content-length")
        ? { "Content-Length": upstream.headers.get("content-length")! }
        : {}),
    },
  });
}
