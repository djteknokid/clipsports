"use client";

import dynamic from "next/dynamic";
import "../tools/clipsports.css";

const SpotExporter = dynamic(() => import("../tools/SpotExporter"), { ssr: false });

export default function ClipClient() {
  return <SpotExporter />;
}
