import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

const QUALITY_MAP: Record<string, string> = {
  "1080": "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best[height<=1080]",
  "720":  "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best[height<=720]",
  "480":  "bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480][ext=mp4]/best[height<=480]",
  "360":  "bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/best[height<=360][ext=mp4]/best[height<=360]",
};

export async function POST(req: NextRequest) {
  const { url, videoQuality, downloadMode } = await req.json();
  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  try {
    if (downloadMode === "audio") {
      // Return best audio URL
      const { stdout } = await execAsync(
        `yt-dlp --get-url -f "bestaudio" -- "${url.replace(/"/g, '')}"`
      );
      const dlUrl = stdout.trim().split("\n")[0];
      if (!dlUrl) throw new Error("No audio URL found");
      return NextResponse.json({ url: dlUrl, filename: "audio.mp3" });
    }

    const format = QUALITY_MAP[videoQuality] || QUALITY_MAP["1080"];

    // Get the direct stream URL(s) — may return two lines (video + audio) for separate streams
    const { stdout: urlOut } = await execAsync(
      `yt-dlp --get-url -f "${format}" -- "${url.replace(/"/g, '')}"`
    );
    const urls = urlOut.trim().split("\n").filter(Boolean);

    // Get title for filename
    const { stdout: titleOut } = await execAsync(
      `yt-dlp --get-title -- "${url.replace(/"/g, '')}"`
    );
    const title = titleOut.trim().replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "video";
    const filename = `${title}.mp4`;

    if (urls.length === 1) {
      // Single muxed stream — browser can download directly
      return NextResponse.json({ url: urls[0], filename });
    }

    // Two separate streams (video + audio) — proxy and mux server-side
    return NextResponse.json({
      url: urls[0],
      audioUrl: urls[1],
      filename,
      needsMux: true,
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("yt-dlp error:", message);
    return NextResponse.json({ error: "Could not get download URL. Check the link and try again." }, { status: 400 });
  }
}
