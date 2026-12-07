import { randomBytes } from "node:crypto";
import Stripe from "stripe";
import { json, requireEnv, sendNotice, adminClient } from "./_lib/admin.js";
import { bundleIncludes, type IncludedProduct } from "./_lib/bundle.js";

/**
 * Stripe signs the exact bytes it sent, so the body must reach constructEvent
 * untouched. The Web-standard handler signature is used deliberately:
 * `request.text()` gives the raw payload. The Next.js
 * `config = { api: { bodyParser: false } }` export does nothing in a plain
 * Vercel function, so the body arrives pre-parsed and every signature check
 * fails.
 */

const TOKEN_HOURS = 24;
const MAX_DOWNLOADS = 5;

export async function POST(request: Request) {
  const stripe = new Stripe(requireEnv("STRIPE_SECRET_KEY"));
  const signature = request.headers.get("stripe-signature");
  let event: Stripe.Event;

  // Verify before trusting anything in the payload. An unverified request is
  // just a stranger claiming a payment happened.
  try {
    event = await stripe.webhooks.constructEventAsync(
      await request.text(),
      signature ?? "",
      requireEnv("STRIPE_WEBHOOK_SECRET")
    );
  } catch (err) {
    console.error("Webhook signature verification failed", err);
    return new Response("Invalid signature", { status: 400 });
  }

  /* Two events can mean "this is paid, fulfil it".
   *
   * `checkout.session.completed` fires when the session finishes, and for a
   * card that is the end of it. A delayed method settles later and announces
   * itself with `async_payment_succeeded`, with `completed` having arrived
   * earlier carrying `payment_status: "unpaid"`. Handling only the first meant
   * such a payment was taken and no order, token or file ever followed.
   *
   * Checkout is not pinned to immediate methods anywhere in this codebase, and
   * which methods are live is a Stripe Dashboard setting this repository
   * cannot see, so the safe assumption is that one can arrive. Both events
   * land in the same idempotent path below, which is keyed on the session id,
   * so a session that produces both is still fulfilled exactly once. */
  const FULFIL = ["checkout.session.completed", "checkout.session.async_payment_succeeded"];
  if (!FULFIL.includes(event.type)) {
    return json({ received: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (session.payment_status !== "paid") {
    return json({ received: true, ignored: "unpaid" });
  }

  try {
    const supabase = adminClient();

    // Idempotency. Stripe retries deliveries, and a retry must not mint a
    // second download token for one payment. stripe_session_id is unique, so
    // this is enforced at the database level too.
    const { data: existing } = await supabase
      .from("orders")
      .select("id")
      .eq("stripe_session_id", session.id)
      .maybeSingle();

    if (existing) return json({ received: true, duplicate: true });

    const productId = session.metadata?.product_id;
    if (!productId) {
      console.error("checkout.session.completed with no product_id", session.id);
      return json({ received: true, ignored: "no product_id" });
    }

    /* What was bought. A bundle unlocks other products' files, so the list
       of what it includes is worked out here, once, and stored on the order
       (orders.includes, migration 0011). The download reads that snapshot,
       so later catalogue changes never change what this buyer gets.

       A database without 0011 has no `category` column; that read fails and
       the order is written as an ordinary one, exactly as before. */
    let product: { title: string; episode?: number | null; category?: string } | null = null;
    {
      const full = await supabase.from("products").select("title, category, episode").eq("id", productId).maybeSingle();
      if (!full.error) product = full.data;
      else product = (await supabase.from("products").select("title").eq("id", productId).maybeSingle()).data;
    }
    let included: IncludedProduct[] | null = null;
    if (product?.category === "bundle") {
      included = await bundleIncludes(supabase, { episode: product.episode ?? null });
    }

    const payerEmail = session.customer_details?.email ?? session.customer_email ?? null;
    const { error } = await supabase.from("orders").insert({
      stripe_session_id: session.id,
      product_id: productId,
      download_token: randomBytes(32).toString("base64url"),
      expires_at: new Date(Date.now() + TOKEN_HOURS * 3_600_000).toISOString(),
      max_downloads: MAX_DOWNLOADS,
      amount_cents: session.amount_total,
      currency: session.currency,
      /* The only handle on this order is a token inside an email Stripe sent.
         Without the address, a buyer who loses that email cannot be found:
         there is no account here and nothing else to search on. Stripe already
         collected it for its own receipt. `customer_details` is the address
         used at checkout; `customer_email` is only set when the session was
         pre-filled, which ours never is. */
      payer_email: payerEmail,
      /* Stamped by create-checkout-session, which refuses to open a session
         without the Article 16(m) acknowledgement. Kept on the order because
         the trader is the one who has to be able to show consent was given. */
      withdrawal_consent_at: session.metadata?.withdrawal_consent_at ?? null,
      ...(included ? { includes: included.map((p) => p.id) } : {}),
    });

    // A unique violation means a concurrent delivery won the race. Still fine.
    if (error && error.code !== "23505") throw error;

    /* Tell CLÉ a sale happened. Only the delivery that created the order
       sends, so a Stripe retry never emails twice. Goes to the enquiries
       inbox, and also to ORDER_NOTIFY_TO once that is set. */
    if (!error) {
      const amount = session.amount_total == null ? "unknown" : `${(session.amount_total / 100).toFixed(2)} ${(session.currency ?? "").toUpperCase()}`;
      await sendNotice({
        to: [process.env.ENQUIRY_NOTIFY_TO, process.env.ORDER_NOTIFY_TO],
        replyTo: payerEmail ?? undefined,
        subject: `New order: ${product?.title ?? "a product"} (${amount})`,
        text: [
          `Product: ${product?.title ?? productId}`,
          `Amount: ${amount}`,
          `Buyer email: ${payerEmail ?? "Not given"}`,
          `Time: ${new Date((session.created ?? Date.now() / 1000) * 1000).toISOString()}`,
          `Stripe session: ${session.id}`,
          ...(included ? ["", "Bundle includes:", ...included.map((p) => `- ${p.title}`)] : []),
        ].join("\n"),
      });
    }

    return json({ received: true });
  } catch (err) {
    // A non-2xx tells Stripe to retry, which is what we want for a transient
    // fault. The customer has paid and must end up with a token.
    console.error("Webhook processing failed", err);
    return json({ error: "Processing failed" }, 500);
  }
}
