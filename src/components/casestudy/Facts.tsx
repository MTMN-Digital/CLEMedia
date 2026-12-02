import type { ReactNode } from "react";

/* The same ruled rows as FactRows (same markup, same classes, paper tone),
   with an optional block key on the container, each label and each value, so
   the admin preview can outline every cell exactly. A row with no label or no
   value does not render, which is how a hidden block leaves no empty row. */
export interface FactItem {
  label: string;
  /** Block keys for the label and the value, when they are editable. */
  labelKey?: string;
  value: ReactNode | null | undefined;
  valueKey?: string;
}

export function Facts({
  rows,
  className = "",
  labelWidth = "9rem",
  blockKey,
}: {
  rows: FactItem[];
  className?: string;
  labelWidth?: "9rem" | "12rem";
  /** The list block this whole set of rows shows, if it is one. */
  blockKey?: string;
}) {
  const shown = rows.filter((r) => r.label && r.value !== null && r.value !== undefined && r.value !== "");
  if (!shown.length) return null;
  const cols = labelWidth === "12rem" ? "sm:grid-cols-[12rem_minmax(0,1fr)]" : "sm:grid-cols-[9rem_minmax(0,1fr)]";
  return (
    <dl data-cms-block={blockKey} className={`border-b-[1.5px] border-rule ${className}`}>
      {shown.map((r, i) => (
        <div key={i} className={`grid gap-x-6 gap-y-1 border-t-[1.5px] border-rule py-3 ${cols}`}>
          <dt
            data-cms-block={r.labelKey}
            className="font-mono text-[14px] uppercase leading-[1.7] tracking-[0.16em] text-body"
          >
            {r.label}
          </dt>
          <dd data-cms-block={r.valueKey} className="t-body tnum text-ink">
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
