"use client";

// Replace the inner div contents with your AdSense <ins> tag when ready.
// data-ad-slot, data-ad-client, etc. go on the <ins> element.

interface AdSlotProps {
  format: "banner" | "rectangle";
  className?: string;
}

export default function AdSlot({ format, className = "" }: AdSlotProps) {
  const isRect = format === "rectangle";
  return (
    <div
      className={`ad-slot ad-slot-${format} ${className}`}
      aria-label="Advertisement"
    >
      <span className="ad-slot-label">Ad</span>
      {/* AdSense: replace this comment with your <ins> tag */}
    </div>
  );
}
