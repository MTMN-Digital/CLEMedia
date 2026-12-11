import { line, para, slot, spot, type Orderable, type BlockDef } from "@/lib/blockdefs";

/* Extra editable blocks for the "journal" page (Run 3). The four strands are
   categories (Journal section of the admin) and the four rules already have
   blocks, so what is added is the status rows and the published heading. */
const J = "src/pages/Journal.tsx";

export const CMS: BlockDef[] = [
  line("journal", "Masthead", "status.first.label", "Status row label: first piece", `${J}: status row`),
  line("journal", "Masthead", "status.first.value", "Status row answer: first piece", `${J}: status row`),
  line("journal", "Masthead", "status.cadence.label", "Status row label: how often", `${J}: status row`),
  line("journal", "Masthead", "status.cost.label", "Status row label: cost", `${J}: status row`),
  line("journal", "Masthead", "status.cost.value", "Status row answer: cost", `${J}: status row`),
  line("journal", "Masthead", "status.published.label", "Status row label: pieces published", `${J}: status row`),
  line("journal", "Published pieces", "published.heading", "Small heading over the published pieces, once there are some", `${J}: h2#published-h`),
  line("journal", "Published pieces", "published.loading", "Pieces published row: word shown while the count loads", `${J}: status row`),
  line("journal", "Masthead", "published.none", "Pieces published row: answer when nothing is published yet", `${J}: status row`),
  line("journal", "The four strands", "strands.preparing", "Answer beside a strand that has no pieces yet", `${J}: Contents status`),
  line("journal", "Search and sharing", "seo.title", "Page title shown in browser tabs and search results (the site name is added after it)", `${J}: Seo title`),
  para("journal", "Search and sharing", "seo.description", "Description shown under the title in search results and when the page is shared", `${J}: Seo description`),
  slot("journal", "Masthead", "slot.after-masthead", "Your own sections after the title and status rows"),
  slot("journal", "The four strands", "slot.after-strands", "Your own sections after the list of strands"),
  slot("journal", "How this journal is run", "slot.after-rules", "Your own sections at the foot of the page, after how the journal is run"),

  spot("journal", "The four strands", "spot.strand-1", "Picture at the right of the first strand", "bee"),
  spot("journal", "The four strands", "spot.strand-2", "Picture at the right of the second strand", "caterpillar"),
  spot("journal", "The four strands", "spot.strand-3", "Picture at the right of the third strand", "hen"),
  spot("journal", "The four strands", "spot.strand-4", "Picture at the right of the fourth strand", "squirrel"),
  spot("journal", "How this journal is run", "spot.rules", "Picture under why the journal exists, beside the four rules (wide screens only)", "robin"),
];

/* The published pieces and the strands may swap (Journal.tsx renders through
   <PageSections>). The masthead opens the page and the colophon closes it
   on the list's last rule, so both stay put. */
export const ORDERABLE: Orderable = {
  sections: ["Masthead", "Published pieces", "The four strands", "How this journal is run"],
  pinned: ["Masthead", "How this journal is run"],
};
