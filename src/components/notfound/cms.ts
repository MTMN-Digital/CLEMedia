import { type BlockDef, slot, list, spot, line } from "@/lib/blockdefs";
import { ROUTE_ITEMS } from "@/components/notfound/lists";

/* Extra editable blocks for the "404" page (Run 3). */
const NF = "src/pages/NotFound.tsx";

export const CMS: BlockDef[] = [
  /* Run 6: picture spot, a drawing until a picture is uploaded. */
  spot("404", "Top of the page", "spot.notice", "Picture under the 'That page has wandered off' notice (wider screens only)", "snail"),
  line("404", "Search and sharing", "seo.title", "Page title shown in the browser tab (the site name is added after it)", `${NF}: Seo title`),
  line("404", "Search and sharing", "seo.description", "Description for the page (it is never listed in search results)", `${NF}: Seo description`),
  line("404", "The reel", "frame.number", "Small number in the corner of the empty film frame", `${NF}: MissingFrame number`),
  slot("404", "The routes back", "slot.after-routes", "Your own sections below the ways back"),
  line("404", "The reel", "frame.label", "Small label inside the empty film frame", `${NF}: MissingFrame label`),
  list(
    "404", "The routes back", "routes.items", "The ways back from the page, one line each", `${NF}: ROUTE_ITEMS`,
    "way back",
    [
      { name: "title", label: "Where it goes", kind: "line" },
      { name: "line", label: "What is there", kind: "line" },
    ],
    ROUTE_ITEMS,
    { min: 1, max: 6 },
  ),
];
