import { NextRequest, NextResponse } from "next/server";
import { Ytdl } from "@distube/ytdl-core";
import type { VideoFormat } from "@distube/ytdl-core";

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

  let chosenFormat: VideoFormat;
  let contentType: string;
  let ext: string;

  if (mode === "audio") {
    const audioFormat = info.formats
      .filter((f: VideoFormat) => !f.hasVideo && f.hasAudio)
      .sort((a: VideoFormat, b: VideoFormat) => (b.audioBitrate ?? 0) - (a.audioBitrate ?? 0))[0];

    if (!audioFormat) {
      return NextResponse.json({ error: "No audio format found" }, { status: 500 });
    }
    chosenFormat = audioFormat;
    contentType = "audio/mp4";
    ext = "m4a";
  } else {
    // YouTube no longer provides combined (video+audio) formats — serve video-only stream
    const videoFormat =
      info.formats
        .filter((f: VideoFormat) => f.hasVideo && !f.hasAudio && (f.height ?? 0) <= maxHeight)
        .sort((a: VideoFormat, b: VideoFormat) => (b.height ?? 0) - (a.height ?? 0))[0] ??
      info.formats
        .filter((f: VideoFormat) => f.hasVideo)
        .sort((a: VideoFormat, b: VideoFormat) => (b.height ?? 0) - (a.height ?? 0))[0];

    if (!videoFormat) {
      return NextResponse.json({ error: "No video format found" }, { status: 500 });
    }
    chosenFormat = videoFormat;
    contentType = videoFormat.mimeType?.split(";")[0] ?? "video/mp4";
    ext = videoFormat.container ?? "mp4";
  }

  const stream = ytdl.download(url, { format: chosenFormat });

  const webStream = new ReadableStream({
    start(controller) {
      stream.on("data", (chunk: Buffer) => controller.enqueue(chunk));
      stream.on("end", () => controller.close());
      stream.on("error", (err: Error) => controller.error(err));
    },
    cancel() {
      stream.destroy();
    },
  });

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${title}.${ext}"`,
    },
  });
}
