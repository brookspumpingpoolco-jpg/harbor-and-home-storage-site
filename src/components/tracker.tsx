"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Payload = {
  kind: "page" | "heartbeat";
  path: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
};

function optedOut(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return navigator.doNotTrack === "1" || nav.globalPrivacyControl === true;
}

function send(payload: Payload) {
  const body = JSON.stringify(payload);
  if (payload.kind === "heartbeat" && navigator.sendBeacon) {
    navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    return;
  }
  void fetch("/api/track", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => undefined);
}

export function Tracker() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);

  useEffect(() => {
    pathRef.current = pathname;
    if (optedOut() || pathname.startsWith("/admin")) return;

    const params = new URLSearchParams(window.location.search);
    send({
      kind: "page",
      path: pathname,
      referrer: document.referrer,
      utmSource: params.get("utm_source") ?? "",
      utmMedium: params.get("utm_medium") ?? "",
      utmCampaign: params.get("utm_campaign") ?? "",
    });

    const beat = () => {
      if (document.visibilityState === "hidden") return;
      send({ kind: "heartbeat", path: pathRef.current });
    };
    const timer = window.setInterval(beat, 20000);
    const onHide = () => {
      if (document.visibilityState === "hidden") send({ kind: "heartbeat", path: pathRef.current });
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
    };
  }, [pathname]);

  return null;
}
