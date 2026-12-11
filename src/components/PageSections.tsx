import { Fragment, type ReactNode } from "react";
import { useList } from "@/lib/content";
import { resolveOrder } from "@/lib/pages";

/* ============================================================================
   A page's top-level sections, in the order the editor saved in the admin
   (block `layout.order`, value { items: [{ id }] }). With nothing saved the
   page renders in the order written here, unchanged.

     <PageSections page="home" sections={[
       { id: "Top of the page", node: <Hero />, pinned: true },
       { id: "What we believe", node: <Thesis /> },
       ...
     ]} />

   `id` is the registry section name (the string useSectionHidden takes), so
   the admin can list them by the names the editor already sees. Pinned
   sections never move. Register the page as orderable in its cms.ts with
   `export const ORDERABLE = { sections: [...ids in this order], pinned: [...] }`.
   ========================================================================== */

export interface PageSection {
  id: string;
  pinned?: boolean;
  node: ReactNode;
}

const NONE: { id: string }[] = [];

export function PageSections({ page, sections }: { sections: PageSection[]; page: string }) {
  const saved = useList(page, "layout.order", NONE).map((it) => it.id);
  const byId = new Map(sections.map((s) => [s.id, s]));
  const order = saved.length ? resolveOrder(sections, saved) : sections.map((s) => s.id);
  return (
    <>
      {order.map((id) => (
        <Fragment key={id}>{byId.get(id)?.node}</Fragment>
      ))}
    </>
  );
}
