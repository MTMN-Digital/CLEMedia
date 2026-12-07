import { useState } from "react";
import { uploadImage, type EpisodeRow, insertRow, uploadSample, listRows, updateRow, uploadProductFile, type ProductRow } from "@/lib/admin";
import { AdminButton, Notice, PageHeader } from "@/components/admin/kit";

/* ============================================================================
   Import episode files: set up the three categories (and the bundles) from a
   folder of files named by what they are, in one go, under the signed-in
   admin's own session. Made for the split of the original episode packs.

     activity-ep1-the-feather.zip       the file buyers get
     sample-activity-ep1-the-feather.pdf the free sample
     thumb-colouring-ep1-the-feather.png the cover picture

   Categories: colouring, activity, learning. For each category and episode it
   updates the existing product or makes a new hidden one, then makes any
   missing bundles (hidden). Everything it touches gets a setup note so the
   editor checks the file, the sample and the price before selling.
   ========================================================================== */

type Cat = "activity" | "colouring" | "learning";
const CAT_NAME: Record<Cat, string> = { colouring: "colouring book", activity: "activity book", learning: "offline learning experience" };
const NOTE =
  "Set up for you from the original episode pack. The file is the version from that pack, the free sample is a placeholder made from its first pages, and the price is a placeholder. Check all three, then mark as checked.";
const BUNDLE_NOTE = "Made for you as a starting point. The price is the total of its items, with no discount yet. Set your bundle price, then mark as checked.";

interface Parsed {
  ep: number;
  file: File;
  kind: "thumb" | "sample" | "file";
  cat: Cat;
}

function parse(file: File): Parsed | null {
  const m = file.name.match(/^(?:(sample|thumb)-)?(colouring|activity|learning)-ep(\d+)-[a-z0-9-]+\.(pdf|zip|png|jpe?g|webp)$/i);
  if (!m) return null;
  const kind = (m[1]?.toLowerCase() as "sample" | "thumb" | undefined) ?? "file";
  return { kind, cat: m[2].toLowerCase() as Cat, ep: Number(m[3]), file };
}

export function ShopImport() {
  const [files, setFiles] = useState<Parsed[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const say = (s: string) => setLog((l) => [...l, s]);

  function pick(list: FileList | null) {
    const all = [...(list ?? [])];
    const ok = all.map(parse).filter((p): p is Parsed => Boolean(p));
    setFiles(ok);
    setSkipped(all.filter((f) => !parse(f)).map((f) => f.name));
    setLog([]);
    setDone(false);
  }

  async function run() {
    setBusy(true);
    setLog([]);
    try {
      const [prods, eps] = await Promise.all([listRows("products"), listRows("episodes")]);
      if (prods.error !== null) throw new Error(prods.error);
      if (eps.error !== null) throw new Error(eps.error);
      const products = prods.data as ProductRow[];
      const episodes = eps.data as EpisodeRow[];
      const title = (n: number) => {
        const e = episodes.find((x) => x.number === n);
        return e ? `Episode ${n}: ${e.title}` : `Episode ${n}`;
      };
      const keys = [...new Set(files.map((f) => `${f.cat}:${f.ep}`))].sort();
      let order = Math.max(0, ...products.map((p) => p.sort_order ?? 0));
      for (const key of keys) {
        const [cat, epStr] = key.split(":") as [Cat, string];
        const ep = Number(epStr);
        const mine = files.filter((f) => f.cat === cat && f.ep === ep);
        const label = `${title(ep)} ${CAT_NAME[cat]}`;
        const patch: Record<string, unknown> = { setup_note: NOTE };
        const main = mine.find((f) => f.kind === "file");
        const stem = `${cat}-episode-${ep}`;
        if (main) {
          say(`Uploading ${label} file`);
          const r = await uploadProductFile(main.file, stem);
          if (r.error !== null) throw new Error(`${label}: ${r.error}`);
          patch.file_path = r.data.path;
        }
        const sample = mine.find((f) => f.kind === "sample");
        if (sample) {
          say(`Uploading ${label} free sample`);
          const r = await uploadSample(sample.file, stem);
          if (r.error !== null) throw new Error(`${label} sample: ${r.error}`);
          patch.sample_path = r.data.path;
        }
        const thumb = mine.find((f) => f.kind === "thumb");
        if (thumb) {
          say(`Uploading ${label} cover`);
          const r = await uploadImage(thumb.file, "products");
          if (r.error !== null) throw new Error(`${label} cover: ${r.error}`);
          patch.thumbnail = r.data.url;
          patch.thumbnail_alt = `Cover of the ${title(ep)} ${CAT_NAME[cat]}`;
        }
        const existing = products.find((p) => p.category === cat && p.episode === ep);
        if (existing) {
          const r = await updateRow("products", existing.id, patch);
          if (r.error !== null) throw new Error(`${label}: ${r.error}`);
          say(`Updated ${label}`);
        } else {
          /* A new product starts hidden, at the price of that episode's
             activity book (a placeholder the setup note asks to check). */
          const ref = products.find((p) => p.category === "activity" && p.episode === ep);
          const r = await insertRow("products", {
            ...patch,
            title: title(ep),
            slug: `${cat}-episode-${ep}`,
            category: cat,
            episode: ep,
            price_cents: ref?.price_cents ?? 499,
            currency: ref?.currency ?? "eur",
            active: false,
            sort_order: ++order,
            file_path: (patch.file_path as string | undefined) ?? "",
          });
          if (r.error !== null) throw new Error(`${label}: ${r.error}`);
          products.push(r.data as ProductRow);
          say(`Made ${label} (hidden)`);
        }
      }

      /* Bundles: one per episode that now has items, and the whole series. */
      const fresh = await listRows("products");
      if (fresh.error !== null) throw new Error(fresh.error);
      const all = fresh.data as ProductRow[];
      const items = all.filter((p) => p.category !== "bundle");
      const sum = (list: ProductRow[]) => list.reduce((t, p) => t + (p.price_cents ?? 0), 0);
      const eps2 = [...new Set(items.map((p) => p.episode).filter((n): n is number => n != null))].sort((a, b) => a - b);
      for (const ep of [...eps2, null]) {
        if (all.some((p) => p.category === "bundle" && (p.episode ?? null) === ep)) continue;
        const inc = ep == null ? items : items.filter((p) => p.episode === ep);
        if (inc.length < 2) continue;
        const name = ep == null ? "The whole series" : `${title(ep)} bundle`;
        const r = await insertRow("products", {
          title: name,
          slug: ep == null ? "bundle-whole-series" : `bundle-episode-${ep}`,
          category: "bundle",
          episode: ep,
          price_cents: sum(inc),
          currency: inc[0]?.currency ?? "eur",
          active: false,
          sort_order: ++order,
          file_path: "",
          setup_note: BUNDLE_NOTE,
        });
        if (r.error !== null) throw new Error(`${name}: ${r.error}`);
        say(`Made ${name} (hidden)`);
      }
      say("Done. Everything is hidden until you check it and put it on sale.");
      setDone(true);
    } catch (e) {
      say(`Stopped: ${e instanceof Error ? e.message : String(e)}`);
    }
    setBusy(false);
  }

  const counts = (k: Parsed["kind"]) => files.filter((f) => f.kind === k).length;
  return (
    <>
      <PageHeader back={{ to: "/admin/shop", label: "Shop" }} title="Import episode files" />
      <section className="adm-card adm-stack">
        <p className="adm-muted">Choose every file in the folder at once. Nothing goes on sale: new products stay hidden until you check them.</p>
        <label className="btn btn-sm" style={{ alignSelf: "start" }}>
          Choose files
          <input type="file" multiple accept=".pdf,.zip,.png,.jpg,.jpeg,.webp" className="adm-sr" onChange={(e) => pick(e.target.files)} />
        </label>
        {files.length > 0 && (
          <p>
            {counts("file")} product files, {counts("sample")} free samples, {counts("thumb")} covers ready.
          </p>
        )}
        {skipped.length > 0 && <Notice tone="info">Not recognised, so left out: {skipped.join(", ")}</Notice>}
        <div>
          <AdminButton variant="primary" onClick={run} busy={busy} busyLabel="Importing" disabled={!files.length || busy || done}>
            Import {files.length ? `${files.length} files` : ""}
          </AdminButton>
        </div>
        {log.length > 0 && (
          <ol className="adm-muted" aria-live="polite" style={{ display: "grid", gap: 4, paddingLeft: 18 }}>
            {log.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
