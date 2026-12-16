import { Helmet } from "react-helmet-async";
import { SITE } from "@/lib/site";

interface Props {
  title: string;
  path: string;
  description: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  type?: "article" | "product" | "website";
  image?: string;
}

export function Seo({ title: t, description: d, path, image, type = "website", jsonLd, noIndex }: Props) {
  /* An editor can hide a page's search title or description; never ship an empty one. */
  const title = t || SITE.name;
  const description = d || SITE.tagline;
  const url = `${SITE.url}${path}`;
  const full = path === "/" ? `${SITE.name} · ${SITE.tagline}` : `${title} · ${SITE.name}`;
  /* The shared card: the CLÉ mark beside Finn and Fia in the meadow, made
     2026-12-16 from the brand files (public/brand/og-default.jpg, 1200 x 630).
     Absolute, because WhatsApp, LinkedIn and Facebook ignore relative ones. */
  const img = image ? (image.startsWith("http") ? image : `${SITE.url}${image}`) : `${SITE.url}/brand/og-default.jpg`;
  /* Every page but home says where it sits, for the trail Google shows. */
  const crumbs =
    path === "/" || noIndex
      ? null
      : {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: SITE.name, item: `${SITE.url}/` },
            { "@type": "ListItem", position: 2, name: title, item: url },
          ],
        };
  const ld = [...(Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : []), ...(crumbs ? [crumbs] : [])];

  return (
    <Helmet>
      <title>{full}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      {!image && <meta property="og:image:width" content="1200" />}
      {!image && <meta property="og:image:height" content="630" />}
      <meta property="og:image:alt" content={`${SITE.name}: Finn and Fia in the meadow`} />
      <meta property="og:locale" content="en_IE" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={full} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />

      {ld.length > 0 && <script type="application/ld+json">{JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script>}
    </Helmet>
  );
}

/** Organization and WebSite JSON-LD for home. Only facts the client has
 *  published on the site itself (company name, registered office and
 *  number as on the Privacy page, founder, email); no founding date, staff
 *  count or awards. `sameAs` comes from the admin's Links settings, and a
 *  bare profile root (linkedin.com/company with no company) is left out. */
export function organizationJsonLd(links: { email?: string | null; show_site?: string | null; social?: Record<string, string | null | undefined> | null }) {
  const same = [links.show_site || SITE.showUrl, ...Object.values(links.social ?? {})]
    .filter((u): u is string => Boolean(u && /^https?:\/\/[^/\s]+\.[a-z]{2,}/i.test(u)) && !/linkedin\.com\/company\/?$/.test(u ?? ""));
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE.url}/#organization`,
      name: SITE.name,
      legalName: "CLE Family Media 25 Limited",
      url: `${SITE.url}/`,
      logo: `${SITE.url}/brand/cle-mark@2x.png`,
      image: `${SITE.url}/brand/og-default.jpg`,
      description:
        "Irish children's media company behind The Pawsitive Pugs & Pals. Edutainment for children aged 2 to 6, built on a Watch, Play, Learn model and a human-led production process.",
      email: links.email || undefined,
      founder: { "@type": "Person", name: "Conor Sexton", jobTitle: "Founder & CEO" },
      address: {
        "@type": "PostalAddress",
        streetAddress: "Curraghs, Liscarroll",
        addressLocality: "Mallow",
        addressRegion: "Co. Cork",
        postalCode: "P51 K2T9",
        addressCountry: "IE",
      },
      sameAs: [...new Set(same)],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      name: SITE.name,
      url: `${SITE.url}/`,
      inLanguage: "en-IE",
      publisher: { "@id": `${SITE.url}/#organization` },
    },
  ];
}
