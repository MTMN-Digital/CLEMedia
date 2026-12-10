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
  /* One label column for the whole list, shared by every row through
     subgrid: it is the set width, or the longest single word in any label
     when that is wider (a label the editor wrote as one long word would
     otherwise run into its value), capped at 16rem past which the word
     breaks. Every value in the list starts at the same x. */
  const cols =
    labelWidth === "12rem"
      ? "sm:grid-cols-[minmax(12rem,min-content)_minmax(0,1fr)]"
      : "sm:grid-cols-[minmax(9rem,min-content)_minmax(0,1fr)]";
  return (
    <dl data-cms-block={blockKey} className={`border-b-[1.5px] border-rule sm:grid sm:gap-x-6 ${cols} ${className}`}>
      {shown.map((r, i) => (
        <div key={i} className="grid gap-x-6 gap-y-1 border-t-[1.5px] border-rule py-3 sm:col-span-2 sm:grid-cols-subgrid">
          <dt
            data-cms-block={r.labelKey}
            className="min-w-0 break-words font-mono text-[14px] uppercase leading-[1.7] tracking-[0.16em] text-body sm:max-w-[16rem]"
          >
            {r.label}
          </dt>
          <dd data-cms-block={r.valueKey} className="t-body tnum min-w-0 break-words text-ink">
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
