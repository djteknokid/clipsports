import { NextRequest, NextResponse } from "next/server";
import { spawn, execSync } from "child_process";
import { createReadStream, unlinkSync, existsSync, chmodSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { randomUUID } from "crypto";

const QUALITY_MAP: Record<string, string> = {
  "1080": "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=1080]+bestaudio/best[height<=1080]",
  "720":  "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=720]+bestaudio/best[height<=720]",
  "480":  "bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=480]+bestaudio/best[height<=480]",
  "360":  "bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=360]+bestaudio/best[height<=360]",
};

function getYtDlpPath(): string {
  const bundled = join(process.cwd(), "bin", "yt-dlp");
  if (!existsSync(bundled)) return "yt-dlp"; // local dev fallback

  // Vercel's /var/task is read-only — copy to /tmp so we can chmod+exec it
  const tmp = join(tmpdir(), "yt-dlp");
  if (!existsSync(tmp)) {
    const { copyFileSync } = require("fs");
    copyFileSync(bundled, tmp);
  }
  try { chmodSync(tmp, 0o755); } catch {}
  return tmp;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const quality = searchParams.get("quality") || "720";
  const mode = searchParams.get("mode") || "video";

  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  const ytdlp = getYtDlpPath();
  const safeUrl = url.replace(/"/g, "");
  const format = mode === "audio" ? "bestaudio" : (QUALITY_MAP[quality] || QUALITY_MAP["720"]);

  let title = "video";
  try {
    title = execSync(`"${ytdlp}" --get-title -- "${safeUrl}"`, { timeout: 15000 })
      .toString().trim().replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "video";
  } catch { /* use default */ }

  const ext = mode === "audio" ? "mp3" : "mp4";
  const filename = `${title}.${ext}`;
  const tmpPath = join(tmpdir(), `clipsports-${randomUUID()}.${ext}`);

  await new Promise<void>((resolve, reject) => {
    const args = [
      "-f", format,
      "--merge-output-format", ext,
      "-o", tmpPath,
      "--no-playlist",
      "--",
      safeUrl,
    ];
    if (mode === "audio") {
      args.splice(args.indexOf("--merge-output-format"), 2);
    }
    const proc = spawn(ytdlp, args);
    proc.stderr.on("data", (d) => console.error("yt-dlp:", d.toString()));
    proc.on("close", (code) => code === 0 ? resolve() : reject(new Error(`yt-dlp exited ${code}`)));
    proc.on("error", reject);
  });

  if (!existsSync(tmpPath)) {
    return NextResponse.json({ error: "Download failed" }, { status: 500 });
  }

  const fileStream = createReadStream(tmpPath);
  const webStream = new ReadableStream({
    start(controller) {
      fileStream.on("data", (chunk) => controller.enqueue(chunk));
      fileStream.on("end", () => { controller.close(); unlinkSync(tmpPath); });
      fileStream.on("error", (err) => { controller.error(err); try { unlinkSync(tmpPath); } catch {} });
    },
    cancel() {
      fileStream.destroy();
      try { unlinkSync(tmpPath); } catch {}
    },
  });

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": mode === "audio" ? "audio/mpeg" : "video/mp4",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
