import { useLocation } from "react-router-dom";
import { usePageValues } from "@/lib/content";
import { lookCss, pageForPath } from "@/lib/pages";

/* ============================================================================
   The editor's align, width and size choices, as CSS. Mounted once in Layout.
   Needs nothing from a page beyond its data-cms-block tags: each choice is a
   rule on [data-cms-block="<key>"]. The "site" page (header, footer, forms)
   rides along on every page.

   One <style> per page id, so the admin preview can switch off the page it is
   editing and show the unsaved choices instead (see PagePreview).
   Prerender safe: the values come from the same seed on both sides, and the
   CSS goes in as raw text because React 18 escapes quotes in text children.
   ========================================================================== */

function PageLook({ page }: { page: string }) {
  const css = lookCss(usePageValues(page));
  return <style data-cms-styles={page} dangerouslySetInnerHTML={{ __html: css }} />;
}

export function CmsStyles() {
  const page = pageForPath(useLocation().pathname);
  return (
    <>
      <PageLook page="site" />
      {page !== "site" && <PageLook key={page} page={page} />}
    </>
  );
}
