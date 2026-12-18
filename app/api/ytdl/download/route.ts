import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";

const QUALITY_MAP: Record<string, string> = {
  "1080": "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best[height<=1080]",
  "720":  "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best[height<=720]",
  "480":  "bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480][ext=mp4]/best[height<=480]",
  "360":  "bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/best[height<=360][ext=mp4]/best[height<=360]",
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const quality = searchParams.get("quality") || "720";
  const mode = searchParams.get("mode") || "video";

  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  const format = mode === "audio"
    ? "bestaudio"
    : (QUALITY_MAP[quality] || QUALITY_MAP["720"]);

  // Get filename first
  let filename = "video.mp4";
  try {
    const { execSync } = await import("child_process");
    const title = execSync(`yt-dlp --get-title -- "${url.replace(/"/g, '')}"`, { timeout: 15000 })
      .toString().trim().replace(/[^a-zA-Z0-9 _-]/g, "").trim();
    filename = mode === "audio" ? `${title}.mp3` : `${title}.mp4`;
  } catch { /* use default filename */ }

  // Stream yt-dlp output directly to response
  const args = [
    "-f", format,
    "--merge-output-format", "mp4",
    "-o", "-",          // output to stdout
    "--no-playlist",
    "--quiet",
    "--",
    url,
  ];

  if (mode === "audio") {
    args.splice(args.indexOf("--merge-output-format"), 2); // remove merge flag for audio
    args.splice(args.indexOf("-f") + 1, 1, "bestaudio");
  }

  const ytdlp = spawn("yt-dlp", args);

  const stream = new ReadableStream({
    start(controller) {
      ytdlp.stdout.on("data", (chunk) => controller.enqueue(chunk));
      ytdlp.stdout.on("end", () => controller.close());
      ytdlp.stderr.on("data", (d) => console.error("yt-dlp:", d.toString()));
      ytdlp.on("error", (err) => controller.error(err));
    },
    cancel() {
      ytdlp.kill();
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": mode === "audio" ? "audio/mpeg" : "video/mp4",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Transfer-Encoding": "chunked",
    },
  });
}
