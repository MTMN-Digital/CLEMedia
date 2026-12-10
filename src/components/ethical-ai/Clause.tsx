import type { ReactNode } from "react";

/* ============================================================================
   Local twins of the shared document pieces (components/doc), same markup and
   classes, with two additions the editor needs: a `data-cms-block` on the
   heading, label or value so the preview outlines the exact block, and no
   empty heading, number or row left behind when the editor hides the words.
   ========================================================================== */

export function Clause({
  id,
  n,
  title,
  titleKey,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  titleKey: string;
  className?: string;
  n: string;
  id: string;
}) {
  return (
    <section id={id} aria-labelledby={title ? `${id}-h` : undefined} className={`scroll-mt-28 pt-9 sm:pt-11 ${className}`}>
      <div className="grid gap-x-5 sm:grid-cols-[2rem_minmax(0,1fr)]">
        <p aria-hidden="true" className="tnum hidden font-mono text-[14px] leading-[2.4] text-muted sm:block">
          {n}
        </p>
        <div className="min-w-0">
          {title && (
            <h2 id={`${id}-h`} data-cms-block={titleKey} className="t-h3 font-sans font-bold tracking-[-0.01em]">
              <span
                aria-hidden="true"
                className="tnum mr-2 font-mono text-[14px] font-normal tracking-normal text-muted sm:hidden"
              >
                {n}
              </span>
              {title}
            </h2>
          )}
          <div className={`t-body ${title ? "mt-4" : ""} space-y-4 text-body`}>{children}</div>
        </div>
      </div>
    </section>
  );
}

export function SubClause({
  n,
  title,
  titleKey,
  children,
  className = "",
  block,
}: {
  n: string;
  title: string;
  titleKey?: string;
  children: ReactNode;
  className?: string;
  /** Tags the whole sub-clause (a list item of a list block). */
  block?: string;
}) {
  return (
    <div data-cms-block={block} className={`border-t-[1.5px] border-rule pt-5 ${className}`}>
      {title && (
        <h3 className="font-sans text-[1.25rem] font-bold leading-snug text-ink">
          {n && <span className="tnum mr-2.5 font-mono text-[14px] font-normal text-muted">{n}</span>}
          <span data-cms-block={titleKey}>{title}</span>
        </h3>
      )}
      <div className={`t-body ${title ? "mt-3" : ""} space-y-3 text-body`}>{children}</div>
    </div>
  );
}

export interface Row {
  labelKey?: string;
  value: string | null;
  valueKey?: string;
  label: string;
}

export function Status({ rows }: { rows: Row[] }) {
  const shown = rows.filter((r) => r.label && r.value);
  if (!shown.length) return null;
  return (
    <dl>
      {shown.map((r) => (
        <div
          key={r.label}
          className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-[1.5px] border-rule py-2.5"
        >
          <dt data-cms-block={r.labelKey} className="min-w-0 text-[15px] text-body">
            {r.label}
          </dt>
          <dd data-cms-block={r.valueKey} className="tnum min-w-0 break-words text-right font-mono text-[15px] text-ink">
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
