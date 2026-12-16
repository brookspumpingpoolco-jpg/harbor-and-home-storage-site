import "server-only";

const FALLBACK = "https://harborandhomestorage.com";

/** Public site origin for canonical URLs, the sitemap, and Open Graph. */
export function siteUrl(): string {
  const raw = (process.env.SITE_URL || FALLBACK).trim().replace(/\/$/, "");
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return FALLBACK;
    return url.origin;
  } catch {
    return FALLBACK;
  }
}
