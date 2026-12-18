"use client";

import { useState } from "react";

const QUALITY_OPTIONS = [
  { id: "1080", label: "1080p", sub: "MP4" },
  { id: "720",  label: "720p",  sub: "MP4" },
  { id: "480",  label: "480p",  sub: "MP4" },
  { id: "360",  label: "360p",  sub: "MP4" },
  { id: "audio", label: "Audio only", sub: "MP3" },
];

export default function VideoDownloader() {
  const [url, setUrl] = useState("");
  const [selectedQuality, setSelectedQuality] = useState("1080");
  const [loading] = useState(false);  // kept for button disabled state during nav
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleDownload(e) {
    e.preventDefault();
    if (!url.trim()) return;
    setError("");
    setDone(false);

    try {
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
    } catch (err) {
      setError(err.message);
    }
  }

  const selected = QUALITY_OPTIONS.find(o => o.id === selectedQuality);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="error" style={{ background: '#1a1200', borderColor: '#554400', color: '#ccaa44', display: 'block' }}>
        Works with YouTube, Google Drive shared links, and most video URLs.
      </div>

      <form onSubmit={handleDownload} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input
          type="text"
          placeholder="Paste a YouTube or Google Drive URL…"
          value={url}
          onChange={e => { setUrl(e.target.value); setDone(false); setError(""); }}
          className="merge-name-input"
          style={{ fontSize: 14, padding: '12px 14px' }}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
          {QUALITY_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedQuality(opt.id)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '14px 8px', borderRadius: 10, border: '1px solid',
                background: selectedQuality === opt.id ? '#1a0d00' : '#1a1a1a',
                borderColor: selectedQuality === opt.id ? '#e85d00' : '#2a2a2a',
                color: selectedQuality === opt.id ? '#e85d00' : '#aaa',
                cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600 }}>{opt.label}</span>
              <span style={{ fontSize: 11, opacity: 0.6 }}>{opt.sub}</span>
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || !url.trim()}
          className="btn-primary export-btn"
          style={{ marginTop: 4 }}
        >
          {done ? '✓ Downloading to your folder' : `Download ${selected?.label} ${selected?.sub}`}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {done && (
        <div style={{ background: '#0a1a0a', border: '1px solid #1a3a1a', borderRadius: 10, padding: '12px 16px', fontSize: 13, color: '#6ee86e' }}>
          Download started — check your Downloads folder, then head to <strong>Extract Clips</strong> to mark your highlights.
        </div>
      )}
    </div>
  );
}
