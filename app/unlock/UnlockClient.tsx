"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getFingerprint } from "../tools/fingerprint";
import "../tools/clipsports.css";

export default function UnlockClient() {
  const params = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const key = params.get("key");
    if (!key) { setStatus("error"); setErrorMsg("No license key found in link."); return; }
    activate(key);
  }, []);

  async function activate(key: string) {
    const fingerprint = await getFingerprint();
    const res = await fetch("/api/validate-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, fingerprint }),
    });
    const data = await res.json();
    if (data.valid) {
      localStorage.setItem("cs_pro_key", key.trim().toUpperCase());
      setStatus("success");
      setTimeout(() => router.push("/marker"), 2000);
    } else {
      setStatus("error");
      setErrorMsg(
        data.reason === "machine_limit"
          ? "This key has reached its device limit. Email support@clipsports.app to reset."
          : "Invalid license key. Check your email and try again."
      );
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif" }}>
      <div style={{ textAlign: "center", maxWidth: 400, padding: "0 24px" }}>
        {status === "loading" && (
          <>
            <p style={{ fontSize: 20, fontWeight: 700 }}>Activating your license...</p>
            <p style={{ color: "#626976" }}>Just a moment.</p>
          </>
        )}
        {status === "success" && (
          <>
            <p style={{ fontSize: 32 }}>✓</p>
            <p style={{ fontSize: 20, fontWeight: 700 }}>ClipSports Pro activated!</p>
            <p style={{ color: "#626976" }}>Redirecting you to the marker...</p>
          </>
        )}
        {status === "error" && (
          <>
            <p style={{ fontSize: 20, fontWeight: 700, color: "#b91c1c" }}>Activation failed</p>
            <p style={{ color: "#626976" }}>{errorMsg}</p>
            <button
              onClick={() => router.push("/marker")}
              style={{ marginTop: 16, padding: "10px 20px", background: "#0866ff", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}
            >
              Go to Marker
            </button>
          </>
        )}
      </div>
    </div>
  );
}
