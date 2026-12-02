import { useLocation } from "react-router-dom";
import { useSectionHidden, useBlock } from "@/lib/content";
import { COPY } from "./copy";

/* The editable wording shared by every page (page id "site"). Hidden blocks
   come back as an empty string, so callers render nothing for them. */

export function useSite(key: string): string {
  return useBlock("site", key, COPY[key]);
}

/** Several keys at once, in a fixed order. `keys` must be a module-level
 *  constant so the hook count never changes between renders. */
export function useSiteSet(keys: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of keys) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    out[k] = useBlock("site", k, COPY[k]);
  }
  return out;
}

export function useSiteSectionHidden(section: string): boolean {
  return useSectionHidden("site", section);
}

/** `data-cms-block` for a site block, only on "/" where the admin previews
 *  the whole site. Elsewhere the tag would point other pages' editors at a
 *  block that is not theirs. */
export function useSiteTag(): (key: string) => { "data-cms-block"?: string } {
  const { pathname } = useLocation();
  return (key) => (pathname === "/" ? { "data-cms-block": key } : {});
}
