import { spot, list, para, slot, line, type BlockDef, type Orderable } from "@/lib/blockdefs";
import { PAGE_CAPTIONS } from "./LearnMaterial";
import { WALLS, PLAY_ITEMS, GAMES, LEARN_ITEMS, WATCH_ITEMS } from "./items";

/* Extra editable blocks for the "app" page, owned by this page's folder.
   blocks.ts appends them to the registry. Defaults live in AppPage.tsx (COPY)
   and items.ts. See .parallel/portal/CONTRACT.md, Run 3. */
const APP = "src/pages/AppPage.tsx";
const FEATURE_FIELDS = [
  { name: "title", label: "Feature name", kind: "line" as const },
  { name: "body", label: "What it means", kind: "paragraph" as const },
];

export const CMS: BlockDef[] = [
  line("app", "Top of the page", "device.credit", "Small note under the drawn tablet (shows until a real screenshot is uploaded)", `${APP}: drawn-from-plan note`),

  line("app", "Status", "status.label_status", "Status table: the first row's label", `${APP}: FactRows label`),
  line("app", "Status", "status.label_holds", "Status table: the second row's label", `${APP}: FactRows label`),
  line("app", "Status", "status.label_for", "Status table: the third row's label", `${APP}: FactRows label`),
  line("app", "Status", "status.label_stores", "Status table: the fourth row's label", `${APP}: FactRows label`),
  line("app", "Status", "status.stores_empty", "Status table: what the stores row says until the store links are added", `${APP}: FactRows stores`),
  line("app", "Status", "status.label_until", "Status table: the last row's label", `${APP}: FactRows label`),
  line("app", "Status", "until.lead", "Status table, last row: the words before the 'listed below' link", `${APP}: Until then row`),
  line("app", "Status", "until.link", "Status table, last row: the link down to the episodes", `${APP}: Until then row`),
  line("app", "Status", "until.notify", "Status table, last row: the link down to the email sign-up", `${APP}: Until then row`),

  line("app", "What is in it", "watch.title", "Watch: the stage name (also the tab and the drawn tablet's footer)", `${APP}: StageLabel watch`),
  para("app", "What is in it", "watch.line", "Watch: the sentence under the stage name (also under the tab)", `${APP}: StageLabel watch`),
  line("app", "What is in it", "play.title", "Play: the stage name (also the tab and the drawn tablet's footer)", `${APP}: StageLabel play`),
  para("app", "What is in it", "play.line", "Play: the sentence under the stage name (also under the tab)", `${APP}: StageLabel play`),
  line("app", "What is in it", "learn.title", "Learn: the stage name (also the tab and the drawn tablet's footer)", `${APP}: StageLabel learn`),
  para("app", "What is in it", "learn.line", "Learn: the sentence under the stage name (also under the tab)", `${APP}: StageLabel learn`),
  list("app", "What is in it", "watch.items", "Watch: what the app does for watching (list beside the episode tiles)", `${APP}: StageLabel watch`, "feature", FEATURE_FIELDS, WATCH_ITEMS, { max: 4 }),
  list("app", "What is in it", "play.items", "Play: what the app does for playing (list beside the games)", `${APP}: StageLabel play`, "feature", FEATURE_FIELDS, PLAY_ITEMS, { max: 4 }),
  list("app", "What is in it", "learn.items", "Learn: what the app does for learning (list beside the books)", `${APP}: StageLabel learn`, "feature", FEATURE_FIELDS, LEARN_ITEMS, { max: 5 }),
  list("app", "What is in it", "play.games", "The planned games and activities, one per line", `${APP}: Play row games`, "game or activity", [{ name: "name", label: "Game or activity", kind: "line" }], GAMES, { max: 16 }),

  para("app", "What is in it", "learn.books", "Learn: the sentence about the books under the three covers", `${APP}: LearnMaterial books statement`),
  line("app", "What is in it", "learn.credit", "Learn: the illustrator credit under the three covers", `${APP}: LearnMaterial books credit`),
  line("app", "What is in it", "learn.covers_caption", "Learn: the words before the books credit, under the three covers", `${APP}: LearnMaterial covers caption`),
  list("app", "What is in it", "learn.captions", "Learn: captions under the three sample pages, in page order", `${APP}: LearnMaterial pages`, "caption", [{ name: "caption", label: "Caption", kind: "line" }], PAGE_CAPTIONS, { min: 3, max: 3 }),

  list("app", "What it will not do", "walls.items", "The things the app will not do (label and sentence)", `${APP}: WALLS`, "promise", [
    { name: "label", label: "Short label", kind: "line" },
    { name: "line", label: "Sentence", kind: "paragraph" },
  ], WALLS, { max: 6 }),

  line("app", "Who checks it", "check.link", "Link text under the review sentence", `${APP}: review link`),

  line("app", "Closing", "close.shop", "Closing link to the shop", `${APP}: closing links`),
  line("app", "Closing", "close.show", "Closing link to the show's own site", `${APP}: closing links`),

  line("app", "Top of the page", "tablet.name", "Drawn tablet: the app name in its top bar", `${APP}: tablet top bar`),
  line("app", "Top of the page", "tablet.grownups", "Drawn tablet: the Grown-ups button in its top bar", `${APP}: tablet top bar`),
  line("app", "Top of the page", "tablet.watch_heading", "Drawn tablet, Watch screen: heading", `${APP}: tablet Watch screen`),
  line("app", "Top of the page", "tablet.watch_line", "Drawn tablet, Watch screen: line under the heading", `${APP}: tablet Watch screen`),
  line("app", "Top of the page", "tablet.play_heading", "Drawn tablet, Play screen: heading", `${APP}: tablet Play screen`),
  line("app", "Top of the page", "tablet.play_line", "Drawn tablet, Play screen: line under the heading", `${APP}: tablet Play screen`),
  line("app", "Top of the page", "tablet.play_finished", "Drawn tablet, Play screen: the word beside the tick under the episode", `${APP}: tablet Play screen`),
  line("app", "Top of the page", "tablet.play_start", "Drawn tablet, Play screen: the big round button (keep it short)", `${APP}: tablet Play screen`),
  line("app", "Top of the page", "tablet.learn_heading", "Drawn tablet, Learn screen: heading", `${APP}: tablet Learn screen`),
  line("app", "Top of the page", "tablet.learn_line", "Drawn tablet, Learn screen: line under the heading (the episode title goes where it says {episode})", `${APP}: tablet Learn screen`),
  line("app", "Top of the page", "tablet.learn_print", "Drawn tablet, Learn screen: the Print button (keep it short)", `${APP}: tablet Learn screen`),
  para("app", "Top of the page", "tablet.learn_note", "Drawn tablet, Learn screen: small note under the Print button", `${APP}: tablet Learn screen`),
  line("app", "Top of the page", "tablet.sheet_colour", "Drawn tablet, Learn screen: name under the first sheet (keep it short)", `${APP}: tablet Learn screen`),
  line("app", "Top of the page", "tablet.sheet_activity", "Drawn tablet, Learn screen: name under the second sheet (keep it short)", `${APP}: tablet Learn screen`),
  line("app", "Top of the page", "tablet.sheet_puzzle", "Drawn tablet, Learn screen: name under the third sheet (keep it short)", `${APP}: tablet Learn screen`),

  line("app", "Status", "status.available", "Status table: the first row's answer once the app is out", `${APP}: FactRows status`),
  line("app", "Status", "status.in_development", "Status table: the first row's answer while the app is being built", `${APP}: FactRows status`),

  line("app", "Hear when it lands", "next.cta", "Sign-up button (hide it to remove the whole email form)", `${APP}: NotifyForm cta`),
  line("app", "Hear when it lands", "next.done", "Message after someone signs up", `${APP}: NotifyForm done`),

  line("app", "Search and sharing", "seo.title", "Title in Google and browser tabs while the app is not out", `${APP}: Seo title`),
  line("app", "Search and sharing", "seo.title_live", "Title in Google and browser tabs once the app is out", `${APP}: Seo title`),
  para("app", "Search and sharing", "seo.description", "Description under the title in Google and when shared", `${APP}: Seo description`),

  slot("app", "Top of the page", "slot.after-top", "Your own sections after the opening and status table"),
  slot("app", "What is in it", "slot.after-contents", "Your own sections after what is in the app"),
  slot("app", "What it will not do", "slot.after-walls", "Your own sections after what it will not do"),

  spot("app", "Top of the page", "spot.opening", "Picture beside the app's name and description at the top (wide screens only)", "pugs-calm"),
  spot("app", "What is in it", "spot.games", "Picture under the list of planned games", "frog-leap"),
  spot("app", "Who checks it", "spot.check", "Picture beside the sentence about who checks the app", "pugs-feather"),
];

/* Sections the editor may reorder (AppPage renders through <PageSections>).
   The status table sits inside the opening, "Who checks it" shares the walls'
   section and "Closing" shares the notify block's, so those move with them;
   the notify block and closing stay last. */
export const ORDERABLE: Orderable = {
  sections: ["Top of the page", "Status", "What is in it", "What it will not do", "Hear when it lands"],
  pinned: ["Top of the page", "Status", "Hear when it lands"],
};
