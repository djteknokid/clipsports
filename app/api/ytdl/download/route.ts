import { NextRequest, NextResponse } from "next/server";

function sanitize(s: string) {
  return s.replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "video";
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const quality = searchParams.get("quality") || "720";
  const mode = searchParams.get("mode") || "video";

  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  // Dynamic import of ESM-only package avoids tsc resolving its broken .d.ts re-exports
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
  let contentType: string;
  let ext: string;

  if (mode === "audio") {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chosenFormat = info.formats.filter((f: any) => !f.hasVideo && f.hasAudio).sort((a: any, b: any) => (b.audioBitrate ?? 0) - (a.audioBitrate ?? 0))[0];
    if (!chosenFormat) return NextResponse.json({ error: "No audio format found" }, { status: 500 });
    contentType = "audio/mp4";
    ext = "m4a";
  } else {
    // YouTube no longer provides combined (video+audio) formats — serve video-only stream
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chosenFormat = info.formats.filter((f: any) => f.hasVideo && !f.hasAudio && (f.height ?? 0) <= maxHeight).sort((a: any, b: any) => (b.height ?? 0) - (a.height ?? 0))[0]
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ?? info.formats.filter((f: any) => f.hasVideo).sort((a: any, b: any) => (b.height ?? 0) - (a.height ?? 0))[0];
    if (!chosenFormat) return NextResponse.json({ error: "No video format found" }, { status: 500 });
    contentType = chosenFormat.mimeType?.split(";")[0] ?? "video/mp4";
    ext = chosenFormat.container ?? "mp4";
  }

  const stream = ytdl.download(url, { format: chosenFormat });

  const webStream = new ReadableStream({
    start(controller) {
      stream.on("data", (chunk: Buffer) => controller.enqueue(chunk));
      stream.on("end", () => controller.close());
      stream.on("error", (err: Error) => controller.error(err));
    },
    cancel() { stream.destroy(); },
  });

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${title}.${ext}"`,
    },
  });
}
