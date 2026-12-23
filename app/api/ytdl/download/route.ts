import { NextRequest, NextResponse } from "next/server";
import ytdl from "ytdl-core";

function sanitize(s: string) {
  return s.replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "video";
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const quality = searchParams.get("quality") || "720";
  const mode = searchParams.get("mode") || "video";

  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  let info: ytdl.videoInfo;
  try {
    info = await ytdl.getInfo(url);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch video info";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  const title = sanitize(info.videoDetails?.title ?? "video");
  const maxHeight = parseInt(quality) || 720;

  let chosenFormat: ytdl.videoFormat | undefined;
  let ext: string;

  if (mode === "audio") {
    chosenFormat = ytdl.filterFormats(info.formats, "audioonly").sort((a, b) => (b.audioBitrate ?? 0) - (a.audioBitrate ?? 0))[0];
    if (!chosenFormat) return NextResponse.json({ error: "No audio format found" }, { status: 500 });
    ext = "m4a";
  } else {
    chosenFormat =
      info.formats.filter(f => f.hasVideo && !f.hasAudio && (f.height ?? 0) <= maxHeight).sort((a, b) => (b.height ?? 0) - (a.height ?? 0))[0] ??
      info.formats.filter(f => f.hasVideo).sort((a, b) => (b.height ?? 0) - (a.height ?? 0))[0];
    if (!chosenFormat) return NextResponse.json({ error: "No video format found" }, { status: 500 });
    ext = chosenFormat.container ?? "mp4";
  }

  if (!chosenFormat.url) {
    return NextResponse.json({ error: "No direct URL available for this format" }, { status: 500 });
  }

  return NextResponse.json({
    streamUrl: chosenFormat.url,
    filename: `${title}.${ext}`,
  });
}
