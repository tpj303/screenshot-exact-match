import { afterEach, describe, expect, it, vi } from "vitest";
import { formatTwd, listSubscriptions, saveSubscription, FLIGHT_API_URL } from "@/lib/flight-api";

function mockFetch(response: { ok: boolean; status?: number; json?: unknown }) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: response.ok,
    status: response.status ?? (response.ok ? 200 : 400),
    json: async () => response.json,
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
