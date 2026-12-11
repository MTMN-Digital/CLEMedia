import type { PageId } from "@/lib/blockdefs";
import type { BlockLook, BlockValue } from "@/lib/types";

/* ============================================================================
   Public helpers for the Run 6 editor choices. Safe for every page and for
   the prerender (no window, no CSS.escape): PAGES in blocks.ts is admin only.

   - pageForPath: which CMS page id a route shows.
   - lookCss: the CSS for the align, width and size an editor chose per block,
     targeting the element the page tagged with data-cms-block.
   - resolveOrder: the order of a page's sections, from the saved layout.order.
   ========================================================================== */

const ROUTES: [prefix: string, page: PageId][] = [
  ["/story", "story"],
  ["/team", "team"],
  ["/ethical-ai", "ethical-ai"],
  ["/case-study", "case-study"],
  ["/journal", "journal"],
  ["/app", "app"],
  ["/media", "media"],
  ["/shop", "shop"],
  ["/download", "shop"],
  ["/contact", "contact"],
  ["/privacy", "privacy"],
  ["/terms", "terms"],
  ["/cookies", "cookies"],
];

/** The CMS page a public path shows. Unknown paths are the 404 page. */
export function pageForPath(path: string): PageId {
  const p = path.replace(/\/+$/, "") || "/";
  if (p === "/") return "home";
  for (const [prefix, page] of ROUTES) if (p === prefix || p.startsWith(`${prefix}/`)) return page;
  return "404";
}

/* An attribute value inside double quotes needs only \ and " escaped; < is
   escaped too so a key can never close the <style> element it sits in. */
const esc = (k: string) => k.replace(/[\\"]/g, "\\$&").replace(/</g, "\\3c ").replace(/[\n\r\f]/g, " ");

const ALIGN = {
  left: "text-align:left;margin-left:0;margin-right:auto",
  center: "text-align:center;margin-left:auto;margin-right:auto",
  right: "text-align:right;margin-left:auto;margin-right:0",
};
/* zoom rescales the type and reflows the lines, whatever size the page set. */
const SIZE = { smaller: "zoom:0.87", larger: "zoom:1.15" };

/** The declarations for one block's choices, or "" when it is as designed. */
export function lookDecls(look: BlockLook, text = ""): string {
  const out: string[] = [];
  if (look.align && ALIGN[look.align]) out.push(ALIGN[look.align]);
  if (look.width === "narrow") out.push(`max-width:min(100%,${text.length > 120 ? 46 : 24}ch)`);
  if (look.width === "wide") out.push("max-width:none");
  if (look.size && SIZE[look.size]) out.push(SIZE[look.size]);
  return out.join(";");
}

/** CSS for every block on a page that has a choice set. `scope` goes in
 *  front of each selector (the admin preview uses it to win over the page). */
const PIC_ALIGN = {
  left: "margin-left:0;margin-right:auto;justify-self:start",
  center: "margin-left:auto;margin-right:auto;justify-self:center",
  right: "margin-left:auto;margin-right:0;justify-self:end",
};
const PIC_SIZE = { smaller: "zoom:0.75", larger: "zoom:1.35" };

/** A picture's choices. The tag may sit on the <img> or on a box around it. */
function pictureCss(key: string, v: BlockLook, scope: string): string {
  const box = `${scope}[data-cms-block="${esc(key)}"]`;
  const img = `${box} img,${scope}img[data-cms-block="${esc(key)}"]`;
  let css = "";
  const decls = [v.align && PIC_ALIGN[v.align], v.size && PIC_SIZE[v.size]].filter(Boolean).join(";");
  if (decls) css += `${box}{${decls}}`;
  if (v.crop === "top") css += `${img}{object-position:50% 10%!important}`;
  if (v.crop === "bottom") css += `${img}{object-position:50% 90%!important}`;
  if (v.crop === "whole") css += `${box}{aspect-ratio:auto!important;height:auto!important}${img}{object-fit:contain!important;height:auto!important;aspect-ratio:auto!important}`;
  return css;
}

export function lookCss(values: Record<string, BlockValue | BlockLook | undefined>, scope = ""): string {
  let css = "";
  for (const [key, v] of Object.entries(values)) {
    if (!v || key.startsWith("section:")) continue;
    if ((v as BlockValue).url) {
      css += pictureCss(key, v, scope);
      continue;
    }
    const decls = lookDecls(v, (v as BlockValue).text ?? "");
    if (decls) css += `${scope}[data-cms-block="${esc(key)}"]{${decls}}`;
  }
  return css;
}

/** One section of an orderable page. `pinned` never moves. */
export interface SectionSlot {
  pinned?: boolean;
  id: string;
}

/**
 * The order to show a page's sections in. `saved` is the editor's order (ids
 * from layout.order); ids it does not know are dropped, and sections it does
 * not mention (new since the save) go back in after the section they follow
 * by default. Pinned sections keep their own place whatever was saved.
 */
export function resolveOrder(defaults: SectionSlot[], saved: string[]): string[] {
  const movable = defaults.filter((s) => !s.pinned).map((s) => s.id);
  const order = saved.filter((id, i) => movable.includes(id) && saved.indexOf(id) === i);
  movable.forEach((id, i) => {
    if (order.includes(id)) return;
    const before = movable.slice(0, i).reverse().find((p) => order.includes(p));
    order.splice(before ? order.indexOf(before) + 1 : 0, 0, id);
  });
  let n = 0;
  return defaults.map((s) => (s.pinned ? s.id : order[n++]));
}
