import type { ReactNode } from "react";

/* The product sheet's status rows. Same markup as FactRows (a ruled dl, mono
   label, t-body value), kept here so each label and value can carry the
   data-cms-block the admin preview uses to open the right block. A row with
   no value renders nothing. */
export interface StatusRow {
  /** The block the label is. */
  labelKey: string;
  label: string;
  /** The block the whole value is, when the value is one block. */
  valueKey?: string;
  value: ReactNode | null | undefined;
}

export function StatusRows({ rows }: { rows: StatusRow[] }) {
  const shown = rows.filter((r) => r.value !== null && r.value !== undefined && r.value !== "");
  if (!shown.length) return null;
  return (
    <dl className="border-b-[1.5px] border-rule">
      {shown.map((r) => (
        <div key={r.labelKey} className="grid grid-cols-1 gap-x-6 gap-y-1 border-t-[1.5px] border-rule py-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
          <dt data-cms-block={r.labelKey} className="font-mono text-[14px] uppercase leading-[1.7] tracking-[0.16em] text-body">
            {r.label}
          </dt>
          <dd data-cms-block={r.valueKey} className="t-body tnum min-w-0 text-ink [overflow-wrap:anywhere]">
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
