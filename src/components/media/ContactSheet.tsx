import { type PressFile, humanSize } from "./press";
import { useImageBlock, useHidden } from "@/lib/content";
import { sized } from "@/lib/img";

/* ============================================================================
   The contact sheet: one row of the press kit's art, a mono label in the
   left column and a flush grid of files beside it.

   No cards, no radius, no shadow. Each file is a download link wrapping its
   thumbnail at real aspect on a 1.5px rule box, with the file's title and its
   size printed under it in mono so nobody has to open a file to find out
   what it is. The lift on hover is 2px and lives in kit.css.
   ========================================================================== */

function sizeLine(f: PressFile) {
  return (
    <>
      {f.width} × {f.height} · {f.format}
      {f.duration && <> · {f.duration}</>}
      {/* The weight drops at phone width, where the caption has the room
          for the size and the format and nothing more. */}
      <span className="hidden sm:inline"> · {humanSize(f.bytes)}</span>
    </>
  );
}

export function ContactRow({ label, labelKey, files }: { files: PressFile[]; labelKey?: string; label: string }) {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-3 border-t-[1.5px] border-rule py-3.5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:py-4">
      <dt data-cms-block={labelKey} className="font-mono text-[14px] uppercase leading-[1.7] tracking-[0.1em] text-muted">{label}</dt>
      <dd className="min-w-0">
        {/* As many across as fit at a readable width: three on a phone
            (about 100px or more), 128px or more beside the label from `sm`,
            so a narrow sheet column drops a file rather than its caption. */}
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] sm:gap-3">
          {files.map((f) => <PressTile key={f.id} f={f} />)}
        </ul>
      </dd>
    </div>
  );
}

/* One file. The editor can swap it for an upload ("Download: ..." in Art for
   download) or hide it; an upload shows its own format and drops the
   measured size line, which no longer applies. */
function PressTile({ f }: { f: PressFile }) {
  const key = `file.${f.id}`;
  const pic = useImageBlock("media", key);
  const hidden = useHidden("media", key);
  if (hidden) return null;
  const ext = pic ? (pic.url.split("?")[0].split(".").pop() ?? "").toUpperCase() : "";
  return (
    <li className="min-w-0">
      <a href={pic ? pic.url : f.file} download={pic ? true : f.download} data-cms-block={key} className="kit-thumb block min-h-[44px]">
        <span
          className="block border-[1.5px] border-edge"
          style={{ aspectRatio: `${f.thumb.width} / ${f.thumb.height}` }}
        >
          {pic ? (
            <img src={sized(pic.url, 360)} alt={pic.alt || f.alt} loading="lazy" decoding="async" className="block h-full w-full object-contain" />
          ) : (
            <picture>
              {f.thumb.webp && <source type="image/webp" srcSet={f.thumb.webp} />}
              <img
                src={f.thumb.src}
                width={f.thumb.width}
                height={f.thumb.height}
                alt={f.alt}
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-contain"
              />
            </picture>
          )}
        </span>
        <span className="mt-2 block font-mono text-[13px] leading-[1.5] text-ink [overflow-wrap:anywhere]">{pic?.alt || f.title}.</span>
        <span className="mt-0.5 block font-mono text-[13px] leading-[1.5] tracking-[0.02em] text-muted tnum">
          {pic ? ext : sizeLine(f)}
        </span>
      </a>
    </li>
  );
}
