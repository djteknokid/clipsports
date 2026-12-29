"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import "../tools/clipsports.css";

const YouTubeMarker = dynamic(() => import("../tools/YouTubeMarker"), { ssr: false });

function parseClips(raw: string | null) {
  if (!raw) return [];
  try {
    const json = atob(raw.replace(/-/g, "+").replace(/_/g, "/"));
    const arr = JSON.parse(json) as [number, number, string][];
    return arr.map(([start, end, name], i) => ({ id: Date.now() + i, start, end, name: name || "" }));
  } catch {
    return [];
  }
}

export default function MarkerClient() {
  const params = useSearchParams();
  const v = params.get("v");
  const m = params.get("m");
  const initialClips = parseClips(m);
  return <YouTubeMarker initialVideoId={v || null} initialClips={initialClips} />;
}
