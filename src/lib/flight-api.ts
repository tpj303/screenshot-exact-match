// Client for the Flight Price Notifier backend (API Gateway -> Lambda -> DynamoDB).
// The browser holds no AWS credentials: it only calls these public HTTP routes (/subscriptions, /subscribe, /cancel).
// Supabase stays auth-only; subscription data lives in DynamoDB on AWS.

export const FLIGHT_API_URL: string = (
  import.meta.env["VITE_FLIGHT_API_URL"] ?? "https://skmnfhlfy3.execute-api.us-east-1.amazonaws.com"
).replace(/\/+$/, "");

export type PlanName = "tokyo" | "seoul";

export interface Plan {
  name: PlanName;
  route: string;
  label: string;
  english: string;
  /** Rough recent fare in TWD, only to help people pick a sane budget. */
  hint: number;
}

export const PLANS = [
  { name: "tokyo", route: "TPE-TYO", label: "台北 ✈ 東京", english: "Taipei → Tokyo", hint: 9000 },
  { name: "seoul", route: "TPE-SEL", label: "台北 ✈ 首爾", english: "Taipei → Seoul", hint: 7100 },
] as const satisfies readonly Plan[];

/** Display-only monthly price; the server charges whatever `amount` is in the flight/ecpay secret. */
export const MONTHLY_PRICE_TWD = 300;

export type SubscriptionStatus = "pending_payment" | "active" | "cancelled" | "expired";

export interface Subscription {
  email: string;
  route: string;
  plan_name: PlanName;
  target_price: number;
  currency: "TWD";
  /** Missing on rows created before the M2 paywall — treated as unpaid. */
  subscription_status?: SubscriptionStatus;
  /** Last day (Taipei date, YYYY-MM-DD) the paid period covers. */
  current_period_end_date?: string;
  created_at?: string;
  updated_at?: string;
}

export function statusOf(subscription: Subscription): SubscriptionStatus {
  return subscription.subscription_status ?? "pending_payment";
}

/** What /subscribe did: updated a paid row in place, or returned ECPay's auto-submit checkout form. */
export type SaveResult = { kind: "updated" } | { kind: "checkout"; html: string };

async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string };
    if (body.error) return body.error;
  } catch {
    // fall through to the generic message
  }
  return `Request failed (${response.status})`;
}

export async function listSubscriptions(email: string): Promise<Subscription[]> {
  const response = await fetch(
    `${FLIGHT_API_URL}/subscriptions?email=${encodeURIComponent(email)}`,
  );
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { items?: Subscription[] };
  return body.items ?? [];
}

export async function saveSubscription(input: {
  email: string;
  plan_name: PlanName;
  target_price: number;
}): Promise<SaveResult> {
  const response = await fetch(`${FLIGHT_API_URL}/subscribe`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await readError(response));
  // text/html -> ECPay's cashier form (user still has to pay); JSON -> in-place update.
  const contentType = response.headers?.get("content-type") ?? "";
  if (contentType.includes("text/html")) {
    return { kind: "checkout", html: await response.text() };
  }
  return { kind: "updated" };
}

/** Hand the browser to ECPay: the returned page's inline script auto-POSTs the signed form. */
export function startCheckout(html: string): void {
  document.open();
  document.write(html);
  document.close();
}

export async function cancelSubscription(input: { email: string; route: string }): Promise<void> {
  const response = await fetch(`${FLIGHT_API_URL}/cancel`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await readError(response));
}

export function formatTwd(amount: number): string {
  return `NT$${Math.round(amount).toLocaleString("en-US")}`;
}
