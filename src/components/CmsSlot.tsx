import { useEffect, useState } from "react";
import { useList, splitParagraphs } from "@/lib/content";
import { parseGallery } from "@/lib/blockdefs";
import { Container, Section } from "@/components/ui";

/* ============================================================================
   A spot where the editor adds their own sections from the admin: words, a
   picture, a picture beside words, or a gallery. Registered on each page with
   slot() in that page's cms.ts and placed between the page's own sections:

     <CmsSlot page="home" k="slot.after-hero" />

   Empty on the public site until something is added, so the page is exactly
   as designed. Inside the admin's page editor an empty slot shows a dashed
   "Add a section here" strip so it can be clicked.
   ========================================================================== */

type Item = Record<string, string>;
const NONE: Item[] = [];

function Words({ heading, body }: { heading?: string; body?: string }) {
  return (
    <>
      {heading && <h2 className="t-h2 font-display text-ink">{heading}</h2>}
      {body &&
        splitParagraphs(body).map((p, i) => (
          <p key={i} className={`t-body max-w-[62ch] text-body ${heading || i ? "mt-5" : ""}`}>
            {p}
          </p>
        ))}
    </>
  );
}

function Picture({ url, alt, className = "" }: { className?: string; alt: string; url: string }) {
  return <img src={url} alt={alt} loading="lazy" decoding="async" className={`block h-auto w-full ${className}`} />;
}

function Caption({ text }: { text?: string }) {
  return text ? <figcaption className="t-sm mt-3 text-muted">{text}</figcaption> : null;
}

function Part({ it }: { it: Item }) {
  const type = it.type || "text";
  if (type === "image" && it.image) {
    return (
      <Container>
        <figure>
          <Picture url={it.image} alt={it.alt ?? ""} />
          <Caption text={it.caption} />
        </figure>
      </Container>
    );
  }
  if (type === "split" && it.image) {
    return (
      <Container width="wide">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <figure className="min-w-0">
            <Picture url={it.image} alt={it.alt ?? ""} />
            <Caption text={it.caption} />
          </figure>
          <div className="min-w-0">
            <Words heading={it.heading} body={it.body} />
          </div>
        </div>
      </Container>
    );
  }
  if (type === "gallery") {
    const pics = parseGallery(it.gallery);
    if (!pics.length) return null;
    return (
      <Container width="wide">
        {it.heading && <h2 className="t-h2 mb-8 font-display text-ink">{it.heading}</h2>}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pics.map((p, i) => (
            <li key={i}>
              <Picture url={p.url} alt={p.alt} className="aspect-[4/3] object-cover" />
            </li>
          ))}
        </ul>
        {it.caption && <p className="t-sm mt-3 text-muted">{it.caption}</p>}
      </Container>
    );
  }
  if (!it.heading && !it.body) return null;
  return (
    <Container width="text">
      <Words heading={it.heading} body={it.body} />
    </Container>
  );
}

export function CmsSlot({ page, k }: { k: string; page: string }) {
  const items = useList(page, k, NONE);
  /* Set after mount, so the prerendered HTML and the first render agree. */
  const [inEditor, setInEditor] = useState(false);
  useEffect(() => {
    try {
      setInEditor(window.self !== window.top);
    } catch {
      setInEditor(true);
    }
  }, []);

  if (!items.length) {
    if (!inEditor) return null;
    return (
      <Container width="wide">
        <div
          data-cms-block={k}
          style={{ margin: "16px 0", padding: "14px", border: "2px dashed rgba(36,80,143,.45)", borderRadius: 8, textAlign: "center", font: "600 14px/1.3 system-ui, sans-serif", color: "#24508F", background: "rgba(36,80,143,.05)" }}
        >
          + Add a section here (words, a picture or a gallery)
        </div>
      </Container>
    );
  }
  return (
    <div data-cms-block={k}>
      {items.map((it, i) => (
        <Section key={i} pad="tight">
          <Part it={it} />
        </Section>
      ))}
    </div>
  );
}
