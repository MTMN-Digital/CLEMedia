import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui";
import { IconArrow } from "@/components/icons";
import { useSectionHidden, useList, useBlock } from "@/lib/content";
import { COPY } from "./copy";
import { STUDY_OPEN } from "./config";
import type { RouteId } from "./RoutePicker";
import { OFFLINE, SETTINGS, OPEN, SCALE, AGES, type Choice, ROLES, SIZES, STATEMENTS } from "./questions";

/* ============================================================================
   The educator questionnaire.

   GATED BY STUDY_OPEN (config.ts). The client requires the participant
   information and the handling of responses to be agreed before this collects
   anything, and they are not. So while the gate is false:
     - the whole form renders and can be read, in full, in order;
     - every field is disabled, and a notice ABOVE the form says so in words,
       so nothing is switched off silently;
     - the submit handler returns before any request, as well as the button
       being inert, so a form submitted by some other route still sends
       nothing;
     - the confirmation panel exists but cannot be reached.
   Opening the study is a change to STUDY_OPEN and nothing here.

   Every question's wording is a draft: see questions.ts.
   ========================================================================== */

/* One group of radios as pills, the same control as the enquiry type on
   /contact. Native inputs, visually hidden, so it is keyboard and screen
   reader operable; `disabled` is honest while the study is closed. */
function Pills({
  name, legend, options, value, onChange, closed, required = true, legendKey, optionsKey,
}: {
  onChange: (v: string) => void;
  required?: boolean;
  legendKey?: string;
  optionsKey?: string;
  value: string;
  closed: boolean;
  options: Choice[];
  name: string;
  legend: string;
}) {
  if (!options.length) return null;
  return (
    <fieldset>
      {legend && (
        <legend data-cms-block={legendKey} className="field-label">
          {legend}
        </legend>
      )}
      <div data-cms-block={optionsKey} className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <label
            key={o.value}
            className={`chip min-h-[44px] ${closed ? "cursor-not-allowed" : ""}`}
            data-on={value === o.value ? "" : undefined}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              disabled={closed}
              required={required}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* A group's answers: the page's own, with the editor's wording laid over each
   by position. The values the form sends never change. A hidden list is no
   options, so the whole group drops out. */
function useChoices(key: string, base: Choice[]): Choice[] {
  const items = useList("case-study", key, base.map((c) => ({ label: c.label })));
  return items.map((it, i) => ({ value: base[i % base.length].value, label: it.label }));
}

export function Questionnaire({ route }: { route: RouteId }) {
  const closed = !STUDY_OPEN;
  const t = (k: string) => useBlock("case-study", k, COPY[k]);
  const hidden = useSectionHidden("case-study", "The questionnaire form");
  const closedHeading = t("form.closed.heading");
  const closedBody = t("form.closed.body");
  const draft = t("form.draft");
  const routeWords = t("form.route");
  const legends = {
    role: t("form.role.legend"),
    setting: t("form.setting.legend"),
    age: t("form.age.legend"),
    size: t("form.size.legend"),
    offline: t("form.offline.legend"),
  };
  const roles = useChoices("form.role.options", ROLES);
  const settings = useChoices("form.setting.options", SETTINGS);
  const ages = useChoices("form.age.options", AGES);
  const sizes = useChoices("form.size.options", SIZES);
  const offlines = useChoices("form.offline.options", OFFLINE);
  const scale = useChoices("form.scale.options", SCALE);
  const statementsIntro = t("form.statements.intro");
  const statementTexts = useList("case-study", "form.statements", STATEMENTS.map((s) => ({ text: s.text })));
  const openTexts = useList("case-study", "form.open", OPEN.map((q) => ({ text: q.text })));
  const optional = t("form.optional");
  const emailLabel = t("form.email.label");
  const btnClosed = t("form.button.closed");
  const btnBusy = t("form.button.busy");
  const btnSend = t("form.button.send");
  const noteClosed = t("form.note.closed");
  const noteOpen = t("form.note.open");
  const errSave = t("form.error.save");
  const errConnection = t("form.error.connection");
  const thanksHeading = t("form.thanks.heading");
  const thanksBody = t("form.thanks.body");
  const [a, setA] = useState<Record<string, string>>({});
  const set = (k: string) => (v: string) => setA((d) => ({ ...d, [k]: v }));
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    /* The gate, enforced here as well as on the button. */
    if (!STUDY_OPEN) return;
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/study-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(fd), ...a, route }),
      });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        setError(d.error ?? errSave);
      } else {
        setSent(true);
      }
    } catch {
      setError(errConnection);
    } finally {
      setBusy(false);
    }
  }

  /* The confirmation. Moves focus into itself so a keyboard or screen reader
     user lands on it rather than on a form that has vanished. */
  if (hidden) return null;

  if (sent) {
    return (
      <div
        role="status"
        tabIndex={-1}
        ref={(el) => el?.focus()}
        className="card rounded-[var(--radius-lg)] px-6 py-8 sm:px-8"
      >
        {thanksHeading && <h3 data-cms-block="form.thanks.heading" className="t-h2 max-w-[16ch]">{thanksHeading}</h3>}
        {thanksBody && (
          <p data-cms-block="form.thanks.body" className={`t-body max-w-[52ch] text-body ${thanksHeading ? "mt-4" : ""}`}>
            {thanksBody}
          </p>
        )}
      </div>
    );
  }

  const offlineUsed = a.offline_activity !== undefined && a.offline_activity !== "none";

  return (
    <div>
      {/* Plain, and above the form rather than below it. Not an apology. */}
      {closed && (closedHeading || closedBody) && (
        <div role="note" className="mb-8 rounded-[var(--radius-md)] border-[1.5px] border-ink bg-raised px-5 py-5 sm:px-6">
          {closedHeading && <p data-cms-block="form.closed.heading" className="t-h3">{closedHeading}</p>}
          {closedBody && (
            <p data-cms-block="form.closed.body" className={`t-body max-w-[60ch] text-body ${closedHeading ? "mt-2" : ""}`}>
              {closedBody}
            </p>
          )}
        </div>
      )}

      <form onSubmit={submit} aria-describedby={draft || routeWords ? "draft-note" : undefined}>
        {/* Honeypot, no CAPTCHA, which would cost us accessibility. */}
        <div aria-hidden="true" className="absolute left-[-9999px]">
          <label htmlFor="study-website">Leave this empty</label>
          <input id="study-website" name="company_website" tabIndex={-1} autoComplete="off" />
        </div>

        {(draft || routeWords) && (
          <p id="draft-note" className="t-sm max-w-[60ch] text-body">
            <span data-cms-block="form.draft">{draft}</span> <span data-cms-block="form.route">{routeWords}</span>{" "}
            {route === "ireland" ? "Ireland (Aistear)" : "England (EYFS)"}.
          </p>
        )}

        <div className="mt-8 grid gap-8">
          <Pills name="role" legend={legends.role} legendKey="form.role.legend" optionsKey="form.role.options" options={roles} value={a.role ?? ""} onChange={set("role")} closed={closed} />
          <Pills name="setting" legend={legends.setting} legendKey="form.setting.legend" optionsKey="form.setting.options" options={settings} value={a.setting ?? ""} onChange={set("setting")} closed={closed} />
          <Pills name="age_band" legend={legends.age} legendKey="form.age.legend" optionsKey="form.age.options" options={ages} value={a.age_band ?? ""} onChange={set("age_band")} closed={closed} />
          <Pills name="group_size" legend={legends.size} legendKey="form.size.legend" optionsKey="form.size.options" options={sizes} value={a.group_size ?? ""} onChange={set("group_size")} closed={closed} />
          <Pills name="offline_activity" legend={legends.offline} legendKey="form.offline.legend" optionsKey="form.offline.options" options={offlines} value={a.offline_activity ?? ""} onChange={set("offline_activity")} closed={closed} />
        </div>

        <div className="mt-12 grid gap-8 border-t-[1.5px] border-rule pt-10">
          {statementsIntro && (
            <p data-cms-block="form.statements.intro" className="t-body max-w-[60ch] text-body">
              {statementsIntro}
            </p>
          )}
          {STATEMENTS.map((s, i) => ({ s, text: statementTexts[i]?.text ?? "" })).filter(({ s }) => !s.onlyIfOffline || offlineUsed || closed).map(({ s, text }) => (
            <Pills
              key={s.field}
              name={s.field}
              legend={text}
              legendKey="form.statements"
              optionsKey="form.scale.options"
              options={statementTexts.length ? scale : []}
              value={a[s.field] ?? ""}
              onChange={set(s.field)}
              closed={closed}
            />
          ))}
        </div>

        <div className="mt-12 grid gap-8 border-t-[1.5px] border-rule pt-10">
          {OPEN.map((q, i) => openTexts.length ? (
            <div key={q.field}>
              <label htmlFor={`q-${q.field}`} data-cms-block="form.open" className="field-label">
                {openTexts[i]?.text ?? q.text} {optional && <span data-cms-block="form.optional" className="opt">{optional}</span>}
              </label>
              <textarea
                id={`q-${q.field}`}
                name={q.field}
                rows={5}
                maxLength={2000}
                disabled={closed}
                className="field-textarea"
              />
            </div>
          ) : null)}
          <div>
            <label htmlFor="q-contact" data-cms-block="form.email.label" className="field-label">
              {emailLabel} {optional && <span data-cms-block="form.optional" className="opt">{optional}</span>}
            </label>
            <input
              id="q-contact"
              name="contact_email"
              type="email"
              autoComplete="email"
              maxLength={320}
              disabled={closed}
              className="field-input"
            />
          </div>
        </div>

        {error && <p role="alert" className="t-sm mt-6 font-medium text-red-deep">{error}</p>}

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          {(closed ? btnClosed : busy ? btnBusy : btnSend) && (
            <span data-cms-block={closed ? "form.button.closed" : busy ? "form.button.busy" : "form.button.send"} className="contents">
              <Button type="submit" disabled={closed || busy}>
                {closed ? btnClosed : busy ? btnBusy : btnSend}
                <IconArrow size={16} />
              </Button>
            </span>
          )}
          {(closed ? noteClosed : noteOpen) && (
            <p data-cms-block={closed ? "form.note.closed" : "form.note.open"} className="t-sm text-body">
              {closed ? noteClosed : noteOpen}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
