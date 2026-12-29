import type { Metadata } from "next";
import ShareClient from "./ShareClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Game Highlights — ClipSports",
  description: "Timestamped highlights from a youth sports game.",
};

interface Clip {
  start: number;
  end: number;
  name: string;
}

function parseClips(raw: string): Clip[] {
  if (!raw) return [];
  try {
    const json = atob(raw.replace(/-/g, "+").replace(/_/g, "/"));
    const arr = JSON.parse(json) as [number, number, string][];
    return arr.map(([start, end, name]) => ({ start, end, name: name || "" }));
  } catch {
    return [];
  }
}

export default async function SharePage({
  searchParams,
}: {
  searchParams: Promise<{ v?: string; m?: string }>;
}) {
  const { v, m } = await searchParams;
  const videoId = v ?? "";
  const clips = parseClips(m ?? "");

  return <ShareClient videoId={videoId} clips={clips} />;
}
