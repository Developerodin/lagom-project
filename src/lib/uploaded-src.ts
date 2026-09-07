/**
 * Decide when CmsImage should skip `/_next/image`.
 *
 * CMS disk uploads (`/api/uploads/...`) are stored as original bytes and
 * served unoptimized so the browser receives the same file. Leftover
 * Vercel Blob URLs also stay unoptimized so they still render without
 * hostname config.
 */
export function shouldSkipImageOptimizer(src: string): boolean {
  return isLegacyVercelBlobSrc(src) || isUserUploadedSrc(src);
}

/** Same-origin disk uploads under `/api/uploads/...`. */
export function isUserUploadedSrc(src: string): boolean {
  if (src.startsWith("/api/uploads/")) {
    return true;
  }

  try {
    const url = new URL(src);
    return url.pathname.startsWith("/api/uploads/");
  } catch {
    return false;
  }
}

function isLegacyVercelBlobSrc(src: string): boolean {
  try {
    const host = src.startsWith("http")
      ? new URL(src).hostname
      : "";
    return host.endsWith(".blob.vercel-storage.com");
  } catch {
    return src.includes(".blob.vercel-storage.com");
  }
}
