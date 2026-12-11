/** How the editor placed a text block (Run 6). Unset means "as designed". */
export type BlockAlign = "center" | "left" | "right";
export type BlockWidth = "wide" | "narrow";
export type BlockSize = "smaller" | "larger";
/** Pictures only: show the whole picture, or which part a crop keeps. */
export type BlockCrop = "whole" | "bottom" | "top";
export interface BlockLook {
  crop?: BlockCrop;
  align?: BlockAlign;
  width?: BlockWidth;
  size?: BlockSize;
}

export type BlockValue = { items?: Record<string, string>[]; alt?: string; text?: string; url?: string; html?: string; hidden?: boolean } & BlockLook;

export interface ContentBlock {
  type: "image" | "text" | "link" | "richtext";
  value: BlockValue;
  section_key: string;
  id: string;
  updated_at: string;
  page: string;
}

export interface Post {
  body: string | null;
  status: "scheduled" | "published" | "draft";
  author: string | null;
  id: string;
  excerpt: string | null;
  hero_image: string | null;
  published_at: string | null;
  hero_alt: string | null;
  category_id: string | null;
  slug: string;
  title: string;
}

export interface Category { id: string; sort_order: number; slug: string; name: string; description: string | null }

export interface Person {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  photo: string | null;
  type: "expert" | "team" | "advisor";
  sort_order: number;
  visible: boolean;
  unconfirmed: boolean;
  /** 0008. Production phases (1 to 5) this person is placed in. */
  phases?: number[];
  /** 0008. Alt text for `photo`. */
  photo_alt?: string | null;
  /** 0008. A bundled portrait (an AssetKey in src/lib/brand.ts) used while `photo` is empty. */
  asset_key?: string | null;
  /** 0009. An expert's own site, linked from /team. http(s) only (database check). */
  website?: string | null;
}

export interface MediaItem {
  id: string;
  title: string;
  outlet: string | null;
  published_on: string | null;
  description: string | null;
  thumbnail: string | null;
  link: string | null;
  embed_url: string | null;
  sort_order: number;
  /** 0008. */
  kind?: "video" | "podcast" | "press" | "interview";
  /** 0008. Alt text for `thumbnail`. */
  thumbnail_alt?: string | null;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  price_cents: number;
  currency: string;
  thumbnail: string | null;
  file_path: string;
  active: boolean;
  /** 0008. Running order on the shelf, lowest first. */
  sort_order?: number;
  /** 0008. Alt text for `thumbnail`. */
  thumbnail_alt?: string | null;
  created_at?: string;
  updated_at?: string;
  /** 0011. Which shelf it sits on. A bundle sells no file of its own. */
  category?: ProductCategory;
  /** 0011. Episode number. Null on the whole-series bundle. */
  episode?: number | null;
  /** 0011. Free sample PDF: a path in public-media (under samples/). */
  sample_path?: string | null;
  /** 0011. Optional wording for the free sample button. */
  sample_label?: string | null;
}

/** 0011. products.category. */
export type ProductCategory = "colouring" | "learning" | "bundle" | "activity";

/** Admin read only. Written by the Stripe webhook through the service role. */
export interface Order {
  download_count: number;
  amount_cents: number | null;
  product_id: string;
  payer_email: string | null;
  max_downloads: number;
  withdrawal_consent_at: string | null;
  expires_at: string;
  download_token: string;
  id: string;
  currency: string | null;
  stripe_session_id: string;
  created_at: string;
  /** 0011. A bundle order: the product ids it unlocked at purchase. */
  includes?: string[] | null;
}

export type EnquiryRoute = "press" | "educator" | "partnership" | "notify" | "general";

/** Admin read and update (handled) only. Inserted by api/contact.ts. */
export interface Enquiry {
  message: string | null;
  email: string | null;
  handled: boolean;
  organisation: string | null;
  name: string | null;
  created_at: string;
  id: string;
  route: EnquiryRoute;
}

/** `settings` row `app`. */
export interface AppSetting {
  target_window?: string | null;
  app_store_url?: string | null;
  play_store_url?: string | null;
  /** The app in a web browser (Conor, 11 Dec): shown beside the store links. */
  web_app_url?: string | null;
  launched: boolean;
}

export type SocialNetwork = "instagram" | "facebook" | "tiktok" | "linkedin" | "youtube";

/** `settings` row `links`. */
export interface LinksSetting {
  social: Partial<Record<SocialNetwork, string>>;
  show_site: string;
  /** The public email address, shown in the footer and on /contact. */
  email?: string | null;
}

/** `settings` row `quotes`: parent and educator quotations on the home page,
 *  each with the wording and attribution the person agreed to. */
export interface QuotesSetting {
  items: { words: string; from: string }[];
}

/** `settings` row `company`. The registered details on /privacy, /terms,
 *  /cookies, /media and /contact. Never in the footer (family home). */
export interface CompanySetting {
  office: string;
  legal: string;
  cro: string;
}

/** Every settings key the site reads, and the shape of its value. */
export interface SettingsMap {
  links: LinksSetting;
  quotes: QuotesSetting;
  company: CompanySetting;
  app: AppSetting;
}

export interface Settings {
  key: string;
  value: Record<string, unknown>;
}
