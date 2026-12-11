import { spot, list, para, slot, line, type BlockDef, type Orderable } from "@/lib/blockdefs";
import { DOG_ROWS } from "./copy";

const STORY = "src/components/story/RealDogs.tsx";

/* Extra editable blocks for the "story" page, owned by this page's folder.
   blocks.ts appends them to the registry. Build them with line, para, image
   and list from @/lib/blockdefs; see .parallel/portal/CONTRACT.md, Run 3. */
export const CMS: BlockDef[] = [
  line("story", "The real Finn and Fia", "dogs.heading", "Heading over the photographs of the real dogs", `${STORY}: h2`),
  list(
    "story", "The real Finn and Fia", "dogs.rows", "Names under the two rows of photographs (first row, then second row)",
    `${STORY}: row figcaptions`, "name", [{ name: "name", label: "Name under the row", kind: "line" }], DOG_ROWS, { min: 2, max: 2 },
  ),
  line("story", "Search and sharing", "seo.title", "Page title in search results and browser tabs", "src/pages/Story.tsx: Seo title"),
  para("story", "Search and sharing", "seo.description", "Description under the page title in search results", "src/pages/Story.tsx: Seo description"),
  slot("story", "The people who build it", "slot.after-letter", "Your own sections after the first half of the letter"),
  slot("story", "Sign-off", "slot.after-signature", "Your own sections after the signature"),
  slot("story", "The real Finn and Fia", "slot.after-photographs", "Your own sections after the photographs of the real dogs"),
  para("story", "The real Finn and Fia", "dogs.note", "Note under the photographs", `${STORY}: closing note`),
  spot("story", "Where families find us", "spot.reach", "Picture in the right margin beside the paragraphs on where families find us (wide screens only)", "bee"),
  spot("story", "Sign-off", "spot.signature", "Picture beside Conor's signature", "pugs-calm"),
  spot("story", "Closing", "spot.closing", "Picture above the closing sentence at the foot of the page", "snail"),
];

/* Sections the editor may reorder (<PageSections> in src/pages/Story.tsx).
   The top of the letter and the closing line stay put. */
export const ORDERABLE: Orderable = {
  sections: ["Top of the letter", "Where families find us", "The real Finn and Fia", "The mission film", "Closing"],
  pinned: ["Top of the letter", "Closing"],
};
