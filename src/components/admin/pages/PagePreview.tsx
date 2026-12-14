import { useState, useRef, useEffect, useCallback } from "react";
import { Segmented } from "@/components/admin/kit";
import { cleanText } from "@/lib/blocks";
import { lookCss } from "@/lib/pages";
import type { BlockValue } from "@/lib/types";

/* ============================================================================
   The real page, live, inside the editor. Text can be edited on the page.
   Other blocks open their controls in the sidebar.
   Things edited in another section (team, episodes, products...) get a
   dotted outline and say where they live.

   HOW IT FINDS THINGS. Page and admin share an origin, so the frame's document
   is readable. Each block's current wording is matched against the page's
   elements by normalised text (stars stripped, whitespace collapsed, case
   folded), taking the deepest match; picture slots match by bundled file name
   or uploaded URL. Blocks that only live in attributes stay field-only.
   ponytail: text matching, not instrumented markup. Repeated identical wording
   outlines the first match; add data attributes from useBlock if that matters.

   The page renders at a real window size, 1440 x 900 on desktop and 390 x 844
   on a phone, scaled to fit, and scrolls inside that window like the real
   thing.
   ========================================================================== */

export interface PreviewTarget {
  key: string;
  kind: "text" | "image";
  /** Text blocks: the wording as shown (one entry per paragraph). */
  texts: string[];
  /** Picture blocks: substrings to find in an img src (bundled base, uploaded URL). */
  srcs: string[];
  /** A paragraph block printed as separate elements can be edited one paragraph at a time. */
  split?: boolean;
}

export interface InlineText {
  text: string;
  label: string;
  kind: "line" | "paragraph";
}

/** Unsaved wording pushed into the page while it is edited. */
export interface LiveText {
  text: string;
  /** Paragraph blocks: blank lines start a new paragraph. */
  multi: boolean;
}

/** How the selected block sits on the page at the current preview size. */
export interface Fit {
  device: "desk" | "phone";
  /** Plain-words problems; empty when it fits. */
  problems: string[];
}

/** Something on the page that is edited in another section of the admin. */
export interface PreviewSource {
  texts: string[];
  id: string;
}

const norm = (s: string) =>
  s
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const STYLE = `
[data-cms-key],[data-cms-src]{pointer-events:auto!important;cursor:pointer!important;transition:outline-color .15s ease, background-color .15s ease;outline:2px dashed transparent;outline-offset:4px;border-radius:4px}
body[data-cms-hover] [data-cms-key]{outline-color:rgba(36,80,143,.32)}
body[data-cms-hover] [data-cms-src]{outline:2px dotted rgba(245,177,61,.75)}
[data-cms-key]:hover{outline:2px solid #24508F!important;background-color:rgba(36,80,143,.06)}
[data-cms-src]:hover{outline:2px solid #F2A007!important;background-color:rgba(245,177,61,.10)}
[data-cms-on]{outline:3px solid #FFB9BB!important;outline-offset:4px;background-color:rgba(255,185,187,.14)}
[data-cms-inline]{cursor:text!important}
[data-cms-inline]:empty{min-height:1lh}
[data-cms-inline]:focus-visible,[data-cms-writing]{outline:2px solid #24508F!important}
[data-cms-input]{display:block;width:100%;min-width:0;margin:0;padding:0;border:0;border-radius:0;background:transparent;color:inherit;font:inherit;letter-spacing:inherit;text-align:inherit;text-transform:inherit;resize:none;overflow:hidden;outline:0}
`;

const SIZE = { desk: { w: 1440, h: 900 }, phone: { w: 390, h: 844 } } as const;
const paragraphs = (text: string) => text.split(/\n[^\S\n]*\n/);

function canEditInline(el: Element) {
  return /^(H[1-6]|P|DIV|SPAN|FIGCAPTION|BLOCKQUOTE|DT|DD)$/.test(el.tagName) &&
    !el.closest("a,button,[contenteditable]") &&
    !el.querySelector("a,button,svg,img,video,iframe,[data-cms-block]") &&
    ![...el.children].some((child) => /^(DIV|P|LI|UL|OL|DL|H[1-6])$/.test(child.tagName));
}

/* ─── Live wording: the page's own nodes are set aside, not destroyed, and
   put back as they were on Undo, so React's references stay valid. ─── */

function inline(d: Document, text: string): Node[] {
  return text.split(/\*([^*]+)\*/g).map((part, i) => {
    if (i % 2 === 0) return d.createTextNode(part);
    const em = d.createElement("em");
    em.textContent = part;
    return em;
  });
}

function writeLive(el: Element, v: LiveText, original: Node[]) {
  const d = el.ownerDocument;
  const paras = v.multi ? v.text.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean) : [v.text];
  const block = original.find((n): n is Element => n.nodeType === 1 && /^(P|DIV|LI)$/.test((n as Element).tagName));
  if (v.multi && block && !/^(P|H[1-6])$/.test(el.tagName)) {
    el.replaceChildren(
      ...paras.map((p) => {
        const c = block.cloneNode(false) as Element;
        c.replaceChildren(...inline(d, p));
        return c;
      }),
    );
  } else {
    el.replaceChildren(...inline(d, paras.join("\n\n")));
  }
}

/** A word the page had to split over two lines (break-words on a long word). */
function splitWord(el: Element): boolean {
  const walk = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const r = el.ownerDocument.createRange();
  let n = 0;
  for (let t = walk.nextNode() as Text | null; t && n < 400; t = walk.nextNode() as Text | null) {
    for (const m of t.data.matchAll(/\S{6,}/g)) {
      if (++n > 400) break;
      r.setStart(t, m.index ?? 0);
      r.setEnd(t, (m.index ?? 0) + m[0].length);
      const rects = [...r.getClientRects()].filter((x) => x.width > 0);
      if (rects.length > 1 && rects[1].top > rects[0].top + 2) return true;
    }
  }
  return false;
}

/** The last word of a large heading sitting alone on its own line. */
function lonelyLastWord(el: Element): boolean {
  const win = el.ownerDocument.defaultView;
  if (!win) return false;
  if (!/^H[1-6]$/.test(el.tagName) && parseFloat(win.getComputedStyle(el).fontSize) < 24) return false;
  const words: { node: Text; start: number; end: number }[] = [];
  const walk = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) {
    for (const m of n.data.matchAll(/\S+/g)) words.push({ node: n, start: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  }
  if (words.length < 3) return false;
  const rect = (w: { node: Text; start: number; end: number }) => {
    const r = el.ownerDocument.createRange();
    r.setStart(w.node, w.start);
    r.setEnd(w.node, w.end);
    return r.getBoundingClientRect();
  };
  const last = rect(words[words.length - 1]);
  const prev = rect(words[words.length - 2]);
  return last.height > 0 && last.top >= prev.bottom - 2;
}

export function PagePreview({
  path,
  targets,
  sources,
  selected,
  onPick,
  onPickSource,
  inlineText,
  onInlinePick,
  onInlineChange,
  saving,
  reloadKey,
  page,
  live = {},
  looks = {},
  onFit,
}: {
  /** The page id being edited: its saved align/width/size rules are switched off in favour of `looks`. */
  page?: string;
  /** Unsaved wording, by block key, shown in the page while it is edited. */
  live?: Record<string, LiveText>;
  /** Align, width and size choices (saved or not) for every block of the page. */
  looks?: Record<string, BlockValue>;
  /** Reports whether the selected block fits, after each change. */
  onFit?: (key: string, fit: Fit | null) => void;
  path: string;
  targets: PreviewTarget[];
  sources: PreviewSource[];
  selected: string | null;
  onPick: (key: string) => void;
  onPickSource: (id: string) => void;
  inlineText: Record<string, InlineText>;
  onInlinePick: (key: string) => void;
  onInlineChange: (key: string, value: string) => void;
  saving: boolean;
  /** Bump to reload the page, e.g. after a save. */
  reloadKey: number;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<keyof typeof SIZE>("desk");
  const [scale, setScale] = useState(0.6);
  const [found, setFound] = useState(0);
  const [showAll, setShowAll] = useState(true);
  const targetsRef = useRef(targets);
  targetsRef.current = targets;
  const sourcesRef = useRef(sources);
  sourcesRef.current = sources;
  const pickRef = useRef({ onPick, onPickSource, onInlinePick, onInlineChange, inlineText, saving });
  pickRef.current = { onPick, onPickSource, onInlinePick, onInlineChange, inlineText, saving };
  const liveRef = useRef({ page, live, looks, onFit, selected, showAll, device: "desk" as "desk" | "phone" });
  /* Elements showing unsaved wording: their own nodes, kept to put back. */
  const stash = useRef(new Map<Element, { nodes: Node[]; text?: string; key: string }>());
  const active = useRef<Element | null>(null);
  const cleanFrame = useRef<(() => void) | null>(null);
  /* Whether the page already scrolled sideways before any edit. */
  const baseOverflow = useRef(false);

  const { w, h } = SIZE[device];
  liveRef.current = { page, live, looks, onFit, selected, showAll, device };

  /* Fit the window into the box: by width on desktop, by height for a phone. */
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(el.clientWidth / w, el.clientHeight / h, 1));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h]);

  const doc = () => frame.current?.contentDocument ?? null;

  useEffect(() => () => cleanFrame.current?.(), []);

  const map = useCallback(() => {
    const d = doc();
    if (!d?.body) return;
    d.querySelectorAll("[data-cms-key],[data-cms-src]").forEach((el) => {
      if (el === active.current) return;
      el.removeAttribute("data-cms-key");
      el.removeAttribute("data-cms-src");
    });
    const byText = new Map<string, Element[]>();
    d.body.querySelectorAll("h1,h2,h3,h4,h5,h6,p,li,a,button,span,em,strong,blockquote,figcaption,dt,dd,label,small,div").forEach((el) => {
      /* Wrappers around whole sections never match one block; skip them
         before normalising their (large) text. */
      if (el.tagName === "DIV" && el.childElementCount > 4) return;
      const raw = el.textContent ?? "";
      if (raw.length < 2 || raw.length > 2400) return;
      const t = norm(raw);
      if (t.length < 2 || t.length > 2000) return;
      const list = byText.get(t);
      if (list) list.push(el);
      else byText.set(t, [el]);
    });
    const depth = (el: Element) => {
      let n = 0;
      for (let p: Element | null = el; p; p = p.parentElement) n++;
      return n;
    };
    const deepest = (els: Element[]) => els.reduce((a, b) => (depth(b) > depth(a) ? b : a));
    let hits = 0;
    /* Exact tags first: slots and anything a page marks with data-cms-block. */
    const tagged = new Set<string>();
    d.querySelectorAll("[data-cms-block]").forEach((el) => {
      const k = el.getAttribute("data-cms-block")!;
      el.setAttribute("data-cms-key", k);
      tagged.add(k);
    });
    /* Showing unsaved wording: text matching would no longer find it. */
    stash.current.forEach(({ key }, el) => {
      if (!el.isConnected) return;
      el.setAttribute("data-cms-key", key);
      tagged.add(key);
    });
    for (const t of targetsRef.current) {
      if (tagged.has(t.key)) {
        hits++;
        continue;
      }
      if (t.kind === "image") {
        const img = [...d.images].find((im) => t.srcs.some((s) => s && (im.currentSrc.includes(s) || im.src.includes(s) || im.srcset.includes(s))));
        if (img) {
          img.setAttribute("data-cms-key", t.key);
          hits++;
        }
        continue;
      }
      let hit = false;
      for (const text of t.texts) {
        const els = byText.get(norm(text));
        if (!els?.length) continue;
        const el = deepest(els);
        if (!el.hasAttribute("data-cms-key")) el.setAttribute("data-cms-key", t.key);
        hit = true;
      }
      if (hit) hits++;
    }
    /* Things from other sections. Never over something already editable here. */
    for (const s of sourcesRef.current) {
      for (const text of s.texts) {
        const els = byText.get(norm(text));
        if (!els?.length) continue;
        for (const el of els) {
          if (el.closest("[data-cms-key]") || el.querySelector("[data-cms-src]")) continue;
          if (!els.some((o) => o !== el && el.contains(o))) el.setAttribute("data-cms-src", s.id);
        }
      }
    }
    /* Whole cards drawn from another section (an episode slate) say so in
       their markup, so a click on the picture or synopsis finds it too. */
    d.querySelectorAll("[data-cms-source]").forEach((el) => el.setAttribute("data-cms-src", el.getAttribute("data-cms-source")!));
    const split = new Map(targetsRef.current.filter((target) => target.split).map((target) => [target.key, target.texts.slice(1).map(norm)]));
    const usedParts = new Map<string, Set<number>>();
    for (const el of d.querySelectorAll("[data-cms-key],[data-cms-inline]")) {
      const key = el.getAttribute("data-cms-key") ?? "";
      const parts = split.get(key);
      if (el === active.current) {
        const part = el.getAttribute("data-cms-part");
        if (part !== null) {
          const used = usedParts.get(key) ?? new Set<number>();
          used.add(Number(part));
          usedParts.set(key, used);
        }
        continue;
      }
      if (parts && parts.length > 1) {
        const nodes = stash.current.get(el)?.nodes;
        const text = norm(nodes ? nodes.map((node) => node.textContent).join("") : el.textContent ?? "");
        const used = usedParts.get(key) ?? new Set<number>();
        const part = parts.findIndex((value, i) => value === text && !used.has(i));
        if (part >= 0) {
          used.add(part);
          usedParts.set(key, used);
          el.setAttribute("data-cms-part", String(part));
        } else {
          el.removeAttribute("data-cms-part");
        }
      } else {
        el.removeAttribute("data-cms-part");
      }
      if (Object.hasOwn(pickRef.current.inlineText, key) && canEditInline(el)) {
        el.setAttribute("data-cms-inline", "");
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
      } else if (el.hasAttribute("data-cms-inline")) {
        el.removeAttribute("data-cms-inline");
        if (el.getAttribute("tabindex") === "0") el.removeAttribute("tabindex");
      }
    }
    setFound(hits);
  }, []);

  /* Puts the unsaved wording and look choices into the page. */
  const applyLive = useCallback(() => {
    const d = doc();
    if (!d?.body) return;
    const { page: pg, live: want, looks: lk } = liveRef.current;
    d.querySelectorAll("style[data-cms-styles]").forEach((st) => st.setAttribute("media", st.getAttribute("data-cms-styles") === pg ? "not all" : "all"));
    let st = d.getElementById("cms-live-look");
    if (!st) {
      st = d.createElement("style");
      st.id = "cms-live-look";
      d.body.appendChild(st);
    }
    const css = lookCss(lk);
    if (st.textContent !== css) st.textContent = css;
    for (const [el, { key, nodes }] of [...stash.current]) {
      if (el === active.current) continue;
      if (key in want && el.isConnected) continue;
      el.replaceChildren(...nodes);
      stash.current.delete(el);
    }
    for (const [key, v] of Object.entries(want)) {
      d.querySelectorAll(`[data-cms-key="${CSS.escape(key)}"]`).forEach((el) => {
        if (el === active.current) return;
        const original = stash.current.get(el) ?? { key, nodes: [...el.childNodes] };
        const part = el.getAttribute("data-cms-part");
        const text = part === null ? v.text : (paragraphs(v.text)[Number(part)] ?? "");
        if (original.text === text) return;
        writeLive(el, { text, multi: part === null && v.multi }, original.nodes);
        stash.current.set(el, { ...original, text });
      });
    }
  }, []);

  /* Does the selected block still fit, at this preview size? */
  const checkFit = useCallback(() => {
    const d = doc();
    const win = frame.current?.contentWindow;
    const { selected: key, onFit: report, device: dev } = liveRef.current;
    if (!d || !win || !key || !report) return;
    const els = [...d.querySelectorAll(`[data-cms-key="${CSS.escape(key)}"]`)].filter((el) => (el as HTMLElement).offsetParent !== null || el.getClientRects().length > 0);
    if (!els.length) return report(key, null);
    const problems = new Set<string>();
    for (const el of els) {
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2) problems.add("Runs past its box");
      const cs = win.getComputedStyle(el);
      if (cs.overflowY !== "visible" && el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 2) problems.add("Gets cut off at the bottom");
      if (lonelyLastWord(el)) problems.add("Leaves one word alone on its last line");
      if (splitWord(el)) problems.add("Splits a long word over two lines");
    }
    if (!baseOverflow.current && d.documentElement.scrollWidth > win.innerWidth + 1) problems.add("Makes the page scroll sideways");
    report(key, { device: dev, problems: [...problems] });
  }, []);

  const editInline = useCallback((el: Element, key: string, click?: MouseEvent): boolean => {
    if (!el.hasAttribute("data-cms-inline")) return false;
    const edit = pickRef.current.inlineText[key];
    if (!edit || pickRef.current.saving) return false;
    if (el === active.current) return true;
    const d = el.ownerDocument;
    const host = el as HTMLElement;
    const win = d.defaultView;
    if (!win) return false;
    const previousSize = host.style.getPropertyValue("inline-size");
    const previousPriority = host.style.getPropertyPriority("inline-size");
    const inlineSize = win.getComputedStyle(host).inlineSize;
    const part = el.getAttribute("data-cms-part");
    const parts = paragraphs(edit.text);
    const index = part === null ? -1 : Number(part);
    const field = d.createElement("textarea");
    const before = [...el.childNodes];
    field.setAttribute("data-cms-input", "");
    field.setAttribute("aria-label", edit.label);
    field.rows = 1;
    field.value = index < 0 ? edit.text : (parts[index] ?? "");
    let caret = field.value.length;
    if (click && el.textContent === field.value) {
      const position = d.caretRangeFromPoint?.(click.clientX, click.clientY);
      if (position && el.contains(position.startContainer)) {
        const prefix = d.createRange();
        prefix.selectNodeContents(el);
        prefix.setEnd(position.startContainer, position.startOffset);
        caret = prefix.toString().length;
      }
    }
    const size = () => {
      field.style.height = "0px";
      field.style.height = `${field.scrollHeight}px`;
    };
    const change = () => {
      size();
      const value = index < 0
        ? field.value
        : parts.map((text, i) => i === index ? field.value.replace(/\n\s*\n/g, "\n") : text).join("\n\n");
      pickRef.current.onInlineChange(key, value);
    };
    field.addEventListener("input", change);
    field.addEventListener("paste", (event) => {
      const text = event.clipboardData?.getData("text/plain");
      if (!text) return;
      event.preventDefault();
      field.setRangeText(cleanText(text, { kind: edit.kind, paste: true }), field.selectionStart, field.selectionEnd, "end");
      change();
    });
    field.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.key === "Escape") {
        event.preventDefault();
        pickRef.current.onInlineChange(key, edit.text);
        field.blur();
        host.focus({ preventScroll: true });
      } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        field.blur();
        host.focus({ preventScroll: true });
      } else if (event.key === "Enter" && edit.kind === "line") {
        const remaining = field.value.slice(0, field.selectionStart) + field.value.slice(field.selectionEnd);
        if (remaining.split("\n").length >= 3) event.preventDefault();
      }
    });
    field.addEventListener("blur", () => {
      if (active.current !== el) return;
      active.current = null;
      el.removeAttribute("data-cms-writing");
      host.style.setProperty("inline-size", previousSize, previousPriority);
      if (field.parentNode === el) el.replaceChildren(...before);
      win.requestAnimationFrame(() => {
        applyLive();
        checkFit();
      });
    }, { once: true });
    active.current = el;
    host.style.inlineSize = inlineSize;
    el.setAttribute("data-cms-writing", "");
    el.replaceChildren(field);
    field.focus({ preventScroll: true });
    field.setSelectionRange(caret, caret);
    size();
    pickRef.current.onInlinePick(key);
    return true;
  }, [applyLive, checkFit]);

  const onLoad = useCallback(() => {
    const d = doc();
    if (!d) return;
    cleanFrame.current?.();
    active.current = null;
    stash.current = new Map();
    d.body.toggleAttribute("data-cms-hover", liveRef.current.showAll);
    const st = d.createElement("style");
    st.textContent = STYLE;
    d.head.appendChild(st);
    const events = new AbortController();
    d.addEventListener(
      "click",
      (e) => {
        const t = e.target as Element | null;
        if (t?.closest("[data-cms-input]")) return;
        const el = t?.closest("[data-cms-key]");
        const src = t?.closest("[data-cms-src]");
        /* Nothing on the page navigates inside the editor. */
        if (t?.closest("a,button,form") || el || src) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (el) {
          const key = el.getAttribute("data-cms-key")!;
          if (!editInline(el, key, e)) pickRef.current.onPick(key);
        }
        else if (src) pickRef.current.onPickSource(src.getAttribute("data-cms-src")!);
      },
      { capture: true, signal: events.signal },
    );
    d.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const el = event.target as Element | null;
      const key = el?.getAttribute("data-cms-key");
      if (el && key && editInline(el, key)) event.preventDefault();
    }, { signal: events.signal });
    map();
    const win = frame.current?.contentWindow;
    if (win) baseOverflow.current = d.documentElement.scrollWidth > win.innerWidth + 1;
    const mapSoon = win?.setTimeout(map, 900);
    const mapLater = win?.setTimeout(map, 2500);
    /* After the page's own saved wording has arrived. */
    const refresh = win?.setTimeout(() => {
      applyLive();
      win.requestAnimationFrame(checkFit);
    }, 1100);
    let t = 0;
    const mo = new MutationObserver(() => {
      win?.clearTimeout(t);
      t = win?.setTimeout(map, 400) ?? 0;
    });
    mo.observe(d.body, { childList: true, subtree: true });
    cleanFrame.current = () => {
      events.abort();
      mo.disconnect();
      [mapSoon, mapLater, refresh, t].forEach((timer) => win?.clearTimeout(timer));
    };
  }, [map, applyLive, checkFit, editInline]);

  useEffect(() => {
    map();
  }, [targets, sources, map]);

  /* Throttled: a burst of typing applies once it pauses for 150ms. */
  const liveKey = JSON.stringify(live) + JSON.stringify(looks);
  useEffect(() => {
    const t = window.setTimeout(() => {
      applyLive();
      requestAnimationFrame(checkFit);
    }, 150);
    return () => window.clearTimeout(t);
  }, [liveKey, selected, applyLive, checkFit]);

  useEffect(() => {
    const d = doc();
    if (!d?.body) return;
    if (showAll) d.body.setAttribute("data-cms-hover", "");
    else d.body.removeAttribute("data-cms-hover");
  }, [showAll, found]);

  useEffect(() => {
    const d = doc();
    if (!d) return;
    d.querySelectorAll("[data-cms-on]").forEach((el) => el.removeAttribute("data-cms-on"));
    if (!selected) return;
    const el = d.querySelector(`[data-cms-key="${CSS.escape(selected)}"]`);
    if (el) {
      el.setAttribute("data-cms-on", "");
      if (!active.current) el.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [selected, found]);

  return (
    <div className="pg-prev">
      <div className="pg-prev__bar">
        <Segmented<keyof typeof SIZE>
          label="Preview size"
          hideLabel
          value={device}
          onChange={setDevice}
          options={[
            { value: "desk", label: "Desktop" },
            { value: "phone", label: "Phone" },
          ]}
        />
        <label className="pg-prev__toggle">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
          Show what I can edit
        </label>
        <span className="pg-prev__cue">Click text to type on the page. Use Save changes when finished.</span>
        <span className="pg-prev__key">
          <i data-k="edit" /> Edit here <i data-k="src" /> Edited elsewhere
        </span>
      </div>
      <div className="pg-prev__box" ref={box} data-device={device}>
        <div className="pg-prev__frame" style={{ width: w * scale, height: h * scale }}>
          <iframe
            key={`${path}-${reloadKey}-${device}`}
            ref={frame}
            src={path}
            title="The page, click to edit"
            onLoad={onLoad}
            style={{ width: w, height: h, transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </div>
  );
}
