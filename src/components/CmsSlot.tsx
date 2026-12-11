import { useEffect, useState } from "react";
import { useList, splitParagraphs } from "@/lib/content";
import { parseGallery } from "@/lib/blockdefs";
import { Container, Section } from "@/components/ui";
import { sized, sizedSet } from "@/lib/img";

/* ============================================================================
   A spot where the editor adds their own sections from the admin: words, a
   picture, a picture beside words, words wrapped round a picture, or a gallery. Registered on each page with
   slot() in that page's cms.ts and placed between the page's own sections:

     <CmsSlot page="home" k="slot.after-hero" />

   Empty on the public site until something is added, so the page is exactly
   as designed. Inside the admin's page editor an empty slot shows a dashed
   "Add a section here" strip so it can be clicked.
   ========================================================================== */

type Item = Record<string, string>;
const NONE: Item[] = [];

function Words({ heading, body, wrap = false }: { wrap?: boolean; heading?: string; body?: string }) {
  /* Wrapping round a picture, a paragraph must not keep its own measure,
     or it would end short of the picture and leave a gap beside it. */
  return (
    <>
      {heading && <h2 className="t-h2 font-display text-ink">{heading}</h2>}
      {body &&
        splitParagraphs(body).map((p, i) => (
          <p key={i} className={`t-body ${wrap ? "" : "max-w-[62ch]"} text-body ${heading || i ? "mt-5" : ""}`}>
            {p}
          </p>
        ))}
    </>
  );
}

/* Uploaded pictures arrive at full size; ask storage for the size shown.
   `sizes` matches the column each layout gives the picture. */
const SIZES = {
  full: "(min-width: 1280px) 1120px, 92vw",
  half: "(min-width: 1024px) 600px, 92vw",
  third: "(min-width: 1024px) 400px, (min-width: 640px) 46vw, 92vw",
};

function Picture({ url, alt, className = "", fit = "full", zoom = false }: { alt: string; url: string; zoom?: boolean; fit?: keyof typeof SIZES; className?: string }) {
  const img = (
    <img
      src={sized(url, fit === "full" ? 1280 : 800)}
      srcSet={sizedSet(url, fit === "third" ? [400, 640, 960] : [480, 800, 1280, 1920])}
      sizes={SIZES[fit]}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`block h-auto w-full ${zoom ? "scroll-zoom" : ""} ${className}`}
    />
  );
  return zoom ? <div className="overflow-hidden">{img}</div> : img;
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
          <Picture url={it.image} alt={it.alt ?? ""} zoom />
          <Caption text={it.caption} />
        </figure>
      </Container>
    );
  }
  if (type === "split" && it.image) {
    return (
      <Container width="wide">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <figure className="scroll-rise min-w-0">
            <Picture url={it.image} alt={it.alt ?? ""} fit="half" zoom />
            <Caption text={it.caption} />
          </figure>
          <div className="scroll-rise min-w-0 break-words">
            <Words heading={it.heading} body={it.body} />
          </div>
        </div>
      </Container>
    );
  }
  if ((type === "wrap-left" || type === "wrap-right") && it.image) {
    /* The picture sits inside the writing and the lines run round it. On a
       phone there is no room beside it, so it stacks above the words. */
    const side = type === "wrap-left" ? "sm:float-left sm:mr-8" : "sm:float-right sm:ml-8";
    return (
      <Container width="text">
        <div className="scroll-rise flow-root min-w-0 break-words">
          <figure className={`mb-6 sm:mb-4 sm:mt-1.5 sm:w-[46%] ${side}`}>
            <Picture url={it.image} alt={it.alt ?? ""} fit="third" />
            <Caption text={it.caption} />
          </figure>
          <Words heading={it.heading} body={it.body} wrap />
        </div>
      </Container>
    );
  }
  if (type === "gallery") {
    const pics = parseGallery(it.gallery);
    if (!pics.length) return null;
    return (
      <Container width="wide">
        {it.heading && <h2 className="t-h2 mb-8 break-words text-center font-display text-ink">{it.heading}</h2>}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pics.map((p, i) => (
            <li key={i} className="scroll-rise min-w-0">
              <Picture url={p.url} alt={p.alt} fit="third" className="aspect-[4/3] object-cover" />
            </li>
          ))}
        </ul>
        {it.caption && <p className="t-sm mt-3 text-center text-muted">{it.caption}</p>}
      </Container>
    );
  }
  if (!it.heading && !it.body) return null;
  /* A heading with a line or two under it reads as a statement: centre it.
     Longer writing stays left-aligned in its column for reading. */
  const short = !it.body || (splitParagraphs(it.body).length === 1 && it.body.length <= 220);
  return (
    <Container width="text">
      <div className={`scroll-rise min-w-0 break-words ${short ? "text-center [&_p]:mx-auto" : ""}`}>
        <Words heading={it.heading} body={it.body} />
      </div>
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
