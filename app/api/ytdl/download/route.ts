import { NextRequest, NextResponse } from "next/server";
import ytdl from "@distube/ytdl-core";

const QUALITY_MAP: Record<string, ytdl.videoFormat["quality"]> = {
  "1080": "highestvideo",
  "720":  "highestvideo",
  "480":  "highestvideo",
  "360":  "lowestvideo",
};

function sanitize(s: string) {
  return s.replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "video";
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const quality = searchParams.get("quality") || "720";
  const mode = searchParams.get("mode") || "video";

  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  if (!ytdl.validateURL(url)) {
    return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 });
  }

  let info: ytdl.videoInfo;
  try {
    info = await ytdl.getInfo(url);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch video info";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  const title = sanitize(info.videoDetails.title);
  const ext = mode === "audio" ? "mp3" : "mp4";
  const filename = `${title}.${ext}`;

  const qualityHeight: Record<string, number> = { "1080": 1080, "720": 720, "480": 480, "360": 360 };
  const maxHeight = qualityHeight[quality] ?? 720;

  let stream: NodeJS.ReadableStream;
  if (mode === "audio") {
    stream = ytdl(url, { filter: "audioonly", quality: "highestaudio" });
  } else {
    // Pick best video+audio format at or below the requested height
    const format = ytdl.chooseFormat(info.formats, {
      quality: "highestvideo",
      filter: (f) =>
        f.hasVideo &&
        f.hasAudio &&
        (f.height ?? 9999) <= maxHeight,
    });

    if (format) {
      stream = ytdl.downloadFromInfo(info, { format });
    } else {
      // Fallback: separate video+audio streams can't be muxed server-side without ffmpeg.
      // Return the best available combined stream instead.
      stream = ytdl.downloadFromInfo(info, {
        filter: "audioandvideo",
        quality: "highest",
      });
    }
  }

  const webStream = new ReadableStream({
    start(controller) {
      stream.on("data", (chunk: Buffer) => controller.enqueue(chunk));
      stream.on("end", () => controller.close());
      stream.on("error", (err: Error) => controller.error(err));
    },
    cancel() {
      (stream as NodeJS.ReadableStream & { destroy?: () => void }).destroy?.();
    },
  });

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": mode === "audio" ? "audio/mpeg" : "video/mp4",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
