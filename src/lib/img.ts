/* ============================================================================
   Uploaded pictures at the size they are shown.

   Pictures uploaded in the admin live in Supabase storage at full size (a
   phone photo or an exported PNG can be 2 to 3 MB). Supabase resizes on the
   fly and sends WebP to browsers that take it: the same episode thumbnail is
   2.4 MB as uploaded and 62 KB at 640px (measured 10 Dec). Any other URL
   (bundled assets, external links) is returned untouched.

     <img src={sized(url, 800)} srcSet={sizedSet(url, [400, 800, 1200])} sizes="..." />
   ========================================================================== */

const OBJECT = "/storage/v1/object/public/";
const RENDER = "/storage/v1/render/image/public/";

/* Only hosted Supabase resizes. A local stack (127.0.0.1, localhost) has the
   image service off, so its render URLs 404: keep the original there. */
function resizable(url: string): boolean {
  if (!url.includes(OBJECT)) return false;
  try {
    return new URL(url).hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

/** The picture resized to `width` CSS pixels' worth of file, or the URL as is. */
export function sized(url: string | null | undefined, width: number, quality = 72): string {
  if (!url) return "";
  if (!resizable(url) || /\.(svg|gif|pdf)(\?|$)/i.test(url)) return url;
  return `${url.replace(OBJECT, RENDER)}${url.includes("?") ? "&" : "?"}width=${Math.round(width)}&quality=${quality}&resize=contain`;
}

/** A srcset for the same picture at several widths. Empty for non-storage URLs. */
export function sizedSet(url: string | null | undefined, widths: number[]): string | undefined {
  if (!url || !resizable(url)) return undefined;
  return widths.map((w) => `${sized(url, w)} ${w}w`).join(", ");
}
