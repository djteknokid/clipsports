"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import "../../tools/clipsports.css";

let _sharePlayerCounter = 0;

function formatSecs(s: number) {
  if (s == null || isNaN(s)) return "0:00";
  s = Math.max(0, s);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const ms = Math.round((s % 1) * 10);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${ms}`;
  return `${m}:${String(sec).padStart(2, "0")}.${ms}`;
}

interface Clip {
  start: number;
  end: number;
  name: string;
}

declare global {
  interface Window {
    YT: { Player: new (id: string, opts: object) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  seekTo: (t: number, allowSeekAhead: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  destroy: () => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
}

export default function ShareClient({ videoId, clips: rawClips }: { videoId: string; clips: Clip[] }) {
  const clips = [...rawClips].sort((a, b) => a.start - b.start);
  const valid = videoId.length === 11 && clips.length > 0;
  const [current, setCurrent] = useState(0);
  const [playerReady, setPlayerReady] = useState(false);
  const playerRef = useRef<YTPlayer | null>(null);
  const playerIdRef = useRef(`share-player-${++_sharePlayerCounter}`);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentRef = useRef(0);
  const pausedForClipRef = useRef(false);

  useEffect(() => {
    if (!valid) return;
    if (typeof window === "undefined") return;
    if (!window.YT || !window.YT.Player) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  }, [valid]);

  useEffect(() => {
    if (!valid) return;
    let cancelled = false;

    function init() {
      if (cancelled) return;
      const el = document.getElementById(playerIdRef.current);
      if (!el) { requestAnimationFrame(init); return; }
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch {}
        playerRef.current = null;
      }
      playerRef.current = new window.YT.Player(playerIdRef.current, {
        videoId,
        playerVars: {
          autoplay: 1,
          enablejsapi: 1,
          rel: 0,
          start: Math.floor(clips[0]?.start ?? 0),
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            if (cancelled) return;
            playerRef.current?.seekTo(clips[0].start, true);
            setPlayerReady(true);
            startPoll();
          },
        },
      });
    }

    if (window.YT && window.YT.Player) {
      requestAnimationFrame(init);
    } else {
      window.onYouTubeIframeAPIReady = () => requestAnimationFrame(init);
    }

    return () => {
      cancelled = true;
      if (pollRef.current) clearInterval(pollRef.current);
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch {}
        playerRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valid, videoId]);

  function startPoll() {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      if (!playerRef.current) return;
      const t = playerRef.current.getCurrentTime();
      const idx = currentRef.current;
      const clip = clips[idx];
      if (clip && t >= clip.end && !pausedForClipRef.current) {
        pausedForClipRef.current = true;
        const nextIdx = idx + 1 < clips.length ? idx + 1 : null;
        if (nextIdx !== null) {
          currentRef.current = nextIdx;
          pausedForClipRef.current = false;
          playerRef.current.seekTo(clips[nextIdx].start, true);
          playerRef.current.playVideo();
          setCurrent(nextIdx);
        } else {
          playerRef.current.pauseVideo();
        }
      }
    }, 250);
  }

  function jumpTo(index: number) {
    const clip = clips[index];
    if (!clip || !playerRef.current) return;
    currentRef.current = index;
    pausedForClipRef.current = false;
    playerRef.current.seekTo(clip.start, true);
    playerRef.current.playVideo();
    setCurrent(index);
  }

  function next() {
    const nextIdx = current + 1 < clips.length ? current + 1 : 0;
    jumpTo(nextIdx);
  }

  function prev() {
    const prevIdx = current - 1 >= 0 ? current - 1 : clips.length - 1;
    jumpTo(prevIdx);
  }

  return (
    <div className="lp-body">
      <header className="lp-header lp-container">
        <Link href="/" className="lp-logo">
          <Image src="/logo.png" alt="ClipSports" width={160} height={40} priority style={{ height: 32, width: "auto" }} />
        </Link>
        <nav className="lp-nav">
          <Link href="/marker" className="lp-btn lp-btn-primary" style={{ fontSize: 14 }}>
            Make your own highlights →
          </Link>
        </nav>
      </header>

      <main className="lp-container" style={{ maxWidth: 700, paddingBottom: 48 }}>
        {!valid ? (
          <div style={{ textAlign: "center", padding: "64px 0", color: "var(--muted)" }}>
            <p style={{ fontSize: 16 }}>No highlights found in this link.</p>
            <Link href="/marker" className="lp-btn lp-btn-primary" style={{ marginTop: 20, display: "inline-flex" }}>
              Create highlights
            </Link>
          </div>
        ) : (
          <>
            <section style={{ padding: "32px 0 16px" }}>
              <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.04em", margin: "0 0 4px" }}>
                Game Highlights
              </h1>
              <p style={{ fontSize: 14, color: "var(--muted)", margin: 0 }}>
                {clips.length} clip{clips.length !== 1 ? "s" : ""}
              </p>
            </section>

            <div className="player-wrapper" style={{ marginBottom: 12 }}>
              <div id={playerIdRef.current} style={{ width: "100%", height: "100%" }} />
            </div>

            <div className="transport" style={{ marginBottom: 20 }}>
              <span className="transport-time">
                {current + 1} / {clips.length} — {clips[current]?.name || `clip ${current + 1}`}
              </span>
              <div className="transport-spacer" />
              <button className="btn-ghost btn-sm" onClick={prev} disabled={!playerReady}>← Prev</button>
              <button className="btn-primary" onClick={next} disabled={!playerReady} style={{ minWidth: 130 }}>
                Next clip →
              </button>
            </div>

            <div className="clip-list" style={{ marginBottom: 24 }}>
              <div className="clip-list-header">
                <span className="clip-list-title">Clips</span>
              </div>
              {clips.map((clip, i) => (
                <div
                  key={i}
                  className="clip-row"
                  style={{
                    cursor: "pointer",
                    background: i === current ? "var(--blue-bg, #f0f6ff)" : undefined,
                  }}
                  onClick={() => jumpTo(i)}
                >
                  <span className="clip-num">{i + 1}</span>
                  <span className="clip-label-text">{clip.name || `clip ${i + 1}`}</span>
                  <span className="clip-range">{formatSecs(clip.start)} → {formatSecs(clip.end)}</span>
                  <span className="clip-dur">{formatSecs(clip.end - clip.start)}</span>
                </div>
              ))}
            </div>

            <div style={{ textAlign: "center" }}>
              <Link href="/marker" className="lp-btn lp-btn-outline" style={{ fontSize: 14 }}>
                Mark your own highlights
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
