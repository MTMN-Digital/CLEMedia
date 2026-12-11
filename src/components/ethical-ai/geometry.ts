import { STATIONS } from "./stations";

/* ============================================================================
   Figure 1's geometry, shared by the two drawings of it: ProductionFlat (the
   whole line drawn at once, under 1024px) and EpisodeSequence (the same line
   drawn a step at a time beside the reader, from 1024px). The reasoning for
   every number is in ProductionFlat.tsx, which still carries its own copy
   with the notes beside it: anyone moving a gate there moves it here too.
   ========================================================================== */

export const VB_W = 600;
export const VB_H = 125;
export const TRACK_Y = 64;
export const X0 = 35;
export const X1 = VB_W - 35;
export const gateX = (i: number, n: number) => X0 + ((X1 - X0) * i) / (n - 1);

export const RETURN_Y = 25;
export const RETURN_CORNER = 11;
const RETURN_HEAD_LENGTH = 12;
const RETURN_HEAD_HALF_WIDTH = 6;

export function arrowHeadFromEndTangent(endX: number, endY: number, controlX: number, controlY: number) {
  const tangentX = endX - controlX;
  const tangentY = endY - controlY;
  const tangentLength = Math.hypot(tangentX, tangentY);
  const backX = endX - (tangentX / tangentLength) * RETURN_HEAD_LENGTH;
  const backY = endY - (tangentY / tangentLength) * RETURN_HEAD_LENGTH;
  const normalX = (-tangentY / tangentLength) * RETURN_HEAD_HALF_WIDTH;
  const normalY = (tangentX / tangentLength) * RETURN_HEAD_HALF_WIDTH;
  return `M${backX + normalX} ${backY + normalY} L${endX} ${endY} L${backX - normalX} ${backY - normalY}`;
}

/** Where everything on the line sits, from STATIONS. `stations` is in the
 *  order the page lists the steps: x along the track and what kind of mark. */
export function lineGeometry() {
  const people = STATIONS.filter((s) => s.kind !== "tool");
  const n = people.length;
  let k = 0;
  const raw = STATIONS.map((s) => (s.kind === "tool" ? null : gateX(k++, n)));
  /* A tool sits midway between the people either side of it. */
  const stations = STATIONS.map((s, i) => {
    let x = raw[i];
    if (x === null) {
      const before = raw.slice(0, i).filter((v): v is number => v !== null).pop() ?? X0;
      const after = raw.slice(i + 1).find((v): v is number => v !== null) ?? X1;
      x = (before + after) / 2;
    }
    return { x, kind: s.kind };
  });
  const toolX = stations.find((s) => s.kind === "tool")?.x ?? (gateX(1, n) + gateX(2, n)) / 2;
  const lastX = gateX(n - 1, n);

  const r = RETURN_CORNER;
  const returnStartY = TRACK_Y - 8;
  const returnTipY = TRACK_Y - 1.5;
  const returnRunEndY = returnTipY - RETURN_HEAD_LENGTH;
  const returnPath = [
    `M${lastX} ${returnStartY}`,
    `V ${RETURN_Y + r}`,
    `Q ${lastX} ${RETURN_Y} ${lastX - r} ${RETURN_Y}`,
    `H ${toolX + r}`,
    `Q ${toolX} ${RETURN_Y} ${toolX} ${RETURN_Y + r}`,
    `V ${returnRunEndY}`,
  ].join(" ");
  const returnHead = arrowHeadFromEndTangent(toolX, returnTipY, toolX, returnTipY - 5);
  const railMidX = (toolX + lastX) / 2;
  const railChevron = arrowHeadFromEndTangent(railMidX - 6, RETURN_Y, railMidX, RETURN_Y);
  return { people, n, stations, toolX, lastX, returnPath, returnHead, railChevron };
}
