/* Holding page on clefamilymedia.com until launch.

   The public sees one waiting page. Anyone with the link
   https://clefamilymedia.com/?preview=<HOLD_TOKEN> gets a cookie and sees the
   full site. /api stays open (Stripe webhook, enquiries). cle-media.vercel.app
   redirects to clefamilymedia.com (except /api). To launch: set SITE_HOLD=off in Vercel production and redeploy. */

export const config = { matcher: "/((?!api/|fonts/|brand/|favicon).*)" };

const HOSTS = new Set(["clefamilymedia.com", "www.clefamilymedia.com"]);

export default function middleware(req: Request): Response | undefined {
  const url = new URL(req.url);
  /* The old address goes to the real one, path and query kept. /api is not
     matched, so a webhook still pointed at it keeps working. */
  if (url.hostname === "cle-media.vercel.app") {
    return new Response(null, { status: 308, headers: { Location: `https://clefamilymedia.com${url.pathname}${url.search}` } });
  }
  const token = process.env.HOLD_TOKEN;
  if (process.env.SITE_HOLD === "off" || !HOSTS.has(url.hostname) || !token) return;

  if (url.searchParams.get("preview") === token) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: "/",
        "Set-Cookie": `cle_preview=${token}; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax`,
      },
    });
  }
  if (req.headers.get("cookie")?.split(/;\s*/).includes(`cle_preview=${token}`)) return;

  return new Response(PAGE, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "86400", "X-Robots-Tag": "noindex" },
  });
}

const PAGE = `<!doctype html>
<html lang="en-IE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>CLÉ Family Media</title>
<link rel="icon" href="/favicon.svg">
<style>
@font-face{font-family:"Calistoga";src:url("/fonts/calistoga-latin.woff2") format("woff2");font-display:swap}
@font-face{font-family:"Hanken Grotesk";src:url("/fonts/hanken-latin.woff2") format("woff2");font-weight:100 900;font-display:swap}
:root{--paper:#f5ecd9;--ink:#1a1614}
*{margin:0;box-sizing:border-box}
body{min-height:100svh;display:grid;place-items:center;padding:24px 16px;background:var(--paper);color:var(--ink);font-family:"Hanken Grotesk",system-ui,sans-serif;text-align:center}
img{width:min(260px,60vw);height:auto;display:block;margin:0 auto 32px}
h1{font-family:"Calistoga",Georgia,serif;font-weight:400;font-size:clamp(28px,6vw,44px);line-height:1.1}
p{margin-top:12px;font-size:18px;opacity:.75}
</style>
</head>
<body>
<main>
<img src="/brand/mark-splash@2x.webp" alt="CLÉ Family Media">
<h1>Our new website is nearly here.</h1>
<p>Check back soon.</p>
</main>
</body>
</html>`;
