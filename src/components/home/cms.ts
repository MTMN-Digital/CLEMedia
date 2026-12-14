import { spot, list, para, slot, line, type BlockDef, type Orderable } from "@/lib/blockdefs";
import { STAGES, FINDINGS, ROUTES, FEEDBACK_PANELS, AI_RECORD, BEYOND_CARDS } from "@/components/home/lists";

/* Extra editable blocks for the "home" page, owned by this page's folder.
   blocks.ts appends them to the registry. Keys already in the base table
   (hero.cta_*, thesis.*, model.heading, evidence.heading, series.*, ai.*,
   updates.*, photo and caption blocks) are not repeated here. */
const HOME = "src/pages/Home.tsx";
const DIR = "src/components/home";

export const PARTNERS_KEY = "partners.items";

export function partnerWebsite(value: string): string | null {
  const address = value.trim();
  if (!/^https?:\/\/[^\s/$.?#][^\s]*$/i.test(address)) return null;
  try {
    const url = new URL(address);
    return url.hostname && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export const CMS: BlockDef[] = [
  line("home", "Top of the page", "hero.eyebrow", "Small label, top left of the film", `${DIR}/HeroFilm.tsx: p.film-eyebrow`),
  line("home", "Top of the page", "hero.ages", "Age range beside that label", `${DIR}/HeroFilm.tsx: p.film-eyebrow span`),
  line("home", "Top of the page", "hero.note", "Short line, top right of the film", `${DIR}/HeroFilm.tsx: p.film-note`),
  line("home", "Top of the page", "hero.title", "The three big words over the film", `${DIR}/HeroFilm.tsx: h1`),
  line("home", "Top of the page", "hero.sound_on", "Film button that turns the sound on", `${DIR}/HeroFilm.tsx: sound button`),
  line("home", "Top of the page", "hero.sound_off", "Film button that turns the sound off again", `${DIR}/HeroFilm.tsx: sound button`),
  line("home", "Top of the page", "hero.cc", "Film button that shows the captions", `${DIR}/HeroFilm.tsx: CC button`),
  line("home", "Top of the page", "hero.cta_case", "Third button", `${DIR}/HeroFilm.tsx: third <Button> label`),
  list(
    "home", "Top of the page", PARTNERS_KEY, "Partners", `${HOME}: partner logos below the opening film`, "partner",
    [
      { name: "image", label: "Partner logo", kind: "image" },
      { name: "alt", label: "Partner name", kind: "line" },
      { name: "href", label: "Partner website address", kind: "line" },
    ],
    [], { min: 0, required: false },
  ),

  list(
    "home", "How an episode works", "model.stages", "The three stages beside the drawing: Watch, Play, Learn",
    `${DIR}/EpisodeRings.tsx: STAGES`, "stage",
    [
      { name: "word", label: "Stage name", kind: "line" },
      { name: "line", label: "What happens", kind: "paragraph" },
    ],
    STAGES, { min: 3, max: 3 },
  ),

  list(
    "home", "The research", "evidence.findings", "The three research figures with their papers",
    `${DIR}/Evidence.tsx: FINDINGS`, "figure",
    [
      { name: "figure", label: "Big number", kind: "line" },
      { name: "unit", label: "What it counts (minutes, hour, studies)", kind: "line", optional: true },
      { name: "body", label: "What the research found", kind: "paragraph" },
      { name: "source", label: "Paper or body it comes from, with year", kind: "line" },
      { name: "href", label: "Web address of the paper", kind: "line" },
    ],
    FINDINGS, { min: 1, max: 6 },
  ),
  para("home", "The research", "evidence.note", "Sentence under the three figures", `${DIR}/Evidence.tsx: p after the figures`),
  para("home", "The research", "evidence.caption", "Small caption at the foot of the garden band", `${HOME}: p.font-mono under Evidence`),

  line("home", "Feedback", "feedback.heading", "Headline", `${DIR}/Feedback.tsx: h2`),
  list(
    "home", "Feedback", "feedback.panels", "The two notes shown until quotations are added",
    `${DIR}/Feedback.tsx: empty-state panels`, "note",
    [
      { name: "label", label: "Small label", kind: "line" },
      { name: "body", label: "Text", kind: "paragraph" },
    ],
    FEEDBACK_PANELS, { min: 1, max: 2 },
  ),
  para("home", "Feedback", "feedback.note", "Sentence under the two notes", `${DIR}/Feedback.tsx: p.lg:col-span-2`),

  line("home", "Beyond the screen", "beyond.heading", "Large headline", `${DIR}/BeyondScreen.tsx: h2`),
  para("home", "Beyond the screen", "beyond.lead", "Sentence under the headline", `${DIR}/BeyondScreen.tsx: font-display p`),
  list(
    "home", "Beyond the screen", "beyond.cards", "The two cards: at home and in the classroom",
    `${DIR}/BeyondScreen.tsx: two cards`, "card",
    [
      { name: "tab", label: "Tab on the top edge", kind: "line" },
      { name: "title", label: "Card heading", kind: "line" },
      { name: "body", label: "Text", kind: "paragraph" },
      { name: "link", label: "Link words", kind: "line" },
    ],
    BEYOND_CARDS, { min: 1, max: 4 },
  ),

  line("home", "Who checks it", "callsheet.heading", "Headline above the film strip of five steps", `${DIR}/CallSheet.tsx: h2`),
  line("home", "Who checks it", "callsheet.link", "Link under the film strip", `${DIR}/CallSheet.tsx: TextLink`),

  line("home", "How we use AI", "ai.tab", "Tab on the top edge of the card", `${HOME}: span.card-tab`),
  list(
    "home", "How we use AI", "ai.record", "The three facts in the card beside the quote",
    `${HOME}: dl in the position card`, "fact",
    [
      { name: "label", label: "Small label", kind: "line" },
      { name: "text", label: "Text", kind: "paragraph" },
    ],
    AI_RECORD, { min: 1, max: 5 },
  ),

  line("home", "Updates sign-up", "updates.cta", "Sign-up button", `${HOME}: NotifyForm cta`),
  para("home", "Updates sign-up", "updates.done", "Message shown after someone signs up", `${HOME}: NotifyForm done`),

  line("home", "Search and sharing", "seo.title", "Page title in search results and browser tabs", `${HOME}: Seo title`),
  para("home", "Search and sharing", "seo.description", "Description under the title in search results", `${HOME}: Seo description`),

  line("home", "Get in touch", "touch.heading", "Headline", `${DIR}/GetInTouch.tsx: h2`),
  list(
    "home", "Get in touch", "touch.routes", "The people who might get in touch (first one is shown largest)",
    `${DIR}/GetInTouch.tsx: ROUTES`, "route",
    [
      { name: "who", label: "Who they are", kind: "line" },
      { name: "line", label: "When to get in touch", kind: "paragraph" },
    ],
    ROUTES, { min: 1, max: 5 },
  ),

  line("home", "The series", "slates.watch", "Link words at the foot of a released episode", `${DIR}/EpisodeSlate.tsx: last p`),
  line("home", "The series", "slates.guidance", "Small label before the guidance credit", `${DIR}/EpisodeSlate.tsx: dt`),
  line("home", "The series", "slates.passed_by", "Small label before the reviewer credit", `${DIR}/EpisodeSlate.tsx: dt`),
  line("home", "The series", "slates.ep", "Short word before each episode number on the film strip", `${DIR}/EpisodeSlate.tsx: EP label`),
  line("home", "The series", "slates.show", "Show name printed along the foot of each episode picture", `${DIR}/EpisodeSlate.tsx: slate strip`),
  line("home", "The series", "filmstrip.count_word", "Word after the number of episodes above the film strip", `${DIR}/FilmStrip.tsx: count`),
  line("home", "The series", "filmstrip.edge_long", "Film edge print on wide screens", `${DIR}/FilmStrip.tsx: edge print`),
  line("home", "The series", "filmstrip.edge_short", "Film edge print on phones", `${DIR}/FilmStrip.tsx: edge print`),
  line("home", "The series", "filmstrip.hint", "Hint along the foot of the film strip", `${DIR}/FilmStrip.tsx: edge print`),

  spot("home", "Beyond the screen", "spot.beyond", "Picture beside the 'An online and offline balance' headline (wide screens only)", "frog-leap"),
  spot("home", "How we use AI", "spot.ai", "Picture beside the 'AI is a production tool' headline (wide screens only)", "robin"),
  spot("home", "Get in touch", "spot.touch", "Picture under 'Broadcasters and platforms' near the foot of the page (wide screens only)", "pugs-calm"),

  slot("home", "Top of the page", "slot.after-hero", "Your own sections after the film at the top"),
  slot("home", "How an episode works", "slot.after-model", "Your own sections after the three stages"),
  slot("home", "Feedback", "slot.after-feedback", "Your own sections after the feedback notes"),
  slot("home", "The series", "slot.after-series", "Your own sections after the episodes"),
  slot("home", "Who checks it", "slot.after-people", "Your own sections after the five-step film strip"),
  slot("home", "Get in touch", "slot.after-touch", "Your own sections before the sign-up at the foot of the page"),
];

/* The sections the editor can move, in the order the page runs (Home.tsx,
   <PageSections>). The film at the top and the sign-up band that closes the
   page stay put. "Photos" is not a place on the page: the meadow frame moves
   with "The series" and the snail frame with "How we use AI". */
export const ORDERABLE: Orderable = {
  sections: [
    "Top of the page",
    "What we believe",
    "How an episode works",
    "The research",
    "Feedback",
    "The series",
    "Beyond the screen",
    "Who checks it",
    "How we use AI",
    "Get in touch",
    "Updates sign-up",
  ],
  pinned: ["Top of the page", "Updates sign-up"],
};
