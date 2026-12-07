import { useRef, useState, useId } from "react";
import { publicUrl, validateSample, uploadSample, SAMPLE_RULES } from "@/lib/admin";
import { AdminButton } from "@/components/admin/kit";

/* The free sample: one PDF in the PUBLIC bucket (public-media, samples/),
   which anyone can open from the product page with no sign-up. Uploads as
   soon as it is picked, like the cover, so the link shown is the stored
   file. `onChange` gets the storage path, or "" when removed; the row is not
   saved until the form is. */
export function SampleUpload({ path, stem, onChange }: { path: string; onChange: (path: string) => void; stem: string }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    const invalid = validateSample(file);
    if (invalid) return setProblem(invalid);
    setProblem(null);
    setBusy(true);
    const r = await uploadSample(file, stem);
    setBusy(false);
    if (input.current) input.current.value = "";
    if (r.error !== null) return setProblem(r.error);
    onChange(r.data.path);
  }

  return (
    <div className="adm-field">
      <p className="field-label" id={`${id}-l`}>
        Free sample <span className="adm-muted">(optional)</span>
      </p>
      <div className="adm-upload" role="group" aria-labelledby={`${id}-l`}>
        <div className="adm-upload__row">
          <div className="adm-upload__meta">
            <strong>{path ? path.split("/").pop() : "No sample yet"}</strong>
            <span className="adm-muted">
              {path ? (
                <a href={publicUrl(path)} target="_blank" rel="noreferrer">
                  Open the sample
                </a>
              ) : (
                `A few pages anyone can download free, for example the cover and 4 pages. ${SAMPLE_RULES.label}.`
              )}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <AdminButton variant="quiet" size="sm" onClick={() => input.current?.click()} busy={busy} busyLabel="Uploading">
              {path ? "Replace sample" : "Choose PDF"}
            </AdminButton>
            {path && (
              <AdminButton variant="quiet" size="sm" onClick={() => onChange("")}>
                Remove
              </AdminButton>
            )}
          </div>
          <input
            ref={input}
            type="file"
            accept={SAMPLE_RULES.accept}
            className="adm-sr"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </div>
      </div>
      {problem && (
        <p className="adm-error" role="alert">
          {problem}
        </p>
      )}
    </div>
  );
}
