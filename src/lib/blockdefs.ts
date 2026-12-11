import type { AssetKey } from "@/lib/brand";
import type { LineArtName } from "@/components/LineArt";

/* ============================================================================
   Block types and the builders page registries use. Split out of blocks.ts
   so each page's own cms.ts can build its blocks without a circular import:
   blocks.ts imports every cms.ts, and cms.ts imports only this file.
   ========================================================================== */

export type PageId =
  | "app"
  | "case-study"
  | "terms"
  | "story"
  | "privacy"
  | "contact"
  | "home"
  | "cookies"
  | "ethical-ai"
  | "site"
  | "journal"
  | "team"
  | "shop"
  | "media"
  | "404";

/** line: one line of plain text. paragraph: several lines; for `multi`
 *  blocks, paragraphs are separated by a blank line. image: { url, alt }. */
export type BlockKind = "line" | "paragraph" | "list" | "image";

/** Which shard wires a page's blocks into the page component. */
export type WiredBy = "media-app-links" | "cms-wiring" | "shop";

export interface BlockDef {
  page: PageId;
  key: string;
  /** What the editor sees. Plain words: where it is on the page and what it is. */
  label: string;
  kind: BlockKind;
  /** Can never be saved empty. Every text block is required; images are not. */
  required: boolean;
  /** Group heading in the editor, in page order. */
  section: string;
  /** The accent clause is written between *stars*. */
  emphasis?: boolean;
  /** Several paragraphs, separated by a blank line (splitParagraphs()). */
  multi?: boolean;
  /** Image blocks: the bundled asset that shows until an upload replaces it. */
  asset?: AssetKey;
  /** Where the default lives, for the wiring shard. Not shown to editors. */
  source: string;
  /** List blocks: the fields every item has, in the order the editor shows them. */
  fields?: ListField[];
  /** List blocks: the page's own items, the default until a list is saved. */
  items?: ListItem[];
  /** List blocks: what one item is called, for "Add a question". Lower case. */
  itemLabel?: string;
  /** List blocks: fewest and most items allowed (default 1 and 30). */
  min?: number;
  max?: number;
  /** A place where the editor adds their own sections (text, pictures,
   *  galleries). Built with slot(); rendered by <CmsSlot />. */
  slot?: boolean;
  /** Text blocks: the hard limit in characters. By default it is worked out
   *  from the original wording (lengthRule in blocks.ts); set it when a spot
   *  is tighter or roomier than its original wording suggests. */
  maxLength?: number;
  /** Text blocks: a short label (button, tag, number, eyebrow) with a strict
   *  limit. Worked out from the original wording unless set. */
  lock?: boolean;
  /** Picture spots (spot()): the drawing shown until a picture is uploaded. */
  art?: LineArtName;
  /** Swappable files (file()): the original file's thumbnail, as a path. */
  src?: string;
}

/** One field of a list item. `line` is one line, `paragraph` several,
 *  `image` an uploaded picture's URL, `choice` one of `options`, `gallery`
 *  a JSON array of { url, alt } (see parseGallery). */
export interface ListField {
  name: string;
  label: string;
  kind: "gallery" | "line" | "image" | "choice" | "paragraph";
  /** Can be left empty. Fields are required unless this is set. */
  optional?: boolean;
  /** choice fields: the options, first is the default. */
  options?: { value: string; label: string }[];
  /** Only shown (and only required) when the item's `type` field is one of these. */
  when?: string[];
  /** Text fields: hard limit in characters (default from the page's own items). */
  maxLength?: number;
  /** Text fields: a short label with a strict limit (default: worked out). */
  lock?: boolean;
}

/** A gallery field's pictures. Never throws: bad data is an empty gallery. */
export function parseGallery(v: string | undefined): { url: string; alt: string }[] {
  try {
    const a = JSON.parse(v || "[]");
    return Array.isArray(a) ? a.filter((x) => x && typeof x.url === "string").map((x) => ({ url: x.url, alt: String(x.alt ?? "") })) : [];
  } catch {
    return [];
  }
}

/** The fields of an editor-built section, shared by every slot. */
export const SLOT_FIELDS: ListField[] = [
  {
    name: "type",
    label: "What kind of section",
    kind: "choice",
    options: [
      { value: "text", label: "Words" },
      { value: "image", label: "Picture" },
      { value: "split", label: "Picture and words" },
      { value: "wrap-left", label: "Words round a picture, left" },
      { value: "wrap-right", label: "Words round a picture, right" },
      { value: "gallery", label: "Gallery" },
    ],
  },
  { name: "heading", label: "Heading", kind: "line", optional: true, when: ["text", "split", "wrap-left", "wrap-right", "gallery"] },
  { name: "body", label: "Words", kind: "paragraph", when: ["text", "split", "wrap-left", "wrap-right"] },
  { name: "image", label: "Picture", kind: "image", when: ["image", "split", "wrap-left", "wrap-right"] },
  { name: "alt", label: "Describe the picture for people who can't see it", kind: "line", when: ["image", "split", "wrap-left", "wrap-right"] },
  { name: "caption", label: "Caption under the picture", kind: "line", optional: true, when: ["image", "split", "wrap-left", "wrap-right", "gallery"] },
  { name: "gallery", label: "Pictures", kind: "gallery", when: ["gallery"] },
];

/** One item of a list block: field name to text. */
export type ListItem = Record<string, string>;

export interface PageDef {
  id: PageId;
  label: string;
  /** The public route, for "View the page". */
  path: string;
  wiredBy: WiredBy;
}

/* ─── Builders ─── */

export const line = (page: PageId, section: string, key: string, label: string, source: string, extra: Partial<BlockDef> = {}): BlockDef => ({
  page, key, label, kind: "line", required: true, section, source, ...extra,
});
export const para = (page: PageId, section: string, key: string, label: string, source: string, extra: Partial<BlockDef> = {}): BlockDef => ({
  page, key, label, kind: "paragraph", required: true, section, source, ...extra,
});
export const image = (page: PageId, section: string, key: string, label: string, asset: AssetKey, source: string): BlockDef => ({
  page, key, label, kind: "image", required: false, section, asset, source,
});
/** An editable list: add, remove and reorder items, each with the same fields. */
export const list = (
  page: PageId,
  section: string,
  key: string,
  label: string,
  source: string,
  itemLabel: string,
  fields: ListField[],
  items: ListItem[],
  extra: Partial<BlockDef> = {},
): BlockDef => ({ page, key, label, kind: "list", required: true, section, source, itemLabel, fields, items, ...extra });

/** A spot on the page where the editor can add their own sections. Empty
 *  until they do, so the page looks exactly as before. */
export const slot = (page: PageId, section: string, key: string, label: string): BlockDef => ({
  page, key, label, kind: "list", required: false, section, source: "src/components/CmsSlot.tsx",
  itemLabel: "section", fields: SLOT_FIELDS, items: [], min: 0, max: 8, slot: true,
});

/** A picture spot: one of the show's drawings until the editor uploads a
 *  picture for it. Rendered by <ArtSpot page k art />. */
export const spot = (page: PageId, section: string, key: string, label: string, art: LineArtName): BlockDef => ({
  page, key, label, kind: "image", required: false, section, art, source: "src/components/ArtSpot.tsx",
});

/** A file the editor can swap for their own upload, such as a press kit
 *  download. `src` is the original's thumbnail. */
export const file = (page: PageId, section: string, key: string, label: string, src: string): BlockDef => ({
  page, key, label, kind: "image", required: false, section, src, source: "src/components/media/ContactSheet.tsx",
});

/** How the admin names a drawing: "a drawing of a robin". */
export function artLabel(art: LineArtName): string {
  const names: Partial<Record<LineArtName, string>> = {
    "bird-branch": "a bird on a branch",
    "bird-flying": "a bird flying",
    "frog-leap": "a frog leaping",
    "pug-flower": "a pug with a flower",
    "pugs-calm": "two pugs resting",
    "pugs-feather": "two pugs with a feather",
    daisies: "daisies",
    flowers: "flowers",
  };
  return `a drawing of ${names[art] ?? `a ${art}`}`;
}

/** A page whose sections the editor may reorder (<PageSections>). Export it
 *  from the page's cms.ts as ORDERABLE. `sections`: the ids passed to
 *  PageSections, in their designed order. `pinned`: ids that never move. */
export interface Orderable {
  sections: string[];
  pinned?: string[];
}
