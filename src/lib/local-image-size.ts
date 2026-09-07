import path from "node:path";
import sharp from "sharp";
import { getUploadFilePath } from "@/lib/uploads";

const LOCAL_UPLOAD_PREFIX = "/api/uploads/";

/**
 * Read width/height from a same-origin raster on disk so CMS images can
 * reserve the file's natural aspect ratio. Returns null for remote URLs,
 * SVGs without size, or missing files.
 */
export async function getLocalImageSize(
  src: string,
): Promise<{ width: number; height: number } | null> {
  const filePath = resolveLocalImagePath(src);
  if (!filePath) return null;

  try {
    const meta = await sharp(filePath).metadata();
    if (!meta.width || !meta.height) return null;
    return { width: meta.width, height: meta.height };
  } catch {
    return null;
  }
}

function resolveLocalImagePath(src: string): string | null {
  if (src.includes("..") || src.includes("\0")) return null;

  let pathname = src.split("#")[0].split("?")[0];

  if (src.startsWith("http://") || src.startsWith("https://")) {
    try {
      pathname = new URL(src).pathname;
    } catch {
      return null;
    }
  }

  if (pathname.startsWith(LOCAL_UPLOAD_PREFIX)) {
    const filename = path.basename(pathname.slice(LOCAL_UPLOAD_PREFIX.length));
    if (!filename) return null;
    return getUploadFilePath(filename);
  }

  if (pathname.startsWith("/assets/") || pathname.startsWith("/images/")) {
    return path.join(process.cwd(), "public", pathname.slice(1));
  }

  return null;
}
