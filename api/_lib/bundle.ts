import type { SupabaseClient } from "@supabase/supabase-js";

/* ============================================================================
   Bundles (migration 0011).

   A bundle is a product with category 'bundle' and its own price. It sells no
   file of its own: it unlocks the files of the products it includes.

   - Per-episode bundle (episode set): every non-bundle product of that
     episode, on sale or hidden.
   - Whole-series bundle (episode null): every non-bundle product.

   The webhook works this list out ONCE, at purchase, and stores the ids on
   orders.includes. The download reads that snapshot, never the catalogue, so
   a product added, removed or re-filed later never changes what an earlier
   buyer gets.
   ========================================================================== */

export const CATEGORY_ORDER = ["colouring", "activity", "learning"] as const;

export interface IncludedProduct {
  sort_order: number | null;
  category: string;
  id: string;
  episode: number | null;
  title: string;
}

/** Episode first, then colouring, activity, learning, then running order. */
export function sortIncluded<T extends IncludedProduct>(rows: T[]): T[] {
  const cat = (c: string) => {
    const i = CATEGORY_ORDER.indexOf(c as (typeof CATEGORY_ORDER)[number]);
    return i === -1 ? CATEGORY_ORDER.length : i;
  };
  return [...rows].sort(
    (a, b) =>
      (a.episode ?? 0) - (b.episode ?? 0) ||
      cat(a.category) - cat(b.category) ||
      (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
      a.title.localeCompare(b.title),
  );
}

/** The products a bundle includes right now, in display order. Throws on a
 *  database error, so the webhook answers 500 and Stripe retries. */
export async function bundleIncludes(
  supabase: SupabaseClient,
  bundle: { episode: number | null },
): Promise<IncludedProduct[]> {
  let q = supabase.from("products").select("id, title, category, episode, sort_order").neq("category", "bundle");
  if (bundle.episode != null) q = q.eq("episode", bundle.episode);
  const { data, error } = await q;
  if (error) throw error;
  return sortIncluded((data ?? []) as IncludedProduct[]);
}
