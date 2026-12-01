// The fake backend. In a real shop this would be a database or another team's API.
// It runs on the server only: pages on the server call these functions directly,
// and code in the browser reaches them through the routes in `app/api/`.
import "server-only";

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { signReceipt } from "@/lib/payments";

export type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  image: string;
  stock: number;
};

export type Review = {
  id: string;
  productId: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  // The reviewer's own site. Optional, and always a web address (see lib/safe-url.ts).
  website?: string;
};

export type Simulation = { delayMs: number; failPercent: number };

const NO_SIMULATION: Simulation = { delayMs: 0, failPercent: 0 };
const MAX_DELAY_MS = 10_000;

/** Reads `?delay=` (ms) and `?fail=` (0-100 %) so you can fake a slow or broken API. */
export function readSimulation(params: URLSearchParams): Simulation {
  const delay = Number(params.get("delay") ?? 0);
  const fail = Number(params.get("fail") ?? 0);
  return {
    delayMs: Number.isFinite(delay)
      ? Math.min(Math.max(delay, 0), MAX_DELAY_MS)
      : 0,
    failPercent: Number.isFinite(fail) ? Math.min(Math.max(fail, 0), 100) : 0,
  };
}

export class SimulatedFailure extends Error {
  constructor() {
    super("Simulated server failure (?fail=)");
  }
}

export class CardDeclined extends Error {
  constructor() {
    super("Your card was declined.");
  }
}

// Like a payment company's test cards: this number is always declined.
export const DECLINED_TEST_CARD = "4000000000000002";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function simulate({ delayMs, failPercent }: Simulation) {
  if (delayMs > 0) await wait(delayMs);
  if (failPercent > 0 && Math.random() * 100 < failPercent)
    throw new SimulatedFailure();
}

// Read from disk on every call (not `import`), so editing a file in `data/`
// changes what the API returns without a rebuild, like a real database would.
async function readData<T>(fileName: string): Promise<T> {
  const file = path.join(process.cwd(), "data", fileName);
  return JSON.parse(await readFile(file, "utf8"));
}

export async function getProducts(simulation = NO_SIMULATION) {
  await simulate(simulation);
  return readData<Product[]>("products.json");
}

/** Products whose name, description or category contain every word of the query. */
export async function searchProducts(
  query: string,
  simulation = NO_SIMULATION,
) {
  const products = await getProducts(simulation);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter((product) => {
    const text =
      `${product.name} ${product.description} ${product.category}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export async function getProduct(id: string, simulation = NO_SIMULATION) {
  const products = await getProducts(simulation);
  return products.find((product) => product.id === id);
}

export const REVIEWS_PAGE_SIZE = 3;
const MAX_REVIEWS_PAGE_SIZE = 20;

export type ReviewsPage = { reviews: Review[]; nextCursor: string | null };

// Newest first. The date alone is not unique, so the id breaks ties.
function newestFirst(first: Review, second: Review) {
  return (
    second.date.localeCompare(first.date) || second.id.localeCompare(first.id)
  );
}

// A cursor remembers the last review the visitor saw: "continue after this one".
// It is not "page 2", so reviews added at the top later can't shift what comes next.
// Treat it as an opaque string: only this file knows how it is built.
function toCursor(review: Review) {
  return `${review.date}_${review.id}`;
}

function afterCursor(cursor: string) {
  const [date, id] = cursor.split("_");
  return (review: Review) => newestFirst({ date, id } as Review, review) < 0;
}

// Reviews written while the shop runs. A real shop would use a database. They sit on
// `globalThis` so every API route sees the same list, and they are gone after a restart.
const globalForReviews = globalThis as unknown as { addedReviews?: Review[] };
const addedReviews = (globalForReviews.addedReviews ??= []);

/** Saves a review that was already checked (see lib/review-input.ts). */
export async function addReview(
  productId: string,
  // The author is the logged-in user, chosen by the server, never by the request body.
  input: Pick<Review, "author" | "rating" | "text" | "website">,
  simulation = NO_SIMULATION,
) {
  await simulate(simulation);
  const product = await getProduct(productId);
  if (!product) return undefined;

  const review: Review = {
    ...input,
    id: `u${Date.now().toString(36)}${addedReviews.length}`,
    productId,
    // The server decides the date. A visitor must not be able to back-date a review.
    date: new Date().toISOString(),
  };
  addedReviews.push(review);
  return review;
}

/** One page of a product's reviews, newest first, plus where the next page starts. */
export async function getReviewsPage(
  productId: string,
  options: { cursor?: string; limit?: number } = {},
  simulation = NO_SIMULATION,
): Promise<ReviewsPage> {
  await simulate(simulation);
  const limit = Math.min(
    Math.max(Math.floor(options.limit ?? REVIEWS_PAGE_SIZE), 1),
    MAX_REVIEWS_PAGE_SIZE,
  );
  const all = [...(await readData<Review[]>("reviews.json")), ...addedReviews];
  const newestFirstReviews = all
    .filter((review) => review.productId === productId)
    .sort(newestFirst);

  const remaining = options.cursor
    ? newestFirstReviews.filter(afterCursor(options.cursor))
    : newestFirstReviews;

  const reviews = remaining.slice(0, limit);
  const hasMore = remaining.length > limit;
  return {
    reviews,
    nextCursor: hasMore ? toCursor(reviews[reviews.length - 1]) : null,
  };
}

/** Pretends to take a payment. The decline test card always fails. */
export async function placeOrder(
  cardNumber: string,
  simulation = NO_SIMULATION,
) {
  await simulate(simulation);
  // People type card numbers with spaces, so compare the digits only.
  if (cardNumber.replace(/\s/g, "") === DECLINED_TEST_CARD) {
    throw new CardDeclined();
  }
  const orderId = `CW-${Date.now().toString(36).toUpperCase()}`;
  return { orderId, receipt: signReceipt(orderId) };
}

// The saved hearts. A real shop would use a database. They sit on `globalThis` so every
// API route sees the same list, even when Next.js builds each route as its own bundle.
const globalForWishlist = globalThis as unknown as {
  savedWishlist?: Set<string>;
};
const savedWishlist = (globalForWishlist.savedWishlist ??= new Set<string>());

/** Saves or removes a heart on a product. */
export async function saveWishlistChoice(
  productId: string,
  liked: boolean,
  simulation = NO_SIMULATION,
) {
  const product = await getProduct(productId, simulation);
  if (!product) return undefined;
  if (liked) savedWishlist.add(productId);
  else savedWishlist.delete(productId);
  return { id: productId, liked };
}

/** The products the server has a heart for. Lets you check that offline changes arrived. */
export async function getWishlist(simulation = NO_SIMULATION) {
  await simulate(simulation);
  return { likedIds: [...savedWishlist] };
}

export async function getPromo(simulation = NO_SIMULATION) {
  await simulate(simulation);
  return {
    text: "Spring sale: 15% off everything for the home.",
    code: "SPRING15",
  };
}

// How a browser may reuse an answer. Each route picks the one that fits its data.
//   no-store   live or personal data: never kept (the stock stream, a payment).
//   revalidate kept, but the browser asks first. If nothing changed, a tiny 304 comes
//              back instead of the whole answer (the product list and its reviews).
//   short      the same answer is reused for a minute without asking (search results).
export type CachePolicy = "no-store" | "revalidate" | "short";

const CACHE_CONTROL: Record<CachePolicy, string> = {
  "no-store": "no-store",
  revalidate: "private, no-cache",
  short: "private, max-age=60",
};

// The browser may send one tag, a list of tags, a weak tag (W/"..."), or "*".
function etagMatches(header: string | null, etag: string) {
  if (!header) return false;
  const sent = header.split(",").map((tag) => tag.trim().replace(/^W\//, ""));
  return sent.includes("*") || sent.includes(etag);
}

/** Turns a fake-API call into an HTTP response: 200 with JSON, 304, 404, or a simulated 503. */
export async function toResponse(
  load: () => Promise<unknown>,
  request?: Request,
  cache: CachePolicy = "no-store",
) {
  try {
    const data = await load();
    if (data === undefined) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    const body = JSON.stringify(data);
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Cache-Control": CACHE_CONTROL[cache],
    };

    if (cache === "revalidate") {
      // A fingerprint of the answer: it changes only when the answer does.
      const etag = `"${createHash("sha1").update(body).digest("hex")}"`;
      headers.ETag = etag;
      if (etagMatches(request?.headers.get("If-None-Match") ?? null, etag)) {
        // The browser's saved copy is still right, so send no body.
        return new Response(null, { status: 304, headers });
      }
    }
    return new Response(body, { headers });
  } catch (error) {
    if (error instanceof SimulatedFailure) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof CardDeclined) {
      return Response.json({ error: error.message }, { status: 402 });
    }
    throw error;
  }
}
