import { useEffect, useState } from "react";
import { ASSETS, type AssetKey } from "@/lib/brand";
import { splitParagraphs } from "@/lib/content";
import { ADVISORS, TEAM, type Member } from "./people";

/* ============================================================================
   The team as the public site should render it.

   SAME RULE AS useBlock in src/lib/content.ts. The bundled TEAM and ADVISORS
   render first, with no request and no loading state, so the page is complete
   before supabase-js has even been fetched. Visible rows from `people` replace
   them once they arrive. An empty table, a failed request or no Supabase at
   all keeps the bundled lists, so the site can never show nobody because the
   database was down or had not been filled in yet.

   WHY THE WHOLE LIST IS REPLACED, not merged by name. Once Conor has imported
   the team into the panel the rows are his to edit, hide, reorder and add
   to, and a merge would resurrect anyone he had removed. The import copies
   every bundled person over in one click, so there is no state in which the
   table is half the team.

   The Supabase client is imported dynamically for the reason data.ts in the
   journal gives: a static import here would put it in front of every visitor.
   ========================================================================== */

interface Lists {
  experts: Member[];
  advisors: Member[];
  team: Member[];
}

/* No bundled experts: the section stays off the page until Conor adds one. */
const BUNDLED: Lists = { team: TEAM, advisors: ADVISORS, experts: [] };

/** Named rather than `*`, so a column added for the admin never lands in the
 *  public bundle by accident. */
const COLS = "name,role,bio,photo,photo_alt,type,sort_order,phases,asset_key,website";
/** The 0001 columns, for a database 0008 has not reached yet. A select that
 *  names a missing column fails outright, so the read retries with these and
 *  takes the three 0008 fields (phases, photo_alt, asset_key) from the bundled
 *  person of the same name, or leaves them empty for someone new. */
const COLS_0001 = "name,role,bio,photo,type,sort_order";
const BUNDLED_BY_NAME = new Map([...TEAM, ...ADVISORS].map((m) => [m.name.trim().toLowerCase(), m]));

function fill(r: Partial<Row> & Omit<Row, "photo_alt" | "phases" | "asset_key">): Row {
  const b = BUNDLED_BY_NAME.get(r.name.trim().toLowerCase());
  return {
    ...r,
    asset_key: r.asset_key !== undefined ? r.asset_key : (b?.asset ?? null),
    phases: r.phases !== undefined ? r.phases : (b?.phases ?? []),
    photo_alt: r.photo_alt !== undefined ? r.photo_alt : null,
  };
}

interface Row {
  asset_key: string | null;
  phases: number[] | null;
  website?: string | null;
  role: string;
  photo_alt: string | null;
  bio: string | null;
  name: string;
  sort_order: number;
  type: "expert" | "team" | "advisor";
  photo: string | null;
}

function toMember(r: Row): Member {
  /* The bundled portrait is only trusted when it is a key brand.ts knows,
     so a mistyped asset_key can never crash Figure. */
  const asset = r.asset_key && r.asset_key in ASSETS ? (r.asset_key as AssetKey) : undefined;
  return {
    name: r.name,
    role: r.role,
    asset,
    /* Bios pasted from a chat tool carry **bold** markers; the site never shows them. */
    bio: splitParagraphs((r.bio ?? "").replace(/\*\*/g, "")),
    phases: (r.phases ?? []).map(Number).filter((n) => n >= 1 && n <= 5),
    photo: r.photo ? { url: r.photo, alt: r.photo_alt ?? "" } : null,
    website: r.website ?? null,
  };
}

let cache: Lists | null = null;
let inflight: Promise<Lists> | null = null;
/* Bumped by invalidateTeam, so a load already under way when a save lands
   cannot write the old lists back into the cache. */
let generation = 0;

async function load(): Promise<Lists> {
  if (cache) return cache;
  if (inflight) return inflight;
  const gen = generation;
  const pending = (inflight = (async (): Promise<Lists> => {
    try {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) return BUNDLED;
      /* RLS already hides rows with visible = false; the filter here is belt
         and braces, not the boundary. */
      let { data, error }: { error: unknown; data: Parameters<typeof fill>[0][] | null } = await supabase
        .from("people")
        .select(COLS)
        .eq("visible", true)
        .order("sort_order")
        .order("name");
      if (error) {
        ({ data, error } = await supabase
          .from("people")
          .select(COLS_0001)
          .eq("visible", true)
          .order("sort_order")
          .order("name"));
      }
      if (error || !data || data.length === 0) return BUNDLED;
      const rows = data.map(fill);
      const experts = rows.filter((r) => r.type === "expert").map(toMember);
      /* Experts are added on their own, so a table holding only experts must
         not empty the team: team and advisers stay bundled until imported. */
      const own = rows.filter((r) => r.type !== "expert");
      if (own.length === 0) return { ...BUNDLED, experts };
      return {
        team: own.filter((r) => r.type === "team").map(toMember),
        advisors: own.filter((r) => r.type === "advisor").map(toMember),
        experts,
      };
    } catch {
      return BUNDLED;
    }
  })());
  const result = await pending;
  if (gen === generation) {
    cache = result;
    inflight = null;
  }
  return result;
}

/** Forget the cached team so the next mount refetches. The admin panel calls
 *  this after every save, so "View site" in the same tab shows the change. */
export function invalidateTeam() {
  cache = null;
  inflight = null;
  generation += 1;
}

/** Every consumer calls `const { team, advisors } = useTeam();` inside its
 *  component. The signature is frozen by the admin contract. */
export function useTeam(): Lists {
  const [lists, setLists] = useState<Lists>(() => cache ?? BUNDLED);

  useEffect(() => {
    let live = true;
    load().then((l) => {
      if (live) setLists(l);
    });
    return () => {
      live = false;
    };
  }, []);

  return lists;
}
