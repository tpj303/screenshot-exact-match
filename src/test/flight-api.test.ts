import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cancelSubscription,
  formatTwd,
  listSubscriptions,
  saveSubscription,
  statusOf,
  FLIGHT_API_URL,
  type Subscription,
} from "@/lib/flight-api";

function mockFetch(response: {
  ok: boolean;
  status?: number;
  json?: unknown;
  contentType?: string;
  text?: string;
}) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: response.ok,
    status: response.status ?? (response.ok ? 200 : 400),
    headers: new Headers(response.contentType ? { "content-type": response.contentType } : {}),
    json: async () => response.json,
    text: async () => response.text ?? "",
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("flight api client", () => {
  it("lists subscriptions for an email, URL-encoded", async () => {
    const fetchMock = mockFetch({
      ok: true,
      json: { items: [{ route: "TPE-TYO", target_price: 10000 }] },
    });
    const items = await listSubscriptions("a+b@example.com");
    expect(fetchMock).toHaveBeenCalledWith(
      `${FLIGHT_API_URL}/subscriptions?email=a%2Bb%40example.com`,
    );
    expect(items).toHaveLength(1);
  });

  it("posts a subscription as JSON", async () => {
    const fetchMock = mockFetch({ ok: true, json: { ok: true } });
    await saveSubscription({ email: "a@example.com", plan_name: "seoul", target_price: 7000 });
    const [url, init] = fetchMock.mock.calls[0] as [string, { method: string; body: string }];
    expect(url).toBe(`${FLIGHT_API_URL}/subscribe`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      email: "a@example.com",
      plan_name: "seoul",
      target_price: 7000,
    });
  });

  it("returns ECPay's checkout form when /subscribe answers with HTML", async () => {
    mockFetch({
      ok: true,
      contentType: "text/html; charset=utf-8",
      text: "<form action='https://payment-stage.ecpay.com.tw/Cashier/AioCheckOut/V5'></form>",
    });
    const result = await saveSubscription({
      email: "a@example.com",
      plan_name: "tokyo",
      target_price: 9000,
    });
    expect(result.kind).toBe("checkout");
    if (result.kind === "checkout") expect(result.html).toContain("AioCheckOut");
  });

  it("treats a JSON answer as an in-place update", async () => {
    mockFetch({ ok: true, contentType: "application/json", json: { ok: true, in_place: true } });
    const result = await saveSubscription({
      email: "a@example.com",
      plan_name: "tokyo",
      target_price: 9000,
    });
    expect(result).toEqual({ kind: "updated" });
  });

  it("posts a cancellation for the email and route", async () => {
    const fetchMock = mockFetch({ ok: true, json: { ok: true } });
    await cancelSubscription({ email: "a@example.com", route: "TPE-TYO" });
    const [url, init] = fetchMock.mock.calls[0] as [string, { method: string; body: string }];
    expect(url).toBe(`${FLIGHT_API_URL}/cancel`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ email: "a@example.com", route: "TPE-TYO" });
  });

  it("treats a row with no status as pending payment", () => {
    const row: Subscription = {
      email: "a@example.com",
      route: "TPE-TYO",
      plan_name: "tokyo",
      target_price: 9000,
      currency: "TWD",
    };
    expect(statusOf(row)).toBe("pending_payment");
    expect(statusOf({ ...row, subscription_status: "active" })).toBe("active");
  });

  it("surfaces the server's error message", async () => {
    mockFetch({
      ok: false,
      status: 400,
      json: { error: "invalid email, plan_name or target_price" },
    });
    await expect(
      saveSubscription({ email: "x", plan_name: "tokyo", target_price: 1 }),
    ).rejects.toThrow("invalid email, plan_name or target_price");
  });

  it("formats TWD amounts", () => {
    expect(formatTwd(9018)).toBe("NT$9,018");
  });
});
