import { useEffect, useState } from "react";
import type { Product, ProductCategory } from "@/lib/types";

/* ============================================================================
   The catalogue read layer.

   Two rules, both borrowed from src/lib/content.ts, which is the pattern the
   rest of the site's CMS reads follow.

   1. THE PAGE NEVER BLOCKS ON THIS. The shop and the product page render
      their own copy, their own empty state and their own terms with no
      network at all. A product list is the only thing that arrives late, and
      a failure to fetch leaves the page in its honest empty state rather than
      blanking it.

   2. SUPABASE IS IMPORTED DYNAMICALLY. App.tsx goes out of its way to keep
      the Supabase client out of the public bundle (the admin route is lazy
      for exactly that reason), and a static import here would have undone it
      for every page on the site, because these pages are not lazy. The import
      costs one extra request on two routes and saves it on the other twelve.

   Only `active` products are readable at all: the RLS policy on the table is
   `using (active = true)`, so an unpublished product cannot be fetched from a
   browser even by guessing its slug. Nothing here re-checks that, because a
   client-side check of a server-side rule is theatre.
   ========================================================================== */

/** The columns the public site reads. Matches `Product` in src/lib/types.ts.
 *  `thumbnail_alt` and `sort_order` arrived with migration 0008: the alt text
 *  the admin wrote for the cover, and the running order the shelf keeps. */
const COLUMNS =
  "id, title, slug, description, price_cents, currency, thumbnail, thumbnail_alt, file_path, active, sort_order";
/** The same read against a database that has not had 0008 applied: the
 *  0001 columns only. A select naming a missing column fails outright, so
 *  every public read tries COLUMNS first and falls back to these, with
 *  `thumbnail_alt` null and `sort_order` 0 (the shelf then runs newest first). */
const COLUMNS_0001 = "id, title, slug, description, price_cents, currency, thumbnail, file_path, active, created_at";
/** 0011: the shelf a product sits on, its episode and its free sample. */
const COLUMNS_0011 = `${COLUMNS}, category, episode, sample_path, sample_label`;

/** Widest first. A database a migration behind fails the wider read and
 *  answers the next one. Ordering is applied by the caller. */
const COLUMN_SETS = [COLUMNS_0011, COLUMNS, COLUMNS_0001];

function withDefaults(row: Product): Product {
  return {
    ...row,
    thumbnail_alt: row.thumbnail_alt ?? null,
    sort_order: row.sort_order ?? 0,
    category: row.category ?? "activity",
    episode: row.episode ?? null,
    sample_path: row.sample_path ?? null,
    sample_label: row.sample_label ?? null,
  };
}

/* ─── Categories and bundles (0011) ──────────────────────────────────────── */

/** The order the shop shows its shelves in. */
export const CATEGORIES: ProductCategory[] = ["colouring", "activity", "learning", "bundle"];

export function categoryOf(p: Product): ProductCategory {
  return p.category ?? "activity";
}

/**
 * The products a bundle unlocks, from the rows the page already has: every
 * non-bundle product of the bundle's episode, or every one for the series
 * bundle (episode null). Mirrors api/_lib/bundle.ts, which is what a purchase
 * actually snapshots; the public site only sees products on sale, so a
 * hidden product a bundle still unlocks is not listed here.
 */
export function bundleParts(bundle: Product, all: Product[]): Product[] {
  const order = (c: ProductCategory) => CATEGORIES.indexOf(c);
  return all
    .filter((p) => categoryOf(p) !== "bundle" && (bundle.episode == null || p.episode === bundle.episode))
    .sort(
      (a, b) =>
        (a.episode ?? 0) - (b.episode ?? 0) ||
        order(categoryOf(a)) - order(categoryOf(b)) ||
        (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
}

/** The public URL of a product's free sample, or null. `sample_path` is a
 *  path in the public-media bucket; a full URL is used as it is. */
export function sampleUrl(p: Product): string | null {
  const path = p.sample_path?.trim();
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  const base = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, "");
  if (!base) return null;
  return `${base}/storage/v1/object/public/public-media/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/**
 * What a purchase arrives as, read off the stored file rather than assumed.
 * The first products are episode packs, each a zip folder of PDFs; a single
 * PDF is still allowed by the bucket. Accepts a storage path or a signed URL.
 * Returns null when the name says nothing, so a caller can leave the row out.
 */
export function fileFormat(pathOrUrl: string | null | undefined): null | "zip" | "pdf" {
  if (!pathOrUrl) return null;
  let path = pathOrUrl;
  try {
    path = new URL(pathOrUrl).pathname;
  } catch {
    /* a bare storage path */
  }
  const lower = path.toLowerCase();
  return lower.endsWith(".zip") ? "zip" : lower.endsWith(".pdf") ? "pdf" : null;
}

/** The docket's "Format" value for a file: "zip of PDFs" or "PDF". */
export function formatLabel(format: null | "zip" | "pdf"): string {
  return format === "pdf" ? "PDF" : "zip of PDFs";
}

/**
 * `empty` means the shop answered and has nothing. `failed` means it did not
 * answer. Collapsing the two told visitors "Nothing on sale yet" whenever
 * Supabase was slow or down, which is a shop telling its customers it has no
 * stock on the strength of a network error.
 */
type Query<T> =
  | { state: "loading" }
  | { state: "ready"; data: T }
  | { state: "empty" }
  | { state: "failed" };

/** A euro price in the reader's own locale, from integer cents. Never a float. */
export function formatPrice(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: (currency || "eur").toUpperCase(),
  }).format(cents / 100);
}

/** Paragraphs from a plain-text description. Blank lines separate them. */
export function paragraphs(text: string | null): string[] {
  if (!text) return [];
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function useProducts(): Query<Product[]> {
  const [q, setQ] = useState<Query<Product[]>>({ state: "loading" });

  useEffect(() => {
    let live = true;
    (async () => {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) {
        if (live) setQ({ state: "empty" });
        return;
      }
      // The running order set in the admin panel first; among products that
      // were never reordered (sort_order 0), the newest stands first. The
      // 0001 columns have no sort_order, so that read orders by age only.
      let data: Product[] | null = null;
      let error: unknown = null;
      for (const cols of COLUMN_SETS) {
        let q = supabase.from("products").select(cols).eq("active", true);
        if (cols !== COLUMNS_0001) q = q.order("sort_order", { ascending: true });
        ({ data, error } = (await q.order("created_at", { ascending: false })) as { error: unknown; data: Product[] | null });
        if (!error) break;
      }
      if (!live) return;
      setQ(
        error ? { state: "failed" } : !data?.length ? { state: "empty" } : { state: "ready", data: (data as Product[]).map(withDefaults) },
      );
    })().catch(() => {
      if (live) setQ({ state: "failed" });
    });
    return () => {
      live = false;
    };
  }, []);

  return q;
}

export function useProduct(slug: string | undefined): Query<Product> {
  const [q, setQ] = useState<Query<Product>>({ state: "loading" });

  useEffect(() => {
    if (!slug) {
      setQ({ state: "empty" });
      return;
    }
    let live = true;
    setQ({ state: "loading" });
    (async () => {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) {
        if (live) setQ({ state: "empty" });
        return;
      }
      // maybeSingle, not single: a slug that matches nothing is a 404 page,
      // not an error to log.
      let data: Product | null = null;
      let error: unknown = null;
      for (const cols of COLUMN_SETS) {
        ({ data, error } = (await supabase.from("products").select(cols).eq("slug", slug).eq("active", true).maybeSingle()) as {
          error: unknown;
          data: Product | null;
        });
        if (!error) break;
      }
      if (!live) return;
      setQ(error ? { state: "failed" } : !data ? { state: "empty" } : { state: "ready", data: withDefaults(data as Product) });
    })().catch(() => {
      if (live) setQ({ state: "failed" });
    });
    return () => {
      live = false;
    };
  }, [slug]);

  return q;
}
