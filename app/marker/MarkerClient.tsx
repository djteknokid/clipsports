"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import "../tools/clipsports.css";

const YouTubeMarker = dynamic(() => import("../tools/YouTubeMarker"), { ssr: false });

export default function MarkerClient() {
  const params = useSearchParams();
  const v = params.get("v");
  return <YouTubeMarker initialVideoId={v || null} />;
}
