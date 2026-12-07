import type { ProductCategory } from "@/lib/types";
import type { ProductRow } from "@/lib/admin";

/* The shop's shelves (migration 0011), in the order the public shop shows
   them, with the editor's names for them. */
export const CATEGORY_ORDER: ProductCategory[] = ["colouring", "activity", "learning", "bundle"];

export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  colouring: "Colouring book",
  activity: "Activity book",
  learning: "Offline learning experience",
  bundle: "Bundle",
};

export const CATEGORY_GROUP: Record<ProductCategory, string> = {
  colouring: "Colouring books",
  activity: "Activity books",
  learning: "Offline learning experiences",
  bundle: "Bundles",
};

/** "Episode 3", or "Whole series" for a bundle with no episode. */
export function episodeLabel(p: Pick<ProductRow, "episode" | "category">): string | null {
  if (p.episode != null) return `Episode ${p.episode}`;
  return p.category === "bundle" ? "Whole series" : null;
}

/**
 * What a bundle will unlock if bought now: every product that is not a
 * bundle, of the bundle's episode, or every one for the whole series. On sale
 * or hidden. Mirrors api/_lib/bundle.ts, which takes this snapshot at
 * purchase.
 */
export function bundleIncludes(episode: number | null, all: ProductRow[]): ProductRow[] {
  return all
    .filter((p) => p.category !== "bundle" && (episode == null || p.episode === episode))
    .sort(
      (a, b) =>
        (a.episode ?? 0) - (b.episode ?? 0) ||
        CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
        a.sort_order - b.sort_order,
    );
}
