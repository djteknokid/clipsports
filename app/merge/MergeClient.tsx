"use client";

import dynamic from "next/dynamic";
import "../tools/clipsports.css";

const MergeExporter = dynamic(() => import("../tools/MergeExporter"), { ssr: false });

export default function MergeClient() {
  return <MergeExporter />;
}
