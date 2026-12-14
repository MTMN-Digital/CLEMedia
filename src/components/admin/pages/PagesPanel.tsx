import { useState, type ClipboardEvent, type DragEvent, useMemo, useEffect } from "react";
import { useNavigate, Routes, Route, useSearchParams, useParams, Link } from "react-router-dom";
import {
  StatusPill,
  AdminButton,
  useSaveState,
  MoveButtons,
  PageHeader,
  Segmented,
  type ImageValue,
  TextInput,
  EmptyState,
  Checkbox,
  Notice,
  TextArea,
  useConfirm,
  ImageUpload,
  SaveBar,
} from "@/components/admin/kit";
import { type InlineText, type LiveText, PagePreview, type PreviewTarget, type PreviewSource, type Fit } from "./PagePreview";
import { listRows, updateRow, IMAGE_RULES, type ContentBlock, resetBlock, type Result, listBlocks, getSetting, saveBlock, type Category, insertRow, useLoad } from "@/lib/admin";
import { TEAM, ADVISORS } from "@/components/team/people";
import { resolveStrands } from "@/components/journal/data";
import { partnerWebsite, PARTNERS_KEY } from "@/components/home/cms";
import { EPISODES } from "@/lib/episodes";
import { LINKS_DEFAULT, COMPANY_DEFAULT } from "@/lib/site";
import {
  blocksFor,
  type ListItem,
  looksLikeUrl,
  orderFor,
  type PageDef,
  blockLengthRule,
  type PageId,
  findBlock,
  visibleLength,
  type LengthRule,
  blockValueError,
  type BlockDef,
  sectionsFor,
  cleanText,
  PAGES,
  fieldLengthRule,
  loadDefaults,
} from "@/lib/blocks";
import { ASSETS } from "@/lib/brand";
import { type ListField, parseGallery, artLabel } from "@/lib/blockdefs";
import { resolveOrder } from "@/lib/pages";
import type { BlockLook, BlockValue } from "@/lib/types";
import "./pages.css";

/* ============================================================================
   Pages and photos: the CMS editor.

   The registry in @/lib/blocks says what is editable on every page and what
   to call it. The page's own source is the original wording (loadDefaults),
   and a content_blocks row is a change from it. Saving writes a row; "Reset
   to the original wording" deletes it. An empty required block can never be
   saved, so a slip of the thumb cannot blank a headline on the site.
   ========================================================================== */

export function PagesPanel() {
  useEffect(
    () => () => {
      sourcesCache = null;
    },
    [],
  );
  return (
    <Routes>
      <Route index element={<PageEditor />} />
      <Route path=":page" element={<PageEditor />} />
    </Routes>
  );
}

/* ─── The site's own menu, copied down the right of the editor ──────────── */

const MENU: { label?: string; ids: PageId[] }[] = [
  { ids: ["home"] },
  { label: "About", ids: ["story", "team", "ethical-ai"] },
  { ids: ["case-study", "journal", "app", "shop", "contact"] },
  { label: "Also on the site", ids: ["media", "privacy", "terms", "cookies", "404", "site"] },
];

function SiteMenu({ current, changed }: { current: PageId; changed: Record<string, number> }) {
  return (
    <nav className="pg-menu" aria-label="Pages of the website">
      {MENU.map((g, n) => (
        <div key={n} className="pg-menu__group">
          {g.label && <p className="pg-menu__label">{g.label}</p>}
          {g.ids.map((id) => {
            const p = PAGES.find((x) => x.id === id);
            if (!p) return null;
            return (
              <Link key={id} to={`/admin/pages/${id}`} className="pg-menu__link" aria-current={id === current ? "page" : undefined}>
                <span>{p.label.replace(" (front page)", "")}</span>
                {changed[id] ? <b title={`${changed[id]} changed`}>{changed[id]}</b> : null}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

/* ─── Things on a page that are edited in another section ────────────────── */

const SOURCES: Record<string, { label: string; path: string; what: string }> = {
  people: { label: "Team and experts", path: "/admin/people", what: "Names, titles, photos and bios of the team, advisers and experts." },
  episodes: { label: "Episodes", path: "/admin/episodes", what: "Episode titles, thumbnails, running times and YouTube links." },
  products: { label: "Shop", path: "/admin/shop", what: "Products, prices, covers and whether they are on sale." },
  posts: { label: "Journal", path: "/admin/journal", what: "Journal posts and their strands." },
  media: { label: "Media and podcast", path: "/admin/media", what: "Press articles, podcasts, interviews and videos." },
  quotes: { label: "Quotes", path: "/admin/quotes", what: "Quotations from parents, educators and schools." },
  links: { label: "Links and settings", path: "/admin/links", what: "The public email address, social accounts and company details." },
};

/* Looked up once per visit to Pages, not on every page switch. PagesPanel
   clears it on the way out, so a name changed in Team shows next time. */
let sourcesCache: Promise<Result<PreviewSource[]>> | null = null;

function useSources() {
  return useLoad(() => (sourcesCache ??= loadSources()), []);
}

function loadSources() {
  return (async (): Promise<Result<PreviewSource[]>> => {
    const [people, eps, prods, posts, media, quotes, links] = await Promise.all([
      listRows("people", { columns: "name, role" }),
      listRows("episodes", { columns: "title" }),
      listRows("products", { columns: "title" }),
      listRows("posts", { columns: "title" }),
      listRows("media_items", { columns: "title" }),
      getSetting("quotes"),
      getSetting("links"),
    ]);
    const names = people.data?.length ? people.data : [...TEAM, ...ADVISORS];
    const out: PreviewSource[] = [
      { id: "people", texts: names.flatMap((m) => [m.name, m.role]) },
      { id: "episodes", texts: (eps.data?.length ? eps.data : EPISODES).map((e) => e.title) },
      { id: "products", texts: (prods.data ?? []).map((p) => p.title) },
      { id: "posts", texts: (posts.data ?? []).map((p) => p.title) },
      { id: "media", texts: (media.data ?? []).map((m) => m.title) },
      { id: "quotes", texts: (quotes.data?.items ?? []).flatMap((q) => [q.words, q.from]) },
      { id: "links", texts: [links.data?.email ?? LINKS_DEFAULT.email ?? "", COMPANY_DEFAULT.legal] },
    ];
    return { data: out.map((x) => ({ ...x, texts: x.texts.filter((t): t is string => Boolean(t && t.trim())) })), error: null };
  })();
}

/* ─── One page ───────────────────────────────────────────────────────────── */

type Draft = string | ImageValue | ListItem[] | null;
type Loaded = { rows: Record<string, ContentBlock>; defaults: Record<string, string> };
type StrandField = "description" | "name";
const STRAND_FIELDS = ["name", "description"] as const;
const strandKey = (slug: string, field: StrandField) => `strand.${slug}.${field}`;

function liveValue(def: BlockDef, row: ContentBlock | undefined, defaults: Record<string, string>): Draft {
  if (def.kind === "image") return row ? { url: row.value.url ?? "", alt: row.value.alt ?? "" } : null;
  if (def.kind === "list") return row?.value.items?.length ? row.value.items : (def.items ?? []);
  if (row && row.value.text && row.value.text.trim()) return row.value.text;
  return defaults[def.key] ?? "";
}

function same(a: Draft, b: Draft): boolean {
  if (typeof a === "string" || typeof b === "string") return a === b;
  if (Array.isArray(a) || Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b);
  if (a === null || b === null) return a === b;
  return a.url === b.url && a.alt === b.alt;
}

const isText = (def: BlockDef) => def.kind === "line" || def.kind === "paragraph";

/** The align, width and size an editor chose, without unset keys. */
function lookFrom(v: BlockValue | undefined): BlockLook {
  const out: BlockLook = {};
  if (v?.align) out.align = v.align;
  if (v?.crop) out.crop = v.crop;
  if (v?.width) out.width = v.width;
  if (v?.size) out.size = v.size;
  return out;
}
const sameLook = (a: BlockLook, b: BlockLook) => a.align === b.align && a.width === b.width && a.size === b.size && a.crop === b.crop;

function originalImage(def: BlockDef): { src: string; label: string; alt: string } | null {
  if (def.art) {
    const name = artLabel(def.art);
    return { src: `/art/line/${def.art}.webp`, alt: name, label: `${name[0].toUpperCase()}${name.slice(1)}` };
  }
  if (def.src) return { src: def.src, alt: def.label, label: "The original file" };
  const a = def.asset ? ASSETS[def.asset] : null;
  if (!a) return null;
  return { src: a.base ? `${a.base}.${a.fallback ?? "jpg"}` : "", alt: a.alt, label: a.label };
}

function PageEditor() {
  const { page: pageParam } = useParams();
  const pageDef = PAGES.find((p) => p.id === (pageParam ?? "home"));

  if (!pageDef) {
    return (
      <>
        <PageHeader back={{ to: "/admin/pages", label: "All pages" }} title="That page does not exist" />
        <EmptyState title="There is no page by that name to edit." body="Choose one from the list of pages." />
      </>
    );
  }
  return <PageForm key={pageDef.id} pageDef={pageDef} />;
}

function PageForm({ pageDef }: { pageDef: PageDef }) {
  const page: PageId = pageDef.id;
  const blocks = useMemo(() => blocksFor(page), [page]);
  const sections = useMemo(() => sectionsFor(page), [page]);
  const confirm = useConfirm();
  const save = useSaveState();

  const loaded = useLoad(async (): Promise<Result<Loaded>> => {
    const r = await listBlocks(page);
    if (r.error !== null) return r;
    const rows: Record<string, ContentBlock> = {};
    for (const row of r.data) rows[row.section_key] = row;
    return { data: { rows, defaults: await loadDefaults(page) }, error: null };
  }, [page]);

  const [rows, setRows] = useState<Record<string, ContentBlock>>({});
  const [defaults, setDefaults] = useState<Record<string, string>>({});
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  /* "Hide on the site", per block, as edited (saved value is rows[key].value.hidden). */
  const [hid, setHid] = useState<Record<string, boolean>>({});
  /* Align, width and size, per text block, as edited (saved: rows[key].value). */
  const [looks, setLooks] = useState<Record<string, BlockLook>>({});
  /* Whether the open block fits in the preview, as last measured. */
  const [fits, setFits] = useState<Record<string, Fit | null>>({});
  /* Section order as dragged, before "Save order". Null: as saved. */
  const [orderDraft, setOrderDraft] = useState<string[] | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const categories = useLoad(async (): Promise<Result<Category[]>> => (
    page === "journal" ? listRows("categories", { order: [{ column: "sort_order" }, { column: "name" }] }) : { data: [], error: null }
  ), [page]);
  const [savedStrands, setSavedStrands] = useState<Category[]>([]);
  const [strandDrafts, setStrandDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (categories.data) setSavedStrands(categories.data);
  }, [categories.data]);

  useEffect(() => {
    if (!loaded.data) return;
    setRows(loaded.data.rows);
    setDefaults(loaded.data.defaults);
    const next: Record<string, Draft> = {};
    for (const def of blocks) next[def.key] = liveValue(def, loaded.data.rows[def.key], loaded.data.defaults);
    setDrafts(next);
    setHid({});
    setLooks({});
    setOrderDraft(null);
    save.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded.data, blocks]);

  const live = (def: BlockDef) => liveValue(def, rows[def.key], defaults);
  const draftOf = (def: BlockDef): Draft => (def.key in drafts ? drafts[def.key] : live(def));
  const savedHidden = (def: BlockDef) => Boolean(rows[def.key]?.value.hidden);
  const hiddenOf = (def: BlockDef) => (def.key in hid ? hid[def.key] : savedHidden(def));
  const savedLook = (def: BlockDef) => lookFrom(rows[def.key]?.value);
  const lookOf = (def: BlockDef) => (def.key in looks ? looks[def.key] : savedLook(def));
  const isDirty = (def: BlockDef) => !same(draftOf(def), live(def)) || hiddenOf(def) !== savedHidden(def) || !sameLook(lookOf(def), savedLook(def));
  /** A removed picture on a changed block is a reset, not a save. */
  const isRemoval = (def: BlockDef) => def.kind === "image" && draftOf(def) === null && Boolean(rows[def.key]) && !hiddenOf(def);
  const fieldError = (def: BlockDef): string | null => {
    if (!isDirty(def) || isRemoval(def) || hiddenOf(def)) return null;
    const d = draftOf(def);
    if (def.kind === "list") {
      const items = (d as ListItem[] | null) ?? [];
      const error = blockValueError(def, items);
      if (error || page !== "home" || def.key !== PARTNERS_KEY) return error;
      const invalid = items.findIndex(({ href }) => !partnerWebsite(href ?? ""));
      return invalid < 0 ? null : `Partner ${invalid + 1} needs a full website address starting with https:// or http://.`;
    }
    return blockValueError(def, def.kind === "image" ? (d as ImageValue | null) ?? { url: "", alt: "" } : String(d ?? ""), defaults[def.key]);
  };
  const forget = (key: string) => {
    const drop = <T,>(m: Record<string, T>) => {
      const n = { ...m };
      delete n[key];
      return n;
    };
    setHid(drop);
    setLooks(drop);
  };

  const dirtyDefs = blocks.filter(isDirty);
  const strands = useMemo(() => page === "journal" && categories.data ? resolveStrands(savedStrands) : [], [page, categories.data, savedStrands]);
  const strandEdits = strands.map((strand) => {
    const values: Partial<Pick<Category, StrandField>> = {};
    for (const field of STRAND_FIELDS) {
      const current = field === "name" ? strand.name : strand.blurb;
      const draft = strandDrafts[strandKey(strand.slug, field)]?.trim();
      if (draft !== undefined && draft !== current) values[field] = draft;
    }
    return { strand, values };
  }).filter(({ values }) => Object.keys(values).length > 0);
  const dirtyCount = dirtyDefs.length + strandEdits.reduce((n, edit) => n + Object.keys(edit.values).length, 0);

  /* The visual side: what each block looks like on the page right now. */
  /* ?block=<key> opens that block, e.g. when a header link clicked on another page sends you here. */
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(() => params.get("block"));
  const [pickedInline, setPickedInline] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const targets = useMemo<PreviewTarget[]>(
    () =>
      [...blocks.map((def): PreviewTarget => {
        const v = liveValue(def, rows[def.key], defaults);
        if (def.kind === "image") {
          const a = def.asset ? ASSETS[def.asset] : null;
          return { key: def.key, kind: "image", texts: [], srcs: [a?.base ?? "", def.src ?? "", (v as ImageValue | null)?.url ?? ""].filter(Boolean) };
        }
        if (def.kind === "list") {
          const textFields = (def.fields ?? []).filter((f) => f.kind === "line" || f.kind === "paragraph").map((f) => f.name);
          const texts = ((v as ListItem[] | null) ?? []).flatMap((it) => textFields.map((n) => it[n] ?? "").flatMap((t) => [t, ...t.split(/\n\s*\n/)])).map((x) => x.trim()).filter(Boolean);
          return { key: def.key, kind: "text", texts, srcs: [] };
        }
        const text = String(v ?? "");
        const paras = text.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
        return { key: def.key, kind: "text", texts: [text, ...paras], srcs: [], split: def.multi };
      }), ...strands.flatMap((strand): PreviewTarget[] => STRAND_FIELDS.map((field) => ({
        key: strandKey(strand.slug, field),
        kind: "text",
        texts: [],
        srcs: [],
      })))],
    [blocks, rows, defaults, strands],
  );
  const [source, setSource] = useState<string | null>(null);
  const pick = (key: string) => {
    /* The header, footer and forms show on every page but belong to "site";
       on the site page itself the preview is the home page. */
    if (!blocks.some((b) => b.key === key)) {
      const other: PageId = page === "site" ? "home" : "site";
      if (findBlock(other, key)) {
        navigate(`/admin/pages/${other}?block=${encodeURIComponent(key)}`);
        return;
      }
    }
    setSource(null);
    setPickedInline(false);
    setSelected(key);
  };
  const pickInline = (key: string) => {
    setSource(null);
    setPickedInline(true);
    setSelected(key);
  };
  const pickSource = (id: string) => {
    setPickedInline(false);
    setSelected(null);
    setSource(id);
  };
  const sources = useSources();
  const allChanges = useLoad(() => listRows("content_blocks", { columns: "page, section_key" }), [reloadKey]);
  const changedBy = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of allChanges.data ?? []) m[r.page] = (m[r.page] ?? 0) + 1;
    return m;
  }, [allChanges.data]);
  const setDraft = (key: string, v: Draft) => setDrafts((d) => ({ ...d, [key]: v }));

  async function writeBlock(def: BlockDef): Promise<string | { error: string }> {
    const d = draftOf(def);
    const hidden = hiddenOf(def) ? { hidden: true } : {};
    const r =
      def.kind === "image"
        ? await saveBlock(page, def.key, "image", { url: (d as ImageValue | null)?.url ?? "", alt: ((d as ImageValue | null)?.alt ?? "").trim(), ...hidden, ...lookOf(def) })
        : def.kind === "list"
          ? await saveBlock(page, def.key, "text", { items: cleanItems(def, (d as ListItem[] | null) ?? []), ...hidden })
          : await saveBlock(page, def.key, "text", {
              text: def.kind === "line" ? cleanText(String(d ?? ""), { kind: "line" }) : String(d ?? "").trim(),
              ...hidden,
              ...lookOf(def),
            });
    if (r.error !== null) return { error: r.error };
    setRows((s) => ({ ...s, [def.key]: r.data }));
    setDraft(def.key, liveValue(def, r.data, defaults));
    forget(def.key);
    return "Saved";
  }

  async function removeBlock(def: BlockDef): Promise<string | { error: string }> {
    const r = await resetBlock(page, def.key);
    if (r.error !== null) return { error: r.error };
    setRows((s) => {
      const next = { ...s };
      delete next[def.key];
      return next;
    });
    setDraft(def.key, liveValue(def, undefined, defaults));
    forget(def.key);
    return def.kind === "image" ? (def.art ? "Drawing put back" : "Original picture put back") : def.kind === "list" ? "Original list put back" : "Reset to the original wording";
  }

  async function resetOne(def: BlockDef) {
    const ok = await confirm({
      title: `Put "${def.label}" back to the original?`,
      body:
        def.kind === "image"
          ? def.art
            ? "The picture you uploaded will stop showing on the site and the drawing shows instead."
            : "The picture you uploaded will stop showing on the site and the original picture shows instead."
          : def.kind === "list"
          ? "Your saved list will be removed and the page shows its original items again."
          : "The wording you saved will be removed and the page shows the original wording again.",
      confirmLabel: "Reset to the original",
    });
    if (!ok) return;
    setBusyKey(def.key);
    await save.run(() => removeBlock(def));
    setBusyKey(null);
  }

  async function writeStrand({ strand, values }: (typeof strandEdits)[number]): Promise<Result<Category>> {
    if (strand.id) return updateRow("categories", strand.id, values);
    const inserted = await insertRow("categories", {
      slug: strand.slug,
      sort_order: Math.max(0, ...savedStrands.map((row) => row.sort_order)) + 1,
      name: strand.name,
      description: strand.blurb,
      ...values,
    });
    if (!inserted.error) return inserted;
    const concurrent = await listRows("categories", { eq: { slug: strand.slug }, limit: 1 });
    const existing = concurrent.data?.[0];
    return existing ? updateRow("categories", existing.id, values) : inserted;
  }

  async function saveAll() {
    if (dirtyCount === 0 || save.saving || busyKey !== null) return;
    const bad = dirtyDefs.find((def) => fieldError(def));
    if (bad) return save.fail(`"${bad.label}" cannot be saved yet. ${fieldError(bad)}`);
    const nameless = strandEdits.find(({ values }) => values.name === "");
    if (nameless) return save.fail(`"${nameless.strand.name}" needs a strand name.`);
    const removals = dirtyDefs.filter(isRemoval);
    if (removals.length) {
      const ok = await confirm({
        title: removals.length === 1 ? "Put one picture back to the original?" : `Put ${removals.length} pictures back to the original?`,
        body: "The pictures you removed will show the original again. Everything else you changed is saved as well.",
        confirmLabel: "Save changes",
      });
      if (!ok) return;
    }
    await save.run(async () => {
      let n = 0;
      const refresh = () => {
        if (n > 0) setReloadKey((k) => k + 1);
      };
      const failure = (error: string) => {
        refresh();
        return { error: n ? `${n} of your changes saved, then something went wrong. ${error}` : error };
      };
      for (const def of dirtyDefs) {
        const r = isRemoval(def) ? await removeBlock(def) : await writeBlock(def);
        if (typeof r !== "string") return failure(r.error);
        n++;
      }
      for (const edit of strandEdits) {
        const r = await writeStrand(edit);
        if (r.error !== null) return failure(r.error);
        const row = r.data;
        setSavedStrands((current) => [...current.filter((strand) => strand.id !== row.id), row]);
        setStrandDrafts((drafts) => {
          const next = { ...drafts };
          for (const field of STRAND_FIELDS) delete next[strandKey(row.slug, field)];
          return next;
        });
        n += Object.keys(edit.values).length;
      }
      refresh();
      return `Saved ${n} ${n === 1 ? "change" : "changes"}`;
    });
  }

  /* Whole sections: a `section:<name>` row with { hidden: true }. Saved at
     once, outside the Save bar, because it is a switch rather than wording. */
  const sectionHidden = (name: string) => Boolean(rows[`section:${name}`]?.value.hidden);
  async function toggleSection(name: string) {
    const key = `section:${name}`;
    const hide = !sectionHidden(name);
    if (hide) {
      const ok = await confirm({
        title: `Hide "${name}" on the site?`,
        body: "That whole part of the page stops showing. You can show it again from Everything on this page.",
        confirmLabel: "Hide section",
      });
      if (!ok) return;
    }
    setBusyKey(key);
    await save.run(async () => {
      if (hide) {
        const r = await saveBlock(page, key, "text", { hidden: true });
        if (r.error !== null) return { error: r.error };
        setRows((s) => ({ ...s, [key]: r.data }));
      } else {
        const r = await resetBlock(page, key);
        if (r.error !== null) return { error: r.error };
        setRows((s) => {
          const n = { ...s };
          delete n[key];
          return n;
        });
      }
      setTimeout(() => setReloadKey((k) => k + 1), 600);
      return hide ? `"${name}" hidden` : `"${name}" showing again`;
    });
    setBusyKey(null);
  }

  /* Section order: pages that render through <PageSections> (ORDERABLE in their cms.ts). */
  const orderable = useMemo(() => orderFor(page), [page]);
  const slots = useMemo(() => (orderable ? orderable.sections.map((id) => ({ id, pinned: orderable.pinned?.includes(id) })) : []), [orderable]);
  const savedIds = (rows["layout.order"]?.value.items ?? []).map((it) => it.id);
  const savedOrder = orderable ? resolveOrder(slots, savedIds) : [];
  const order = orderDraft ?? savedOrder;
  const orderDirty = orderDraft !== null && orderDraft.join("|") !== savedOrder.join("|");
  const movable = order.filter((id) => !slots.find((x) => x.id === id)?.pinned);
  const setMovable = (next: string[]) => setOrderDraft(resolveOrder(slots, next));
  const dragSection = useDragOrder(movable, setMovable);
  const moveSection = (id: string, dir: -1 | 1) => {
    const i = movable.indexOf(id);
    const next = [...movable];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setMovable(next);
  };
  async function saveOrder(original: boolean) {
    if (original) {
      const ok = await confirm({ title: "Put the sections back in their original order?", body: "The page shows its sections in the order they were designed in.", confirmLabel: "Put the original order back" });
      if (!ok) return;
    }
    setBusyKey("layout.order");
    await save.run(async () => {
      if (original) {
        const r = await resetBlock(page, "layout.order");
        if (r.error !== null) return { error: r.error };
        setRows((s) => {
          const n = { ...s };
          delete n["layout.order"];
          return n;
        });
      } else {
        const r = await saveBlock(page, "layout.order", "text", { items: order.map((id) => ({ id })) });
        if (r.error !== null) return { error: r.error };
        setRows((s) => ({ ...s, ["layout.order"]: r.data }));
      }
      setOrderDraft(null);
      setTimeout(() => setReloadKey((k) => k + 1), 600);
      return original ? "Original order put back" : "Order of sections saved";
    });
    setBusyKey(null);
  }
  /* The editor's list of sections: the orderable ones in their current order, then the rest. */
  const listed = orderable
    ? [...order.map((id) => sections.find((x) => x.section === id) ?? { section: id, blocks: [] as BlockDef[] }), ...sections.filter((x) => !order.includes(x.section))]
    : sections;

  /* What the preview shows before saving: unsaved wording and every look choice. */
  const liveTexts: Record<string, LiveText> = {};
  const inlineText: Record<string, InlineText> = {};
  const lookValues: Record<string, BlockValue> = {};
  for (const def of blocks) {
    if (def.kind === "image") {
      /* A url marks it as a picture for lookCss; any non-empty one will do. */
      const url = (draftOf(def) as ImageValue | null)?.url || "x";
      lookValues[def.key] = { ...lookOf(def), url };
      continue;
    }
    if (!isText(def)) continue;
    const d = String(draftOf(def) ?? "");
    if (!same(draftOf(def), live(def))) liveTexts[def.key] = { text: d, multi: def.kind === "paragraph" };
    if (loaded.data && !hiddenOf(def)) inlineText[def.key] = { text: d, kind: def.kind === "line" ? "line" : "paragraph", label: def.label };
    lookValues[def.key] = { ...lookOf(def), text: d };
  }
  for (const strand of strands) {
    for (const field of STRAND_FIELDS) {
      const key = strandKey(strand.slug, field);
      const current = field === "name" ? strand.name : strand.blurb;
      const text = strandDrafts[key] ?? current;
      inlineText[key] = { text, kind: field === "name" ? "line" : "paragraph", label: `${strand.name} ${field}` };
      if (text !== current) liveTexts[key] = { text, multi: false };
    }
  }
  const updateInline = (key: string, text: string) => {
    if (key.startsWith("strand.")) setStrandDrafts((drafts) => ({ ...drafts, [key]: text }));
    else setDraft(key, text);
  };

  const changed = Object.keys(rows).filter((k) => blocks.some((b) => b.key === k)).length;
  const sel = selected ? blocks.find((b) => b.key === selected) ?? null : null;
  const src = source ? SOURCES[source] : null;
  const selectedStrand = pickedInline ? strands.find(({ slug }) => STRAND_FIELDS.some((field) => strandKey(slug, field) === selected)) : undefined;

  const card = (def: BlockDef) => (
    <div key={def.key} id={`blk-${def.key}`} className="pg-block-wrap">
      <BlockCard
        page={page}
        def={def}
        draft={draftOf(def)}
        original={defaults[def.key]}
        changed={Boolean(rows[def.key])}
        dirty={isDirty(def)}
        removal={isRemoval(def)}
        error={fieldError(def)}
        inline={pickedInline}
        busy={busyKey === def.key}
        saving={save.saving}
        onChange={(v) => setDraft(def.key, v)}
        onReset={() => resetOne(def)}
        onUndo={() => {
          setDraft(def.key, live(def));
          forget(def.key);
        }}
        hidden={hiddenOf(def)}
        onHidden={(v) => setHid((h) => ({ ...h, [def.key]: v }))}
        look={lookOf(def)}
        onLook={(v) => setLooks((m) => ({ ...m, [def.key]: v }))}
        fit={fits[def.key] ?? null}
      />
    </div>
  );

  return (
    <div className="pg-editor">
      <div className="pg-editor__page">
        <div className="pg-editor__head">
          <h1>{pageDef.label}</h1>
          <span className="pg-editor__meta">{changed ? `${changed} changed from the original` : "As originally written"}</span>
          {!["home", "site", "404"].includes(page) && <PageSwitch page={page} label={pageDef.label} />}
          <a href={pageDef.path} target="_blank" rel="noreferrer" className="btn btn-sm pg-editor__open">
            Open the page
          </a>
        </div>
        {loaded.error && (
          <div className="adm-stack mb-3">
            <Notice tone="error">Could not load this page's words. {loaded.error}</Notice>
            <AdminButton variant="quiet" onClick={loaded.reload}>Try again</AdminButton>
          </div>
        )}
        {categories.error && (
          <div className="adm-stack mb-3">
            <Notice tone="error">Could not load Journal strands. {categories.error}</Notice>
            <AdminButton variant="quiet" onClick={categories.reload}>Try again</AdminButton>
          </div>
        )}
        <PagePreview
          path={pageDef.path}
          targets={targets}
          sources={sources.data ?? []}
          selected={selected}
          onPick={pick}
          onPickSource={pickSource}
          inlineText={inlineText}
          onInlinePick={pickInline}
          onInlineChange={updateInline}
          saving={save.saving || busyKey !== null}
          reloadKey={reloadKey}
          page={page}
          live={liveTexts}
          looks={lookValues}
          onFit={(key, fit) => setFits((m) => (JSON.stringify(m[key] ?? null) === JSON.stringify(fit) ? m : { ...m, [key]: fit }))}
        />
      </div>

      <aside className="pg-editor__side" aria-label="Editing">
        <section className="pg-editor__panel" aria-live="polite">
          {loaded.loading && !loaded.data && <p className="adm-muted" role="status">Loading...</p>}
          {loaded.data && sel && (
            <>
              <div className="pg-editor__panelhead">
                <span>Editing: {sectionOf(sections, sel.key)}</span>
                <button type="button" className="adm-linkbtn pg-sechide" onClick={() => toggleSection(sectionOf(sections, sel.key))} disabled={busyKey !== null}>
                  {sectionHidden(sectionOf(sections, sel.key)) ? "Show this section" : "Hide this section"}
                </button>
                <button type="button" className="pg-x" onClick={() => setSelected(null)} aria-label="Close">
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </button>
              </div>
              {card(sel)}
            </>
          )}
          {src && (
            <div className="pg-src">
              <p className="pg-src__tag">Edited elsewhere</p>
              <h2>{src.label}</h2>
              <p>{src.what} Change it there and this page follows.</p>
              <Link to={src.path} className="btn btn-primary">Go to {src.label}</Link>
              <button type="button" className="adm-linkbtn" onClick={() => setSource(null)}>Back</button>
            </div>
          )}
          {selectedStrand && (
            <div className="pg-src">
              <h2>Journal strand</h2>
              <p>Edit the strand here or in the preview, then select Save changes.</p>
              <TextInput
                label="Strand name"
                value={inlineText[strandKey(selectedStrand.slug, "name")].text}
                onChange={(value) => updateInline(strandKey(selectedStrand.slug, "name"), value)}
              />
              <TextArea
                label="Strand description"
                value={inlineText[strandKey(selectedStrand.slug, "description")].text}
                onChange={(value) => updateInline(strandKey(selectedStrand.slug, "description"), value)}
                rows={4}
              />
              <Link to="/admin/journal/strands" className="adm-linkbtn">Manage strands</Link>
            </div>
          )}
          {loaded.data && !sel && !src && !pickedInline && (
            <div className="pg-hint">
              <b>
                <span aria-hidden="true">&larr;</span> Click the page to edit it
              </b>
              <ol>
                <li>Click outlined text and type on the page.</li>
                <li>Click pictures and lists to open their controls here.</li>
                <li>Press Save changes.</li>
              </ol>
              <span className="pg-hint__note">Dotted outline: it's edited in another section. Click it to see where.</span>
            </div>
          )}
        </section>

        <SiteMenu current={page} changed={changedBy} />

        {loaded.data && (
          <details className="pg-all" open={sections.some((x) => sectionHidden(x.section)) || orderDirty || undefined}>
            <summary>Everything on this page <b>{blocks.length}</b></summary>
            {orderable && (
              <div className="pg-order">
                <p className="adm-muted">Drag a section, or use the arrows, to change the order on the page.</p>
                <div className="pg-order__act">
                  <AdminButton size="sm" onClick={() => saveOrder(false)} disabled={!orderDirty || busyKey !== null} busy={busyKey === "layout.order" && orderDirty} busyLabel="Saving">
                    Save order
                  </AdminButton>
                  {orderDirty && (
                    <AdminButton variant="quiet" size="sm" onClick={() => setOrderDraft(null)}>
                      Undo
                    </AdminButton>
                  )}
                  {rows["layout.order"] && !orderDirty && (
                    <AdminButton variant="danger" size="sm" onClick={() => saveOrder(true)} disabled={busyKey !== null}>
                      Put the original order back
                    </AdminButton>
                  )}
                </div>
              </div>
            )}
            {listed.map((sec) => {
              const inOrder = orderable ? order.includes(sec.section) : false;
              const pinned = inOrder && Boolean(slots.find((x) => x.id === sec.section)?.pinned);
              const mi = movable.indexOf(sec.section);
              return (
              <div key={sec.section} className="pg-all__sec" data-hidden={sectionHidden(sec.section) || undefined} {...(inOrder && !pinned ? dragSection(mi) : {})}>
                <div className="pg-all__sechead">
                  {inOrder &&
                    (pinned ? (
                      <span className="pg-order__pin" title="Stays at the top of the page" aria-label="Pinned, does not move">
                        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2h4l-.6 4 2.6 2.4V10H4V8.4L6.6 6 6 2zM8 10v4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" /></svg>
                      </span>
                    ) : (
                      <span className="pg-list__grip" aria-hidden="true" title="Drag to reorder">⋮⋮</span>
                    ))}
                  <span>{sec.section}</span>
                  {inOrder && !pinned && (
                    <MoveButtons label={sec.section} first={mi === 0} last={mi === movable.length - 1} onUp={() => moveSection(sec.section, -1)} onDown={() => moveSection(sec.section, 1)} />
                  )}
                  {sectionHidden(sec.section) && <i data-s="hidden">Hidden</i>}
                  <button type="button" className="adm-linkbtn" onClick={() => toggleSection(sec.section)} disabled={busyKey !== null}>
                    {sectionHidden(sec.section) ? "Show" : "Hide"}
                  </button>
                </div>
                <ul>
                  {sec.blocks.map((def) => (
                    <li key={def.key}>
                      <button type="button" className="pg-all__item" aria-current={def.key === selected || undefined} onClick={() => pick(def.key)}>
                        <span>{def.label}</span>
                        {isDirty(def) ? <i data-s="dirty">Not saved</i> : hiddenOf(def) ? <i data-s="hidden">Hidden</i> : rows[def.key] ? <i data-s="changed">Changed</i> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              );
            })}
          </details>
        )}
      </aside>

      {loaded.data && (
        <SaveBar status={save.status} dirty={dirtyCount > 0} onSave={saveAll} saveLabel={dirtyCount > 1 ? `Save ${dirtyCount} changes` : "Save changes"} disabled={dirtyCount === 0} />
      )}
    </div>
  );
}

/** Trimmed fields, in the registry's field order, nothing else stored. */
function cleanItems(def: BlockDef, items: ListItem[]): ListItem[] {
  return items.map((it) =>
    Object.fromEntries(
      (def.fields ?? []).map((f) => {
        const v = it[f.name] ?? "";
        /* Line fields are tidied (stray spaces, markdown, ".."); web addresses are left alone. */
        return [f.name, f.kind === "line" && fieldLengthRule(def, f) ? cleanText(v, { kind: "line" }) : v.trim()];
      }),
    ),
  );
}

/** At most `n` lines: anything past the last becomes part of it. */
function capLines(v: string, n: number): string {
  const lines = v.split("\n");
  return lines.length <= n ? v : [...lines.slice(0, n - 1), lines.slice(n - 1).join(" ")].join("\n");
}

/* ─── A text field with the length guardrails and the paste cleaner ─────── */

function CmsText({
  kind,
  multiline = kind === "paragraph",
  label,
  value,
  onChange,
  rule,
  hint,
  error,
  rows,
  url = false,
}: {
  kind: "line" | "paragraph";
  /** A box that takes line breaks (every paragraph, and line blocks). */
  multiline?: boolean;
  label: string;
  value: string;
  onChange: (v: string) => void;
  rule: LengthRule | null;
  hint?: string;
  error?: string | null;
  rows?: number;
  /** A web-address field: no URL warning and no cleaning on paste. */
  url?: boolean;
}) {
  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    if (url) return;
    const raw = e.clipboardData.getData("text/plain");
    if (!raw) return;
    e.preventDefault();
    const el = e.currentTarget;
    const clean = cleanText(raw, { kind, paste: true });
    const a = el.selectionStart ?? value.length;
    const b = el.selectionEnd ?? value.length;
    onChange(value.slice(0, a) + clean + value.slice(b));
    requestAnimationFrame(() => el.setSelectionRange(a + clean.length, a + clean.length));
  };
  const n = visibleLength(value.trim());
  const over = rule ? n > rule.max : false;
  const long = rule ? !over && n > rule.warnAt : false;
  const props = { label, value, onChange, hint, error, onPaste };
  return (
    <div className="pg-text">
      {multiline ? <TextArea {...props} rows={rows} /> : <TextInput {...props} />}
      {rule && (
        <p className="pg-meter" data-tone={over ? "over" : long ? "long" : undefined}>
          <span>
            {n} of about {rule.designed}
          </span>
          {rule.locked && <span>Short label: keep it short</span>}
        </p>
      )}
      {long && <p className="pg-note" data-tone="long">Longer than this spot was designed for. Check the preview.</p>}
      {over && !error && <p className="pg-note" data-tone="over">Too long to save: this spot holds {rule!.max} characters at most.</p>}
      {kind === "line" && !url && looksLikeUrl(value) && <p className="pg-note" data-tone="long">This looks like a web address. Use the title of the item here.</p>}
    </div>
  );
}

/* ─── Align, width and size of one text block ───────────────────────────── */

function LookChoices({ look, onLook }: { look: BlockLook; onLook: (v: BlockLook) => void }) {
  const set = <K extends keyof BlockLook>(k: K, v: string) => {
    const next = { ...look };
    if (v) next[k] = v as BlockLook[K];
    else delete next[k];
    onLook(next);
  };
  const any = Boolean(look.align || look.width || look.size);
  return (
    <details className="pg-look" open={any || undefined}>
      <summary>Position and size{any ? " (changed)" : ""}</summary>
      <Segmented
        label="Line up"
        value={look.align ?? ""}
        onChange={(v) => set("align", v)}
        options={[
          { value: "", label: "As designed" },
          { value: "left", label: "Left" },
          { value: "center", label: "Centre" },
          { value: "right", label: "Right" },
        ]}
      />
      <Segmented
        label="Width"
        value={look.width ?? ""}
        onChange={(v) => set("width", v)}
        options={[
          { value: "narrow", label: "Narrow" },
          { value: "", label: "As designed" },
          { value: "wide", label: "Wide" },
        ]}
      />
      <Segmented
        label="Size"
        value={look.size ?? ""}
        onChange={(v) => set("size", v)}
        options={[
          { value: "smaller", label: "Smaller" },
          { value: "", label: "As designed" },
          { value: "larger", label: "Larger" },
        ]}
      />
    </details>
  );
}

function sectionOf(sections: { blocks: BlockDef[]; section: string }[], key: string) {
  return sections.find((s) => s.blocks.some((b) => b.key === key))?.section ?? "";
}

/* ─── One block ──────────────────────────────────────────────────────────── */

function BlockCard({
  page,
  def,
  draft,
  original,
  changed,
  dirty,
  removal,
  error,
  inline,
  busy,
  saving,
  onChange,
  onReset,
  onUndo,
  hidden,
  onHidden,
  look,
  onLook,
  fit,
}: {
  hidden: boolean;
  onHidden: (v: boolean) => void;
  look: BlockLook;
  onLook: (v: BlockLook) => void;
  fit: Fit | null;
  page: PageId;
  def: BlockDef;
  draft: Draft;
  /** The page's own wording, or undefined when this copy of the site has not exported it yet. */
  original: string | undefined;
  changed: boolean;
  dirty: boolean;
  removal: boolean;
  error: string | null;
  inline: boolean;
  busy: boolean;
  saving: boolean;
  onChange: (v: Draft) => void;
  onReset: () => void;
  /** Puts the field back to what is saved, without touching the site. */
  onUndo: () => void;
}) {
  const hint =
    def.kind === "image" || def.kind === "list"
      ? undefined
      : [
          def.multi ? "Leave a blank line between paragraphs." : null,
          def.kind === "line" ? "Shift+Enter starts a new line (3 at most)." : "Shift+Enter starts a new line.",
          def.emphasis ? "Put *stars* around the words to highlight." : null,
          original === undefined ? "The original wording is not available in this copy of the site yet." : null,
        ]
          .filter(Boolean)
          .join(" ") || undefined;

  const text = typeof draft === "string" ? draft : "";
  const rows = Math.min(14, Math.max(3, Math.ceil(text.length / 70) + (text.match(/\n/g)?.length ?? 0) + 1));
  const showOriginal = def.kind !== "image" && def.kind !== "list" && (changed || dirty) && original !== undefined && original !== text;
  const asset = def.kind === "image" ? originalImage(def) : null;
  const rule = blockLengthRule(def, original);

  let field;
  if (inline && isText(def)) {
    field = (
      <div className="pg-text">
        <p className="field-label">{def.label}</p>
        {def.emphasis && <p className="adm-hint">Put *stars* around the words to highlight.</p>}
        {error && <p className="adm-error">{error}</p>}
      </div>
    );
  } else if (def.kind === "image") {
    field = (
      <ImageUpload
        label={def.label}
        value={draft as ImageValue | null}
        onChange={onChange}
        folder={`pages/${page}`}
        hint={def.art && asset ? `Original: ${asset.alt}. Upload a picture to show it here instead.` : asset && !asset.src ? `${asset.label}. ${IMAGE_RULES.label}.` : undefined}
        defaultPreview={asset?.src ? { src: asset.src, alt: asset.alt } : undefined}
        error={error}
      />
    );
  } else if (def.kind === "list") {
    field = <ListEditor page={page} def={def} items={(draft as ListItem[] | null) ?? []} onChange={onChange} error={error} />;
  } else if (def.kind === "paragraph") {
    field = <CmsText kind="paragraph" label={def.label} value={text} onChange={onChange} rows={rows} hint={hint} error={error} rule={rule} />;
  } else {
    /* A box that grows with the line, so a long headline is read whole
       while it is edited. Up to three lines the editor breaks by hand. */
    field = (
      <CmsText
        kind="line"
        multiline
        label={def.label}
        value={text}
        onChange={(v) => onChange(capLines(v, 3))}
        rows={Math.min(4, Math.max(1, Math.ceil(text.length / 60) + (text.match(/\n/g)?.length ?? 0)))}
        hint={hint}
        error={error}
        rule={rule}
      />
    );
  }

  let state;
  if (dirty) state = <StatusPill tone="alert">{removal ? "Picture removed, not saved yet" : "Not saved yet"}</StatusPill>;
  else if (hidden) state = <StatusPill tone="off">Hidden on the site</StatusPill>;
  else if (changed) state = <StatusPill tone="warn">Changed from the original</StatusPill>;
  else state = <span className="adm-muted">{def.kind === "image" ? (def.art ? "The drawing" : "The original picture") : def.kind === "list" ? "The original list" : "As originally written"}</span>;

  return (
    <div className="adm-card pg-block" data-hidden={hidden || undefined}>
      <Checkbox
        label="Hide on the site"
        checked={hidden}
        onChange={onHidden}
        hint={hidden ? "This won't show on the site once you save. Untick to bring it back." : undefined}
      />
      {field}
      {showOriginal && (
        <p className="pg-original">
          <strong>Original wording</strong>
          {original}
        </p>
      )}
      {fit && !hidden && def.kind !== "image" && (
        <p className="pg-fit" data-ok={fit.problems.length === 0 || undefined} role="status">
          {fit.problems.length === 0
            ? `Fits on ${fit.device === "desk" ? "desktop" : "a phone"}`
            : `On ${fit.device === "desk" ? "desktop" : "a phone"}: ${fit.problems.join(". ")}.`}
        </p>
      )}
      {isText(def) && <LookChoices look={look} onLook={onLook} />}
      {def.kind === "image" && !def.src && <PictureChoices look={look} onLook={onLook} />}
      {def.kind === "image" && changed && asset?.src && (
        <p className="pg-original">
          <strong>{def.art ? "Original" : "Original picture"}</strong>
          {def.art ? `${asset.label}.` : asset.alt}
          <img className="pg-original__img" src={asset.src} alt="" />
        </p>
      )}
      <div className="pg-block__foot">
        {state}
        <div className="pg-block__actions">
          {dirty && (
            <AdminButton variant="quiet" size="sm" onClick={onUndo} disabled={busy || saving}>
              Undo
            </AdminButton>
          )}
          {changed && !removal && (
            <AdminButton variant="danger" size="sm" onClick={onReset} busy={busy} busyLabel="Resetting" disabled={saving}>
              {def.kind === "image" ? (def.art ? "Put the drawing back" : "Put the original picture back") : def.kind === "list" ? "Put the original list back" : "Reset to the original wording"}
            </AdminButton>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── A list: add, remove, reorder ──────────────────────────────────────── */

/** Native drag and drop for a list, with the up and down buttons kept for
 *  keyboards and phones. */
function useDragOrder<T>(items: T[], onChange: (v: T[]) => void) {
  const [from, setFrom] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  return (i: number) => ({
    draggable: true,
    "data-drag-over": over === i && from !== null && from !== i ? "" : undefined,
    onDragStart: (e: DragEvent) => {
      setFrom(i);
      e.dataTransfer.effectAllowed = "move";
    },
    onDragOver: (e: DragEvent) => {
      if (from === null) return;
      e.preventDefault();
      setOver(i);
    },
    onDragEnd: () => {
      setFrom(null);
      setOver(null);
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      if (from !== null && from !== i) {
        const next = [...items];
        const [moved] = next.splice(from, 1);
        next.splice(i, 0, moved);
        onChange(next);
      }
      setFrom(null);
      setOver(null);
    },
  });
}

function GalleryField({ label, folder, value, onChange }: { label: string; value: string; folder: string; onChange: (v: string) => void }) {
  const pics = parseGallery(value);
  const set = (next: { url: string; alt: string }[]) => onChange(JSON.stringify(next));
  const drag = useDragOrder(pics, set);
  const swap = (a: number, b: number) => {
    const next = [...pics];
    [next[a], next[b]] = [next[b], next[a]];
    set(next);
  };
  return (
    <fieldset className="pg-gal">
      <legend>{label}</legend>
      {pics.length > 0 && (
        <ul className="pg-gal__grid">
          {pics.map((p, i) => (
            <li key={`${p.url}-${i}`} className="pg-gal__item" {...drag(i)}>
              <img src={p.url} alt="" />
              <TextInput label={`Describe picture ${i + 1}`} value={p.alt} onChange={(v) => set(pics.map((x, j) => (j === i ? { ...x, alt: v } : x)))} />
              <div className="pg-gal__act">
                <MoveButtons label={`Picture ${i + 1}`} first={i === 0} last={i === pics.length - 1} onUp={() => swap(i, i - 1)} onDown={() => swap(i, i + 1)} />
                <AdminButton variant="danger" size="sm" onClick={() => set(pics.filter((_, j) => j !== i))}>
                  Remove
                </AdminButton>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ImageUpload label="Add a picture" value={null} onChange={(v) => v && set([...pics, { url: v.url, alt: v.alt }])} folder={folder} />
    </fieldset>
  );
}

function ListField({ page, f, it, set, rule }: { page: PageId; set: (patch: ListItem) => void; f: ListField; it: ListItem; rule: LengthRule | null }) {
  const v = it[f.name] ?? "";
  if (f.kind === "choice")
    return <Segmented label={f.label} value={v || f.options?.[0]?.value || ""} onChange={(x: string) => set({ [f.name]: x })} options={f.options ?? []} />;
  if (f.kind === "image")
    return (
      <ImageUpload
        label={f.label}
        value={v ? { url: v, alt: it.alt ?? "" } : null}
        onChange={(x) => set({ [f.name]: x?.url ?? "", alt: x?.alt ?? "" })}
        folder={`pages/${page}`}
      />
    );
  if (f.kind === "gallery") return <GalleryField label={f.label} folder={`pages/${page}`} value={v} onChange={(x) => set({ [f.name]: x })} />;
  if (f.kind === "paragraph")
    return (
      <CmsText
        kind="paragraph"
        label={f.label}
        value={v}
        onChange={(x) => set({ [f.name]: x })}
        rows={Math.min(8, Math.max(2, Math.ceil(v.length / 60)))}
        hint={f.optional ? "Optional." : undefined}
        rule={rule}
      />
    );
  return <CmsText kind="line" label={f.label} value={v} onChange={(x) => set({ [f.name]: x })} hint={f.optional ? "Optional." : undefined} rule={rule} url={!rule} />;
}

function ListEditor({ page, def, items, onChange, error }: { items: ListItem[]; page: PageId; onChange: (v: ListItem[]) => void; error: string | null; def: BlockDef }) {
  const fields = def.fields ?? [];
  const what = def.itemLabel ?? "item";
  const Name = `${what[0].toUpperCase()}${what.slice(1)}`;
  const max = def.max ?? 30;
  const min = def.min ?? 1;
  /* An image field carries its own description box, so a separate "alt" line is not shown. */
  const hasImage = fields.some((f) => f.kind === "image");
  const set = (i: number, patch: ListItem) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i: number, dir: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };
  const drag = useDragOrder(items, onChange);
  const blank = (): ListItem => Object.fromEntries(fields.map((f) => [f.name, f.kind === "choice" ? (f.options?.[0]?.value ?? "") : f.kind === "gallery" ? "[]" : ""]));
  return (
    <fieldset className="pg-list">
      <legend>{def.label}</legend>
      {items.length === 0 && def.slot && <p className="adm-muted">Nothing here yet. Add a section and choose words, a picture, picture and words, or a gallery.</p>}
      <ol className="pg-list__items">
        {items.map((it, i) => (
          <li key={i} className="pg-list__item" {...drag(i)}>
            <div className="pg-list__head">
              <span className="pg-list__grip" aria-hidden="true" title="Drag to reorder">⋮⋮</span>
              <b>
                {Name} {i + 1}
              </b>
              <MoveButtons label={`${Name} ${i + 1}`} first={i === 0} last={i === items.length - 1} onUp={() => move(i, -1)} onDown={() => move(i, 1)} />
            </div>
            {fields
              .filter((f) => !(f.when && !f.when.includes(it.type ?? "")) && !(hasImage && f.name === "alt"))
              .map((f) => (
                <ListField key={f.name} page={page} f={f} it={it} set={(patch) => set(i, patch)} rule={fieldLengthRule(def, f)} />
              ))}
            <div>
              <AdminButton variant="danger" size="sm" onClick={() => onChange(items.filter((_, j) => j !== i))} disabled={items.length <= min}>
                Remove {what} {i + 1}
              </AdminButton>
            </div>
          </li>
        ))}
      </ol>
      {error && <Notice tone="error">{error}</Notice>}
      <AdminButton variant="quiet" size="sm" onClick={() => onChange([...items, blank()])} disabled={items.length >= max}>
        Add a {what}
      </AdminButton>
    </fieldset>
  );
}

/* "Show this page on the website". Saved on page "site" as `page.<id>`
   { hidden: true } so the menu and footer, which read "site", know without
   loading every page. Off: gone from the menu, footer and links, and the
   address reads as not found. Still editable here. */
function PageSwitch({ page, label }: { page: string; label: string }) {
  const key = `page.${page}`;
  const site = useLoad(() => listBlocks("site"), []);
  const [off, setOff] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const confirm = useConfirm();
  const saved = Boolean(site.data?.find((r) => r.section_key === key)?.value.hidden);
  const hidden = off ?? saved;
  async function flip(show: boolean) {
    if (!show) {
      const ok = await confirm({
        title: `Take "${label}" off the website?`,
        body: "It leaves the menu, the footer and every link to it, and its address shows Page not found. You can still edit it here and switch it back on at any time.",
        confirmLabel: "Take it off",
      });
      if (!ok) return;
    }
    setBusy(true);
    const r = show ? await resetBlock("site", key) : await saveBlock("site", key, "text", { hidden: true });
    setBusy(false);
    if (r.error === null) setOff(!show);
  }
  if (site.loading && !site.data) return null;
  return (
    <span className="pg-editor__switch">
      <Checkbox label="Show this page on the website" checked={!hidden} disabled={busy} onChange={flip} />
    </span>
  );
}

/* Pictures: how the crop sits, which side, how big. Saved with the picture. */
function PictureChoices({ look, onLook }: { look: BlockLook; onLook: (v: BlockLook) => void }) {
  const set = <K extends keyof BlockLook>(k: K, v: string) => {
    const next = { ...look };
    if (v) next[k] = v as BlockLook[K];
    else delete next[k];
    onLook(next);
  };
  const any = Boolean(look.align || look.size || look.crop);
  return (
    <details className="pg-look" open={any || undefined}>
      <summary>Position and size{any ? " (changed)" : ""}</summary>
      <Segmented
        label="Crop"
        value={look.crop ?? ""}
        onChange={(v) => set("crop", v)}
        options={[
          { value: "top", label: "Keep the top" },
          { value: "", label: "Keep the middle" },
          { value: "bottom", label: "Keep the bottom" },
          { value: "whole", label: "Whole picture" },
        ]}
      />
      <Segmented
        label="Line up"
        value={look.align ?? ""}
        onChange={(v) => set("align", v)}
        options={[
          { value: "", label: "As designed" },
          { value: "left", label: "Left" },
          { value: "center", label: "Centre" },
          { value: "right", label: "Right" },
        ]}
      />
      <Segmented
        label="Size"
        value={look.size ?? ""}
        onChange={(v) => set("size", v)}
        options={[
          { value: "smaller", label: "Smaller" },
          { value: "", label: "As designed" },
          { value: "larger", label: "Larger" },
        ]}
      />
    </details>
  );
}
