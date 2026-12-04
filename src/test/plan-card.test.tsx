import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlanCard } from "@/components/PlanCard";
import { PLANS, type Subscription } from "@/lib/flight-api";

const tokyo = PLANS[0];
const subscription: Subscription = {
  email: "a@example.com",
  route: "TPE-TYO",
  plan_name: "tokyo",
  target_price: 10000,
  currency: "TWD",
};

function typeTarget(value: string) {
  fireEvent.change(screen.getByLabelText(/目標價/), { target: { value } });
}

describe("PlanCard", () => {
  it("submits a target price for an unsubscribed plan", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<PlanCard plan={tokyo} onSave={onSave} />);
    typeTarget("9500");
    fireEvent.click(screen.getByRole("button", { name: /開始追蹤/ }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(9500));
  });

  it("rejects an empty target without calling the API", async () => {
    const onSave = vi.fn();
    render(<PlanCard plan={tokyo} onSave={onSave} />);
    fireEvent.click(screen.getByRole("button", { name: /開始追蹤/ }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("rejects a non-positive target without calling the API", async () => {
    const onSave = vi.fn();
    render(<PlanCard plan={tokyo} onSave={onSave} />);
    typeTarget("0");
    fireEvent.click(screen.getByRole("button", { name: /開始追蹤/ }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("shows the subscribed state with the saved target and an update button", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<PlanCard plan={tokyo} subscription={subscription} onSave={onSave} />);
    expect(screen.getByText(/已訂閱/)).toBeInTheDocument();
    expect(screen.getByText("NT$10,000")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /更新目標價/ }));
    expect(screen.getByLabelText(/目標價/)).toHaveValue(10000);
    typeTarget("8800");
    fireEvent.click(screen.getByRole("button", { name: /儲存/ }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(8800));
  });

  it("shows an error when saving fails", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("boom"));
    render(<PlanCard plan={tokyo} onSave={onSave} />);
    typeTarget("9000");
    fireEvent.click(screen.getByRole("button", { name: /開始追蹤/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("boom");
  });
});
