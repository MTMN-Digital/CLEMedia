import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/* ============================================================================
   Run 4: the shared kicker, lead, button and text link do not pass a
   data-cms-block attribute through, so the admin preview cannot outline them
   exactly. These four mirror the classes of Kicker, Lead, Button and TextLink
   in src/components/ui.tsx one for one and add the attribute. Same markup,
   same look; used by the shop, contact, journal and 404 pages.
   ========================================================================== */

export function Kick({ children, className = "", block }: { className?: string; children: ReactNode; block?: string }) {
  return <p className={`eyebrow ${className}`} data-cms-block={block}>{children}</p>;
}

export function Lede({ children, className = "", block }: { className?: string; children: ReactNode; block?: string }) {
  const cap = /\bmax-w-/.test(className) ? "" : "max-w-[58ch]";
  return <p className={`t-lead ${cap} ${className}`} data-cms-block={block}>{children}</p>;
}

export function Btn({
  children, to, href, variant = "primary", size = "normal", type = "button", onClick, disabled, className = "", block,
}: {
  variant?: "primary" | "quiet";
  className?: string;
  href?: string;
  onClick?: () => void;
  to?: string;
  children: ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  block?: string;
  size?: "normal" | "large";
}) {
  const big = size === "large" ? "px-8 py-5 text-[17px]" : "";
  const cls = `btn ${variant === "primary" ? "btn-primary" : "btn-quiet"} ${big} ${className}`;
  if (to) return <Link to={to} className={cls} data-cms-block={block}>{children}</Link>;
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} data-cms-block={block}>{children}</a>;
  return <button type={type} onClick={onClick} disabled={disabled} className={cls} data-cms-block={block}>{children}</button>;
}

export function TLink({
  children, to, href, className = "", block,
}: {
  children: ReactNode;
  block?: string;
  className?: string;
  to?: string;
  href?: string;
}) {
  const cls = `link-draw inline-flex items-center gap-1.5 text-[15px] font-semibold text-red-deep ${className}`;
  if (to) return <Link to={to} className={cls} data-cms-block={block}>{children}</Link>;
  return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} data-cms-block={block}>{children}</a>;
}
