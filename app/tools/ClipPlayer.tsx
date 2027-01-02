"use client";

import { useRef, useEffect } from "react";

let _counter = 0;

// Queue of pending init callbacks waiting for the YT API to load.
// Prevents multiple ClipPlayer instances from overwriting each other's
// onYouTubeIframeAPIReady callback.
const _ytInitQueue: (() => void)[] = [];

function onYTReady(cb: () => void) {
  if (typeof window === "undefined") return;
  if (window.YT && window.YT.Player) { cb(); return; }
  _ytInitQueue.push(cb);
  if (_ytInitQueue.length === 1) {
    window.onYouTubeIframeAPIReady = () => {
      _ytInitQueue.forEach((fn) => fn());
      _ytInitQueue.length = 0;
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  }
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

function parseClips(m: string): Clip[] {
  if (!m) return [];
  try {
    const json = atob(m.replace(/-/g, "+").replace(/_/g, "/"));
    const arr = JSON.parse(json) as [number, number, string][];
    return arr
      .map(([start, end, name]) => ({ start, end, name: name || "" }))
      .sort((a, b) => a.start - b.start);
  } catch {
    return [];
  }
}

/**
 * Embeds a ClipSports share player inline on any page.
 * Auto-advances through all clips. No controls shown.
 *
 * Usage:
 *   <ClipPlayer url="https://www.clipsports.app/marker/share?v=...&m=..." />
 *   <ClipPlayer videoId="vGrzKRBwGX4" markers="W1szNjYsMzcyLCIiXS..." />
 */
export default function ClipPlayer({
  url,
  videoId: videoIdProp,
  markers,
}: {
  url?: string;
  videoId?: string;
  markers?: string;
}) {
  let videoId = videoIdProp ?? "";
  let rawMarkers = markers ?? "";
  if (url) {
    try {
      const u = new URL(url);
      videoId = u.searchParams.get("v") ?? videoId;
      rawMarkers = u.searchParams.get("m") ?? rawMarkers;
    } catch {}
  }

  const clips = parseClips(rawMarkers);
  const valid = videoId.length === 11 && clips.length > 0;

  const playerRef = useRef<YTPlayer | null>(null);
  const playerIdRef = useRef(`clip-player-${++_counter}`);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentRef = useRef(0);
  const pausedForClipRef = useRef(false);

  useEffect(() => {
    if (!valid) return;
    let cancelled = false;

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
            playerRef.current!.seekTo(clips[nextIdx].start, true);
            playerRef.current!.playVideo();
          } else {
            playerRef.current!.pauseVideo();
          }
        }
      }, 250);
    }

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
          autoplay: 0,
          enablejsapi: 1,
          rel: 0,
          start: Math.floor(clips[0]?.start ?? 0),
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            if (cancelled) return;
            startPoll();
          },
        },
      });
    }

    onYTReady(() => requestAnimationFrame(init));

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

  if (!valid) {
    return (
      <div style={{ padding: "24px", textAlign: "center", color: "#626976", fontSize: 14 }}>
        Invalid ClipSports URL.
      </div>
    );
  }

  return (
    <div className="player-wrapper">
      <div id={playerIdRef.current} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
