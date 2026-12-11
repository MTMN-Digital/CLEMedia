/* The document's movable parts, as registry section names, in their designed
   order. cms.ts exports them as ORDERABLE for the admin; the page reads them
   to number the clauses by where they are shown. Kept apart from cms.ts so
   the public page does not load the block registry. Clause 1 opens the
   document, clause 6 carries its foot and the appendix closes it, so those
   three stay put; clauses 2 to 5 may be moved. */
export const ORDER = {
  sections: [
    "1 Position",
    "2 How an episode is made",
    "3 The tools",
    "4 What a tool is never used for",
    "5 Six commitments",
    "6 Review of this position",
    "Appendix A",
  ],
  pinned: ["1 Position", "6 Review of this position", "Appendix A"],
};
