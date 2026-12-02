import { slot, type PageId, type BlockDef, line, para } from "@/lib/blockdefs";

/* Blocks for the whole site (page id "site"): header, footer, forms, film
   player, document labels. The legal pages' own extra blocks (tab name and
   search description) are registered here too, under their own page ids. */

const LAYOUT = "src/components/Layout.tsx";
const DOC = "src/components/doc";
const L = (section: string, key: string, label: string, source: string, extra?: Partial<BlockDef>) =>
  line("site", section, key, label, source, extra);

const HEADER = "Header";
const FOOTER = "Footer";
const FORMS = "Forms";
const VIDEO = "Film player";
const MISSING = "Missing pictures";
const LABELS = "Document labels";
const INDEX = "Document contents index";
const SHELF = "Documents shelf";

const LEGAL_PAGES: { place: string; id: "cookies" | "privacy" | "terms"; name: string; last: string }[] = [
  { id: "privacy", last: "Section 8: Changes to this policy", name: "privacy policy", place: "the privacy policy" },
  { id: "terms", last: "Section 7: Governing law", name: "terms", place: "the terms" },
  { id: "cookies", last: "Section 4: Managing cookies", name: "cookie policy", place: "the cookie policy" },
];

export const CMS: BlockDef[] = [
  /* ─── Header ─── */
  L(HEADER, "nav.about", "Menu heading that opens the About group (hiding it removes the group)", `${LAYOUT}: NAV About`),
  L(HEADER, "nav.story", "Menu link to Our story", `${LAYOUT}: NAV /story`),
  L(HEADER, "nav.team", "Menu link to Our team", `${LAYOUT}: NAV /team`),
  L(HEADER, "nav.ai", "Menu link to Responsible AI", `${LAYOUT}: NAV /ethical-ai`),
  L(HEADER, "nav.case", "Menu link to the case study", `${LAYOUT}: NAV /case-study`),
  L(HEADER, "nav.journal", "Menu link to the journal", `${LAYOUT}: NAV /journal`),
  L(HEADER, "nav.app", "Menu link to the app", `${LAYOUT}: NAV /app`),
  L(HEADER, "nav.shop", "Menu link to the shop", `${LAYOUT}: NAV /shop`),
  L(HEADER, "nav.contact", "Menu link to the contact page", `${LAYOUT}: NAV /contact`),
  L(HEADER, "header.show_link", "Link to the show's site, top right and in the footer", `${LAYOUT}: ShowSiteLink`),

  /* ─── Footer ─── */
  para("site", FOOTER, "footer.blurb", "Sentence under the logo at the foot of every page", `${LAYOUT}: Footer blurb`),
  L(FOOTER, "footer.explore.title", "First footer column heading (hiding it removes the column)", `${LAYOUT}: FOOTER_GROUPS Explore`),
  L(FOOTER, "footer.explore.story", "First column: link to Our story", `${LAYOUT}: FOOTER_GROUPS /story`),
  L(FOOTER, "footer.explore.app", "First column: link to the app page", `${LAYOUT}: FOOTER_GROUPS /app`),
  L(FOOTER, "footer.explore.case", "First column: link to the case study", `${LAYOUT}: FOOTER_GROUPS /case-study`),
  L(FOOTER, "footer.explore.shop", "First column: link to the shop", `${LAYOUT}: FOOTER_GROUPS /shop`),
  L(FOOTER, "footer.company.title", "Second footer column heading (hiding it removes the column)", `${LAYOUT}: FOOTER_GROUPS Company`),
  L(FOOTER, "footer.company.team", "Second column: link to Our team", `${LAYOUT}: FOOTER_GROUPS /team`),
  L(FOOTER, "footer.company.ai", "Second column: link to the AI page", `${LAYOUT}: FOOTER_GROUPS /ethical-ai`),
  L(FOOTER, "footer.company.journal", "Second column: link to the journal", `${LAYOUT}: FOOTER_GROUPS /journal`),
  L(FOOTER, "footer.work.title", "Third footer column heading (hiding it removes the column)", `${LAYOUT}: FOOTER_GROUPS Work with us`),
  L(FOOTER, "footer.work.broadcasters", "Third column: link for broadcasters", `${LAYOUT}: FOOTER_GROUPS broadcasters`),
  L(FOOTER, "footer.work.schools", "Third column: link for schools", `${LAYOUT}: FOOTER_GROUPS schools`),
  L(FOOTER, "footer.work.press", "Third column: link to the press kit", `${LAYOUT}: FOOTER_GROUPS /media`),
  L(FOOTER, "footer.elsewhere.title", "Heading over the show-site and partnership links", `${LAYOUT}: Footer Elsewhere`),
  L(FOOTER, "footer.elsewhere.show_note", "Note under the show-site link", `${LAYOUT}: Footer show note`),
  L(FOOTER, "footer.elsewhere.partner", "Partnership enquiries link", `${LAYOUT}: Footer partnership link`),
  L(FOOTER, "footer.elsewhere.partner_note", "Note under the partnership link", `${LAYOUT}: Footer partnership note`),
  L(FOOTER, "footer.copyright", "Copyright line at the very bottom (the year is added in front automatically)", `${LAYOUT}: Footer copyright`),
  L(FOOTER, "footer.legal.privacy", "Bottom link to the privacy policy", `${LAYOUT}: Footer legal links`),
  L(FOOTER, "footer.legal.terms", "Bottom link to the terms", `${LAYOUT}: Footer legal links`),
  L(FOOTER, "footer.legal.cookies", "Bottom link to the cookie policy", `${LAYOUT}: Footer legal links`),

  /* ─── Forms ─── */
  L(FORMS, "form.notify.placeholder", "Grey hint inside the email box on the sign-up forms", "src/components/NotifyForm.tsx: placeholder"),
  L(FORMS, "form.notify.busy", "Button wording while the sign-up is being sent", "src/components/NotifyForm.tsx: busy label"),
  L(FORMS, "form.notify.error_server", "Message when the sign-up is refused", "src/components/NotifyForm.tsx: server error"),
  L(FORMS, "form.notify.error_network", "Message when the sign-up cannot reach us", "src/components/NotifyForm.tsx: network error"),

  /* ─── Film player ─── */
  L(VIDEO, "video.sound_on", "Button on the film that turns the sound on", "src/components/MissionVideo.tsx: Sound on"),

  /* ─── Missing pictures ─── */
  L(MISSING, "placeholder.heading", "Small heading on a grey box that stands in for a picture not supplied yet", "src/components/AssetPlaceholder.tsx: Image needed"),

  /* ─── Document pages ─── */
  L(LABELS, "doc.publisher", "Company name printed at the top left of a document", `${DOC}/DocSheet.tsx: DocPublisher`),
  L(LABELS, "doc.revised_label", "Label in front of the date a document was last revised", `${DOC}/dates.ts: REVISED_LABEL`),
  L(LABELS, "doc.law_label", "Label for the governing law row on a legal document", "src/pages/Legal.tsx: status row"),
  L(LABELS, "doc.law_value", "Governing law shown on a legal document", "src/pages/Legal.tsx: status row"),
  L(LABELS, "doc.dealing_label", "Small heading over the company details on a legal document", "src/pages/Legal.tsx: Who you are dealing with"),
  L(INDEX, "doc.contents_label", "Label over the list of sections on a document", `${DOC}/DocContents.tsx: Contents`),
  L(INDEX, "doc.contents_unit", "Word after the number of sections on a phone, as in '8 sections'", `${DOC}/DocContents.tsx: summary`),
  L(SHELF, "doc.shelf.heading", "Heading over the list of documents at the foot of a document page", `${DOC}/DocumentsShelf.tsx: h2`),
  L(SHELF, "doc.shelf.here", "Wording marking the document you are reading", `${DOC}/DocumentsShelf.tsx: You are reading this`),
  L(SHELF, "doc.shelf.ethical-ai.title", "Documents list: name of the Responsible AI position", `${DOC}/DocumentsShelf.tsx: DOCUMENTS`),
  para("site", SHELF, "doc.shelf.ethical-ai.desc", "Documents list: sentence about the Responsible AI position", `${DOC}/DocumentsShelf.tsx: DOCUMENTS`),
  L(SHELF, "doc.shelf.privacy.title", "Documents list: name of the privacy policy", `${DOC}/DocumentsShelf.tsx: DOCUMENTS`),
  para("site", SHELF, "doc.shelf.privacy.desc", "Documents list: sentence about the privacy policy", `${DOC}/DocumentsShelf.tsx: DOCUMENTS`),
  L(SHELF, "doc.shelf.terms.title", "Documents list: name of the terms", `${DOC}/DocumentsShelf.tsx: DOCUMENTS`),
  para("site", SHELF, "doc.shelf.terms.desc", "Documents list: sentence about the terms", `${DOC}/DocumentsShelf.tsx: DOCUMENTS`),
  L(SHELF, "doc.shelf.cookies.title", "Documents list: name of the cookie policy", `${DOC}/DocumentsShelf.tsx: DOCUMENTS`),
  para("site", SHELF, "doc.shelf.cookies.desc", "Documents list: sentence about the cookie policy", `${DOC}/DocumentsShelf.tsx: DOCUMENTS`),
  para("site", SHELF, "doc.shelf.closing", "Sentence under the list of documents, before the link", `${DOC}/DocumentsShelf.tsx: closing`),
  L(SHELF, "doc.shelf.link", "Link at the end of that sentence", `${DOC}/DocumentsShelf.tsx: closing link`),

  /* ─── The three legal pages: tab, search text, places for own sections ─── */
  ...LEGAL_PAGES.flatMap((p): BlockDef[] => [
    line(p.id as PageId, "Top of the page", "tab", `Name on the ${p.name}'s tab`, `src/pages/Legal.tsx: DOCS.${p.id}.tab`),
    line(p.id as PageId, "Search and sharing", "seo.description", `Description search engines show for the ${p.name}`, `src/pages/Legal.tsx: DOCS.${p.id}.description`),
    slot(p.id as PageId, p.last, "slot.after-document", `Your own sections after ${p.place} text`),
    slot(p.id as PageId, p.last, "slot.after-shelf", `Your own sections after the list of documents`),
  ]),
];
