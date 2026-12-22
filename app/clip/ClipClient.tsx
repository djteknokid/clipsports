"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import "../tools/clipsports.css";

declare const gtag: (...args: unknown[]) => void;

const SpotExporter = dynamic(() => import("../tools/SpotExporter"), { ssr: false });

export default function ClipClient() {
  useEffect(() => {
    if (typeof gtag !== "undefined") gtag("event", "clip_tool_opened");
  }, []);
  return <SpotExporter />;
}
