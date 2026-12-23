"use client";

import { useState } from "react";

const QUALITY_OPTIONS = [
  { id: "1080", label: "1080p", sub: "MP4" },
  { id: "720",  label: "720p",  sub: "MP4" },
  { id: "480",  label: "480p",  sub: "MP4" },
  { id: "360",  label: "360p",  sub: "MP4" },
  { id: "audio", label: "Audio only", sub: "M4A" },
];

export default function VideoDownloader() {
  const [url, setUrl] = useState("");
  const [selectedQuality, setSelectedQuality] = useState("720");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function handleDownload(e) {
    e.preventDefault();
    if (!url.trim()) return;
    setError("");
    setDone(false);

    const isAudio = selectedQuality === "audio";
    const params = new URLSearchParams({
      url,
      quality: isAudio ? "1080" : selectedQuality,
      mode: isAudio ? "audio" : "video",
    });
    const a = document.createElement("a");
    a.href = `/api/ytdl/download?${params}`;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDone(true);
  }

  const selected = QUALITY_OPTIONS.find(o => o.id === selectedQuality);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <form onSubmit={handleDownload} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <input
          type="text"
          placeholder="Paste a YouTube URL…"
          value={url}
          onChange={e => { setUrl(e.target.value); setDone(false); setError(""); }}
          className="merge-name-input"
          style={{ fontSize: 14, padding: "12px 14px" }}
        />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
          {QUALITY_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedQuality(opt.id)}
              className={`lp-btn${selectedQuality === opt.id ? " lp-btn-primary" : " lp-btn-outline"}`}
              style={{ flexDirection: "column", gap: 2, padding: "12px 8px", height: "auto" }}
            >
              <span style={{ fontSize: 13, fontWeight: 600 }}>{opt.label}</span>
              <span style={{ fontSize: 11, opacity: 0.7 }}>{opt.sub}</span>
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={!url.trim()}
          className="btn-primary export-btn"
          style={{ marginTop: 4 }}
        >
          {done ? "✓ Download started" : `Download ${selected?.label} ${selected?.sub}`}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {done && (
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#16a34a" }}>
          Download started — check your Downloads folder.
        </div>
      )}
    </div>
  );
}
