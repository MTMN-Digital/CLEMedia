/* Plain borders around an uploaded picture: the black bars of a phone
   screenshot of a photo, or a white mount. Works on RGBA pixels (canvas
   getImageData). Returns the box of the real picture, or null when there is
   nothing worth trimming.

   A row or column is border when every sampled pixel is near black (all
   channels under 28) or near white (all over 236) and opaque. Bars thinner
   than 3% of that side are left alone, so a dark edge in a real photo is
   never eaten; a trim that would leave under 35% of the picture is refused.
   ponytail: sampled every few pixels, so a thin line across a bar could hide
   it; fine for screenshots, which is what this is for. */

export interface Box {
  w: number;
  x: number;
  h: number;
  y: number;
}

export function borderBox(px: Uint8ClampedArray, w: number, h: number): Box | null {
  const plain = (i: number) => {
    const r = px[i], g = px[i + 1], b = px[i + 2], a = px[i + 3];
    if (a < 250) return 0;
    if (r < 28 && g < 28 && b < 28) return 1;
    if (r > 236 && g > 236 && b > 236) return 2;
    return 0;
  };
  const rowKind = (y: number) => {
    const step = Math.max(1, Math.floor(w / 64));
    const k = plain((y * w) * 4);
    if (!k) return 0;
    for (let x = 0; x < w; x += step) if (plain((y * w + x) * 4) !== k) return 0;
    return k;
  };
  const colKind = (x: number, y0: number, y1: number) => {
    const step = Math.max(1, Math.floor((y1 - y0) / 64));
    const k = plain((y0 * w + x) * 4);
    if (!k) return 0;
    for (let y = y0; y < y1; y += step) if (plain((y * w + x) * 4) !== k) return 0;
    return k;
  };
  let top = 0, bottom = h;
  while (top < h && rowKind(top)) top++;
  while (bottom > top && rowKind(bottom - 1)) bottom--;
  if (top < h * 0.03) top = 0;
  if (h - bottom < h * 0.03) bottom = h;
  let left = 0, right = w;
  while (left < w && colKind(left, top, bottom)) left++;
  while (right > left && colKind(right - 1, top, bottom)) right--;
  if (left < w * 0.03) left = 0;
  if (w - right < w * 0.03) right = w;
  const box = { x: left, y: top, w: right - left, h: bottom - top };
  if (box.w === w && box.h === h) return null;
  if (box.w * box.h < w * h * 0.35) return null;
  return box;
}
