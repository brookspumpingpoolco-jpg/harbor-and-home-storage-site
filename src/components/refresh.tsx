"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function RefreshEvery({ ms }: { ms: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), ms);
    return () => window.clearInterval(timer);
  }, [router, ms]);
  return null;
}
