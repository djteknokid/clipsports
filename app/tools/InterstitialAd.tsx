"use client";

import { useEffect, useState, useCallback } from "react";

interface InterstitialAdProps {
  onDone: () => void;
  countdown?: number; // seconds before skip is allowed
}

export default function InterstitialAd({ onDone, countdown = 5 }: InterstitialAdProps) {
  const [secs, setSecs] = useState(countdown);

  useEffect(() => {
    if (secs <= 0) return;
    const t = setTimeout(() => setSecs(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs]);

  return (
    <div className="interstitial-backdrop">
      <div className="interstitial-box">
        <div className="interstitial-ad-area">
          <span className="ad-slot-label">Ad</span>
          {/* AdSense: replace this comment with your <ins> tag */}
        </div>
        <button
          className="interstitial-skip"
          onClick={onDone}
          disabled={secs > 0}
        >
          {secs > 0 ? `Skip in ${secs}s` : "Continue →"}
        </button>
      </div>
    </div>
  );
}
