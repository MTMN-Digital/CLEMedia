import { type ReactNode, useEffect, useState } from "react";
import { Seo } from "@/components/Seo";
import { Settle } from "@/components/Settle";
import { Container, Section, TextLink } from "@/components/ui";
import { IconExternal, IconArrow } from "@/components/icons";
import { useTeam } from "@/components/team/useTeam";
import { SITE, APP_LAUNCHED, COMPANY_DEFAULT } from "@/lib/site";
import type { CompanySetting } from "@/lib/types";
import { useList, useSectionHidden, useSetting, useBlock } from "@/lib/content";
import { CmsSlot } from "@/components/CmsSlot";
import { ArtBackdrop, type LineArtName, LineArt } from "@/components/LineArt";
import { ArtSpot } from "@/components/ArtSpot";
import { PageSections } from "@/components/PageSections";
import type { AppSetting, MediaItem } from "@/lib/types";
import { PRESS_PORTRAITS, ART, sheetDate, UPDATED } from "@/components/media/press";
import { ContactRow } from "@/components/media/ContactSheet";
import { CopyFacts } from "@/components/media/CopyFacts";
import { STANDING, FACTS, SPELLINGS, ART_LABELS } from "@/components/media/items";
import "@/components/media/kit.css";

/* ============================================================================
   The press kit, rebuilt 2026-10-28 as one typeset sheet.

   WHO READS IT. A journalist or a producer with a deadline, occasionally an
   analyst doing a background check. They need, in two minutes, the company's
   correct name and registration, the founder's name and title, the series
   name with its marks, what has been released, a file they can print or
   embed, and a route to a person who will answer.

   WHAT IT IS. The press sheet itself: one listing on paper in five labelled
   groups (Facts, Spellings and marks, Art for download, Appearances, Press
   route) that a reader goes down and copies from. The art is a contact sheet
   inside the listing, every file with its pixel size, format and weight
   printed under it. Nothing on the page is a claim; every line is a fact
   already published on this site, and each fact points at the page it came
   from.

   WHAT IT IS NOT. A document: no numbered margin, no contents rail, no
   version. The two documents (/ethical-ai, /privacy) own those. And not the
   home hero: no picture behind the title, no headline sentence, no pills, no
   scrim. The title is the company's name and the first screen is the facts.

   WHAT WENT, 2026-10-28. The scrimmed meadow frame with "A UK podcast
   appearance is booked for December" at headline size (one booking with no
   show, date or link is a row, not a sentence); the bench of six slates
   (the show site's object, and its heading was a provenance claim the
   repository cannot stand behind); the four subjects (their links now sit
   on the facts they belong to); the navy band with a button.

   Entries come from `media_items`, which Conor fills from the admin panel.
   The moment a row exists it takes over from the standing rows below.
   ========================================================================== */

/* The words Conor can change from the admin panel. Each entry is the page's
   own wording today; the page renders it unless a saved block replaces it.
   `notes.heading` and `index.heading` no longer render anywhere: they stay
   so a row saved against them survives until the registry retires them. */
export const COPY: Record<string, string> = {
  "kit.title": "CLÉ Family Media",
  "kit.intro":
    "For anyone writing about the company or the series. Everything on this sheet is already published on this site, so a quote can be checked against the page it points to. Larger files and anything not here come through the press route.",
  "art.intro":
    "Every file is at the resolution this site uses, which is web resolution, and its size is printed so nobody has to open it to find out. Each caption says what the file is. Larger files on request through the press route.",
  "people.note": "Portraits are available through the press route.",
  "press.lead":
    "Interview requests, artwork and anything you need checked before you file go through the press route on the contact page. It reaches the team directly.",
  "index.heading": "Appearances, as they are booked.",
  "notes.heading": "Spellings, names and facts, checked before you file.",
  "kit.eyebrow": "Press kit",
  "kit.updated": "Sheet updated",
  "kit.link_press": "Press enquiries",
  "kit.link_show": "The show's own site",
  "facts.heading": "Facts",
  "facts.copy": "Copy the facts",
  "facts.copied": "Copied",
  "spellings.heading": "Spellings and marks",
  "art.heading": "Art for download",
  "people.label": "People",
  "appearances.heading": "Appearances",
  "appearances.failed":
    "The index could not be loaded just now, so the standing entries above are what is known. Please try again shortly, or ask through the press route.",
  "appearances.empty":
    "No coverage has run yet, so there is none on this page. The first piece to run takes the next place on the shelf, with its outlet, its date and a link to the original.",
  "route.heading": "Press route",
  "route.label_enquiries": "Enquiries",
  "route.label_readers": "Who reads it",
  "ends.line": "Ends",
  "facts.label_registered": "Registered",
  "facts.label_player": "Player",
  "facts.link_privacy": "Privacy policy",
  "facts.link_app": "App",
  "appearances.status_empty": "Nothing published yet",
  "appearances.status_failed": "The index could not be loaded",
  "appearances.status_loading": "Loading the index",
  "appearances.tag_booked": "Booked",
  "appearances.tag_expected": "Expected",
  "appearances.tag_published": "Published",
  "appearances.open": "Open",
  "seo.title": "Press kit",
  "seo.description":
    "Facts, spellings, art for download and the press route for anyone writing about CLÉ Family Media or The Pawsitive Pugs & Pals.",
};

/* The player's state. APP_LAUNCHED in src/lib/site.ts is the value the page
   is built with; the `app` settings row, which the admin panel writes, takes
   over once it arrives. Both /app and this page read the same row. */
const APP_DEFAULT: AppSetting = { launched: APP_LAUNCHED, target_window: null, app_store_url: null, play_store_url: null };

type FactLink = { label: string; to?: string; href?: string; /** the block the link text is */ key?: string };

interface Fact {
  /** The block the label is, for the two rows built in code. */
  labelKey?: string;
  /** The list block the row comes from. */
  rowKey?: string;
  label: string;
  /** The plain value, which is also what "Copy the facts" writes. */
  value: string;
  /** The page the fact is published on. */
  link?: FactLink;
}

/* The lines a journalist copies. Every value is already on the site: the
   company details on /privacy, the founder on /story, the series and the
   episodes on the show's own site, the player on /app, the imagery on
   /ethical-ai. */
/* Where each editable row's link goes, matched by position to FACTS. The
   Registered and Player rows are built from the company settings and the app
   launch flag, so they stay here and are placed between the editable rows. */
const FACT_TARGETS: (FactLink["to"] | { href: string } | null)[] = [null, "/story", { href: SITE.showUrl }, null, { href: SITE.showUrl }, null, "/ethical-ai"];

function factsFor(launched: boolean, co: CompanySetting, rows: typeof FACTS, w: Record<string, string>): Fact[] {
  const out: Fact[] = rows.map((r, i) => {
    const t = FACT_TARGETS[i];
    const link: FactLink | undefined =
      r.link && t ? (typeof t === "string" ? { label: r.link, to: t } : { label: r.link, href: t.href }) : undefined;
    return { label: r.label, value: r.value, link, rowKey: "facts.items" };
  });
  const registered: Fact = {
    label: w.registered,
    labelKey: "facts.label_registered",
    value: `${co.legal}, registered in Ireland, company number ${co.cro}. Registered office: ${co.office}.`,
    link: { label: w.privacy, to: "/privacy", key: "facts.link_privacy" },
  };
  const player: Fact = {
    label: w.player,
    labelKey: "facts.label_player",
    value: `${SITE.playerName}, ${launched ? "released." : "in development, not released."}`,
    link: { label: w.app, to: "/app", key: "facts.link_app" },
  };
  /* The honest form of the Imagery row pulled on 2026-10-08: no claim either
     way, and it points at the page that names the tools. */
  out.splice(1, 0, registered);
  out.splice(7, 0, player);
  return out;
}

interface Standing {
  when: string;
  what: string;
  detail: string;
  /** The fields the client has not supplied yet, printed as missing. */
  missing?: string;
  pending?: boolean;
}

/* The standing rows, used until `media_items` has anything in it. The
   booking is the client's own fact and is stated exactly as given: a UK
   podcast, in December, with more expected around the launch. No show name,
   no date, no host, because none has been supplied. The words are STANDING in
   items.ts; the first row is a booking, the rest are expected. */
function standingFor(launched: boolean, rows: typeof STANDING): Standing[] {
  return rows.map((r, i) => ({
    when: r.when,
    what: r.what,
    detail: launched && r.detail_live ? r.detail_live : r.detail,
    missing: r.missing || undefined,
    pending: i > 0,
  }));
}

type Load = "empty" | "failed" | "ready" | "loading";

/**
 * The press index and an explicit load state. The standing rows are a written
 * fallback and are correct in every state; any COUNT or "nothing yet" claim
 * waits for a confirmed answer.
 */
function useMediaItems(): { load: Load; items: MediaItem[] | null } {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [load, setLoad] = useState<Load>("loading");

  useEffect(() => {
    let live = true;
    (async () => {
      // Dynamic, like the shop's catalogue: the Supabase client stays out of
      // the bundle every other page downloads.
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) return live && setLoad("failed");
      const { data, error } = await supabase
        .from("media_items")
        .select("id, title, outlet, published_on, description, thumbnail, link, embed_url, sort_order")
        .order("published_on", { ascending: false, nullsFirst: false })
        .order("sort_order", { ascending: true });
      if (!live) return;
      if (error) return setLoad("failed");
      if (data?.length) {
        setItems(data as MediaItem[]);
        setLoad("ready");
      } else {
        setLoad("empty");
      }
    })().catch(() => {
      if (live) setLoad("failed");
    });
    return () => {
      live = false;
    };
  }, []);

  return { items, load };
}

function monthYear(iso: string | null): string {
  if (!iso) return "Undated";
  /* A date-only value is read as year and month directly, so no timezone can
     move it into the previous month. */
  const m = /^(\d{4})-(\d{2})/.exec(iso);
  if (m) {
    const month = Number(m[2]);
    if (month >= 1 && month <= 12) {
      return new Intl.DateTimeFormat("en-IE", { month: "long", year: "numeric", timeZone: "UTC" }).format(
        new Date(Date.UTC(Number(m[1]), month - 1, 1)),
      );
    }
    return "Undated";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Undated";
  return new Intl.DateTimeFormat("en-IE", { month: "long", year: "numeric", timeZone: "UTC" }).format(d);
}

type Entry = { body: string; statusKey: string; status: string; missing?: string; standing: boolean; when: string; key: string; title: string };

/* ---------------------------------------------------------------------------
   The sheet's own small parts. Plain ruled rows: a 1.5px rule between rows,
   nothing between dt and dd, no leader, no numeral.
--------------------------------------------------------------------------- */

const DT = "font-mono text-[14px] uppercase leading-[1.7] tracking-[0.1em] text-muted";
/* `text-pretty`: the base sheet balances every dd, which on a fact row
   leaves the value wrapped short and ragged. */
const DD = "min-w-0 text-pretty text-[17px] leading-[1.6] text-ink [overflow-wrap:anywhere]";
const MONO_NOTE = "font-mono text-[13px] uppercase leading-[1.6] tracking-[0.12em] text-muted";
/* Each row carries its rule above it, so the group's own rule closes the
   last row and no two rules ever sit together. 14px of padding on a phone,
   16px from `sm`. */
/* `border-rule`, not `rule-soft`: the soft rule measures 2.02:1 on this paper
   in lines.mjs and the floor is 3:1. */
const ROW = "grid grid-cols-1 gap-x-8 gap-y-1 border-t-[1.5px] border-rule py-3.5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:py-4";

function Row({ label, labelKey, rowKey, children }: { children: ReactNode; rowKey?: string; label: string; labelKey?: string }) {
  return (
    <div data-cms-block={rowKey} className={ROW}>
      <dt data-cms-block={labelKey} className={DT}>{label}</dt>
      <dd className={DD}>{children}</dd>
    </div>
  );
}

/* A group of the sheet: a rule, a mono label, the rows. Mono labels alone,
   no numerals; the numerals belong to the documents. `section` is the
   registry section the editor can hide it by. */
/* `art`: a small drawing at the right end of the group's label line, so the
   long sheet reads as chapters, each with its own creature from the garden. */
function Group({ id, label, labelKey, section, art, children }: { children: ReactNode; id: string; section: string; art?: LineArtName; label: string; labelKey: string }) {
  if (useSectionHidden("media", section)) return null;
  return (
    <section aria-labelledby={id} className="scroll-rise border-t-[1.5px] border-rule pt-6 pb-6 sm:pt-7">
      {(label || art) && (
        <div className="flex items-center justify-between gap-6">
          {label ? (
            <h2 id={id} data-cms-block={labelKey} className="min-w-0 font-mono text-[14px] uppercase tracking-[0.14em] text-muted [overflow-wrap:anywhere]">
              {label}
            </h2>
          ) : (
            <span />
          )}
          {art && <LineArt name={art} reveal tone="var(--color-muted)" opacity={0.6} className="w-16 shrink-0 sm:w-20 lg:w-24" />}
        </div>
      )}
      <div className={label || art ? "mt-4 sm:mt-5" : ""}>{children}</div>
    </section>
  );
}

function FactLinkOut({ link }: { link: FactLink }) {
  return link.to ? (
    <TextLink to={link.to} className="ml-2 align-baseline">
      <span data-cms-block={link.key}>{link.label}</span>
      <IconArrow size={14} />
    </TextLink>
  ) : (
    <TextLink href={link.href} className="ml-2 align-baseline">
      <span data-cms-block={link.key}>{link.label}</span>
      <IconExternal size={13} />
    </TextLink>
  );
}

function NameList({ people }: { people: { name: string; role: string }[] }) {
  return (
    <ul>
      {people.map((p) => (
        <li key={p.name} className="flex flex-wrap items-baseline gap-x-3 py-0.5">
          <span className="text-[17px] leading-[1.5] text-ink">{p.name}</span>
          <span className="font-mono text-[13px] uppercase leading-[1.6] tracking-[0.1em] text-muted">{p.role}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Media() {
  const { items, load } = useMediaItems();
  const { launched } = useSetting("app", APP_DEFAULT);
  const { team, advisors } = useTeam();

  /* The editable words, read in one place so the hooks run in the same
     order on every render. */
  const title = useBlock("media", "kit.title", COPY["kit.title"]);
  const intro = useBlock("media", "kit.intro", COPY["kit.intro"]);
  const artIntro = useBlock("media", "art.intro", COPY["art.intro"]);
  const peopleNote = useBlock("media", "people.note", COPY["people.note"]);
  const pressLead = useBlock("media", "press.lead", COPY["press.lead"]);
  const useCopy = (k: string) => useBlock("media", k, COPY[k]);
  const eyebrow = useCopy("kit.eyebrow");
  const updated = useCopy("kit.updated");
  const linkPress = useCopy("kit.link_press");
  const linkShow = useCopy("kit.link_show");
  const factsHeading = useCopy("facts.heading");
  const copyLabel = useCopy("facts.copy");
  const copiedLabel = useCopy("facts.copied");
  const spellingsHeading = useCopy("spellings.heading");
  const artHeading = useCopy("art.heading");
  const peopleLabel = useCopy("people.label");
  const appearancesHeading = useCopy("appearances.heading");
  const failedNote = useCopy("appearances.failed");
  const emptyNote = useCopy("appearances.empty");
  const routeHeading = useCopy("route.heading");
  const labelEnquiries = useCopy("route.label_enquiries");
  const labelReaders = useCopy("route.label_readers");
  const endsLine = useCopy("ends.line");

  const company = useSetting("company", COMPANY_DEFAULT);
  const factRows = useList("media", "facts.items", FACTS);
  const spellings = useList("media", "spellings.items", SPELLINGS);
  const artLabels = useList("media", "art.labels", ART_LABELS);
  const labelRegistered = useCopy("facts.label_registered");
  const labelPlayer = useCopy("facts.label_player");
  const linkPrivacy = useCopy("facts.link_privacy");
  const linkApp = useCopy("facts.link_app");
  const statusEmpty = useCopy("appearances.status_empty");
  const statusFailed = useCopy("appearances.status_failed");
  const statusLoading = useCopy("appearances.status_loading");
  const tagBooked = useCopy("appearances.tag_booked");
  const tagExpected = useCopy("appearances.tag_expected");
  const tagPublished = useCopy("appearances.tag_published");
  const openWord = useCopy("appearances.open");
  const standing = useList("media", "appearances.standing", STANDING);
  const seoTitle = useCopy("seo.title");
  const seoDescription = useCopy("seo.description");
  const hideTop = useSectionHidden("media", "Top of the page");
  const hideFacts = useSectionHidden("media", "Facts");
  const hideSpellings = useSectionHidden("media", "Spellings and marks");
  const hideArt = useSectionHidden("media", "Art for download");
  const hideAppearances = useSectionHidden("media", "Appearances");
  const hideRoute = useSectionHidden("media", "Press route");
  const hideSheet = hideFacts && hideSpellings && hideArt && hideAppearances && hideRoute && !endsLine;
  const facts = factsFor(launched, company, factRows, { registered: labelRegistered, privacy: linkPrivacy, player: labelPlayer, app: linkApp });
  const factsText = facts.map((f) => `${f.label}: ${f.value}`).join("\n");

  /* Names and roles only, Conor first, from the same list /team and /contact
     read. Mansi has no portrait and is not listed. Thumbnails arrive only
     when PRESS_PORTRAITS is set after the sitters' consent; until then the
     row renders no `people/*` path at all. */
  const people = [...team, ...advisors].flatMap((m) => (m.asset || m.photo ? [{ name: m.name, role: m.role }] : []));
  /* The same five /contact lists as the readers of the press route. */
  const readers = team.flatMap((m) => (m.asset || m.photo ? [{ name: m.name, role: m.role }] : [])).slice(0, 5);

  const entries: Entry[] = items
    ? items.map((m) => ({
        key: String(m.id),
        when: monthYear(m.published_on),
        title: m.outlet ? `${m.outlet}: ${m.title}` : m.title,
        body: m.description ?? "",
        status: tagPublished,
        statusKey: "appearances.tag_published",
        standing: false,
      }))
    : standingFor(launched, standing).map((st, i) => ({
        key: `${i}-${st.what}`,
        when: st.when,
        title: st.what,
        body: st.detail,
        status: st.pending ? tagExpected : tagBooked,
        statusKey: st.pending ? "appearances.tag_expected" : "appearances.tag_booked",
        missing: st.missing,
        standing: true,
      }));

  const status =
    load === "ready" && items
      ? `${items.length} ${items.length === 1 ? "entry" : "entries"}`
      : load === "empty"
        ? statusEmpty
        : load === "failed"
          ? statusFailed
          : statusLoading;
  const statusKey =
    load === "ready" && items
      ? undefined
      : load === "empty"
        ? "appearances.status_empty"
        : load === "failed"
          ? "appearances.status_failed"
          : "appearances.status_loading";

  const showTitleBlock = !hideTop && Boolean(eyebrow || title || updated || intro || linkPress || linkShow);
  const hasSheet = !hideSheet;

  return (
    <>
      <Seo title={seoTitle || COPY["seo.title"]} description={seoDescription || COPY["seo.description"]} path="/media" />

      <CmsSlot page="media" k="slot.before-sheet" />

      {/* One surface, paper, from the header to the footer. The title block
          holds at the left; the sheet is the page. */}
      {(showTitleBlock || hasSheet) && (
        <Section pad="none" className="relative isolate overflow-hidden pt-8 pb-10 sm:pt-12 lg:pt-[4.5rem]">
          {/* On a wide screen the title block holds at the left while the
              sheet runs on: garden drawings drift down that side, behind it. */}
          {showTitleBlock && hasSheet && (
            <ArtBackdrop
              className="hidden xl:block"
              items={[
                { name: "daisies", top: "40%", left: "1%", width: "clamp(180px, 15vw, 300px)", drift: "slow" },
                { name: "moth", top: "68%", left: "18%", width: "clamp(120px, 10vw, 200px)", drift: "fast", rotate: 10 },
              ]}
            />
          )}
          <Container width="wide">
            <div
              className={`grid grid-cols-1 gap-8 sm:gap-12 ${
                showTitleBlock && hasSheet ? "xl:grid-cols-[minmax(0,0.36fr)_minmax(0,0.64fr)] xl:gap-24" : ""
              }`}
            >
              {/* ═══ THE TITLE BLOCK. The company's name is the title. Not a
                  sentence, not a claim. Links, not buttons. ═══ */}
              {showTitleBlock && (
                <Settle className="min-w-0 xl:sticky xl:top-28 xl:self-start">
                  {eyebrow && (
                    <p data-cms-block="kit.eyebrow" className="eyebrow eyebrow-sm">
                      {eyebrow}
                    </p>
                  )}
                  {title && (
                    <h1 data-cms-block="kit.title" className="t-h1 mt-3 max-w-[16ch] text-balance sm:mt-4">
                      {title}
                    </h1>
                  )}
                  {updated && (
                    <p className={`${MONO_NOTE} mt-4 tnum sm:mt-5`}>
                      <span data-cms-block="kit.updated">{updated}</span> {sheetDate(UPDATED)}
                    </p>
                  )}
                  {intro && (
                    <p data-cms-block="kit.intro" className="mt-5 max-w-[44ch] text-[17px] leading-[1.65] text-body sm:mt-6">
                      {intro}
                    </p>
                  )}
                  {(linkPress || linkShow) && (
                    <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 sm:mt-7">
                      {linkPress && (
                        <TextLink to="/contact?route=press">
                          <span data-cms-block="kit.link_press">{linkPress}</span>
                          <IconArrow size={15} />
                        </TextLink>
                      )}
                      {linkShow && (
                        <TextLink href={SITE.showUrl}>
                          <span data-cms-block="kit.link_show">{linkShow}</span>
                          <IconExternal size={14} />
                        </TextLink>
                      )}
                    </div>
                  )}
                  {/* Finn and Fia with a flower: the title block's drawing, on
                      a desktop only, where the column beside the sheet is
                      otherwise bare paper all the way down. */}
                  {hasSheet && (
                    <div className="mt-12 hidden w-full max-w-[240px] xl:block">
                      <ArtSpot page="media" k="spot.title-block" art="pug-flower" reveal tone="var(--color-muted)" opacity={0.6} className="w-full" />
                    </div>
                  )}
                </Settle>
              )}

              {/* ═══ THE SHEET. Five groups, each a rule, a mono label and
                  plain ruled rows. ═══ */}
              {hasSheet && (
                <Settle className="min-w-0">
                  <PageSections
                    page="media"
                    sections={[
                    {
                      id: "Facts",
                      node: (
                        <>
                  {/* FACTS: the lines a journalist copies. */}
                  <Group id="kit-facts" label={factsHeading} labelKey="facts.heading" section="Facts" art="bird-branch">
                    <dl>
                      {facts.map((f, i) => (
                        <Row key={i} label={f.label} labelKey={f.labelKey} rowKey={f.rowKey}>
                          <span>{f.value}</span>
                          {f.link && <FactLinkOut link={f.link} />}
                        </Row>
                      ))}
                    </dl>
                    {copyLabel && (
                      <div className="mt-5">
                        <CopyFacts text={factsText} label={copyLabel} copied={copiedLabel} />
                      </div>
                    )}
                  </Group>
                        </>
                      ),
                    },
                    {
                      id: "Spellings and marks",
                      node: (
                        <>
                  {/* SPELLINGS AND MARKS: the mistakes the company does not
                      want in print. */}
                  <Group id="kit-spellings" label={spellingsHeading} labelKey="spellings.heading" section="Spellings and marks">
                    {spellings.length > 0 && (
                      /* Tiles, two across from a tablet up, rather than more
                         ruled rows: the one part of the sheet a journalist
                         scans for a single word, and a change of pace in the
                         middle of a long list of rows. */
                      <dl data-cms-block="spellings.items" className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                        {spellings.map((sp, i) => (
                          <div key={i} className="min-w-0 rounded-[var(--radius-sm)] border-[1.5px] border-rule bg-raised/60 px-5 py-4 sm:px-6 sm:py-5">
                            <dt className={DT}>{sp.label}</dt>
                            <dd className={`${DD} mt-2`}>
                              <span>{sp.value}</span>
                              {sp.pending && <span className={`${MONO_NOTE} mt-1 block`}>{sp.pending}</span>}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </Group>
                        </>
                      ),
                    },
                    {
                      id: "Art for download",
                      node: (
                        <>
                  {/* ART FOR DOWNLOAD: the contact sheet. */}
                  <Group id="kit-art" label={artHeading} labelKey="art.heading" section="Art for download" art="flower">
                    {artIntro && (
                      <p data-cms-block="art.intro" className="max-w-[62ch] text-[17px] leading-[1.65] text-body">
                        {artIntro}
                      </p>
                    )}
                    <dl className={artIntro ? "mt-5" : ""}>
                      {ART.map((row, i) => (
                        <ContactRow
                          key={i}
                          label={artLabels.length ? (artLabels[i]?.label ?? row.label) : ""}
                          labelKey="art.labels"
                          files={row.files}
                        />
                      ))}
                      {/* People: names and roles, no portraits, until the
                          sitters consent. PRESS_PORTRAITS is the switch. */}
                      {!PRESS_PORTRAITS && (
                        <Row label={peopleLabel} labelKey="people.label">
                          <NameList people={people} />
                          {peopleNote && (
                            <p data-cms-block="people.note" className="mt-3 text-[17px] leading-[1.6] text-body">
                              {peopleNote}
                            </p>
                          )}
                        </Row>
                      )}
                    </dl>
                  </Group>
                        </>
                      ),
                    },
                    {
                      id: "Appearances",
                      node: (
                        <>
                  {/* APPEARANCES: the index with its load state kept exactly
                      as built, because a failed load must never read as
                      "nothing has run". */}
                  <Group id="kit-appearances" label={appearancesHeading} labelKey="appearances.heading" section="Appearances" art="bird-flying">
                    {status && (
                      <p data-cms-block={statusKey} className={MONO_NOTE} role="status">
                        {status}
                      </p>
                    )}
                    <dl className={status ? "mt-4" : ""}>
                      {entries.map((e) => (
                        <div key={e.key} className={ROW}>
                          <dt data-cms-block={e.standing ? "appearances.standing" : undefined} className={DT}>{e.when}</dt>
                          <dd className="grid min-w-0 grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                            <div className="min-w-0">
                              <p data-cms-block={e.standing ? "appearances.standing" : undefined} className="text-[17px] font-semibold leading-[1.4] text-ink [overflow-wrap:anywhere]">{e.title}</p>
                              {e.body && <p data-cms-block={e.standing ? "appearances.standing" : undefined} className="mt-1 max-w-[58ch] text-[17px] leading-[1.6] text-body [overflow-wrap:anywhere]">{e.body}</p>}
                              {e.missing && <p data-cms-block={e.standing ? "appearances.standing" : undefined} className={`${MONO_NOTE} mt-2`}>{e.missing}</p>}
                            </div>
                            {e.status && (
                              <p data-cms-block={e.statusKey} className="font-mono text-[14px] uppercase leading-[1.7] tracking-[0.14em] text-muted sm:text-right">
                                {e.status}
                              </p>
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {/* The links sit under the rows rather than inside one,
                        so a row stays one scannable entry. */}
                    {items && items.some((m) => m.link) && (
                      <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
                        {items.filter((m) => m.link).map((m) => (
                          <li key={m.id} className="min-w-0 max-w-full">
                            <TextLink href={m.link as string} className="max-w-full">
                              <span className="min-w-0 [overflow-wrap:anywhere]">
                                {openWord && <span data-cms-block="appearances.open">{openWord}</span>} {m.title}
                              </span>
                              <IconExternal size={14} />
                            </TextLink>
                          </li>
                        ))}
                      </ul>
                    )}

                    {load === "failed" && failedNote && (
                      <p data-cms-block="appearances.failed" className="mt-5 max-w-[56ch] text-[17px] leading-[1.65] text-body">
                        {failedNote}
                      </p>
                    )}
                    {load === "empty" && emptyNote && (
                      <p data-cms-block="appearances.empty" className="mt-5 max-w-[56ch] text-[17px] leading-[1.65] text-body">
                        {emptyNote}
                      </p>
                    )}
                  </Group>
                        </>
                      ),
                    },
                    {
                      id: "Press route",
                      node: (
                        <>
                  {/* PRESS ROUTE: a person. */}
                  <Group id="kit-route" label={routeHeading} labelKey="route.heading" section="Press route">
                    <dl>
                      <Row label={labelEnquiries} labelKey="route.label_enquiries">
                        {pressLead && (
                          <span data-cms-block="press.lead" className="block max-w-[58ch]">
                            {pressLead}
                          </span>
                        )}
                        {linkPress && (
                          <span className={`${pressLead ? "mt-3 " : ""}block`}>
                            <TextLink to="/contact?route=press">
                              <span data-cms-block="kit.link_press">{linkPress}</span>
                              <IconArrow size={15} />
                            </TextLink>
                          </span>
                        )}
                      </Row>
                      <Row label={labelReaders} labelKey="route.label_readers">
                        <NameList people={readers} />
                      </Row>
                    </dl>
                  </Group>
                        </>
                      ),
                    },
                    ]}
                  />

                  {/* The sheet ends as a sheet does. */}
                  {endsLine && (
                    <p data-cms-block="ends.line" className="hairline mt-2 pt-6 font-mono text-[14.5px] uppercase tracking-[0.2em] text-muted">
                      {endsLine}
                    </p>
                  )}
                </Settle>
              )}
            </div>
          </Container>
        </Section>
      )}

      <CmsSlot page="media" k="slot.after-sheet" />
    </>
  );
}
