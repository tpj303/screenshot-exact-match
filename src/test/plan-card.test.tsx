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
  subscription_status: "active",
};

function typeTarget(value: string) {
  fireEvent.change(screen.getByLabelText(/目標價/), { target: { value } });
}

describe("PlanCard", () => {
  it("submits a target price for an unsubscribed plan", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<PlanCard plan={tokyo} onSave={onSave} />);
    typeTarget("9500");
    fireEvent.click(screen.getByRole("button", { name: /訂閱並付款/ }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(9500));
  });

  it("rejects an empty target without calling the API", async () => {
    const onSave = vi.fn();
    render(<PlanCard plan={tokyo} onSave={onSave} />);
    fireEvent.click(screen.getByRole("button", { name: /訂閱並付款/ }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("rejects a non-positive target without calling the API", async () => {
    const onSave = vi.fn();
    render(<PlanCard plan={tokyo} onSave={onSave} />);
    typeTarget("0");
    fireEvent.click(screen.getByRole("button", { name: /訂閱並付款/ }));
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

  it("treats a row without a status (pre-paywall) as unpaid and lets the user pay", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const legacy: Subscription = { ...subscription };
    delete legacy.subscription_status;
    render(<PlanCard plan={tokyo} subscription={legacy} onSave={onSave} />);
    expect(screen.getByText(/未完成付款/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /完成付款/ }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(10000));
  });

  it("shows a cancelled plan as active until its paid period ends", () => {
    const cancelled: Subscription = {
      ...subscription,
      subscription_status: "cancelled",
      current_period_end_date: "2027-01-07",
    };
    render(<PlanCard plan={tokyo} subscription={cancelled} onSave={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByText(/已取消 · 有效至 2027-01-07/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /取消訂閱/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /更新目標價/ })).toBeInTheDocument();
  });

  it("offers to resubscribe once a plan has expired", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const expired: Subscription = { ...subscription, subscription_status: "expired" };
    render(<PlanCard plan={tokyo} subscription={expired} onSave={onSave} />);
    expect(screen.getByText(/已結束 Ended/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /重新訂閱/ }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(10000));
  });

  it("asks for confirmation before cancelling an active plan", async () => {
    const onCancel = vi.fn().mockResolvedValue(undefined);
    render(
      <PlanCard
        plan={tokyo}
        subscription={{ ...subscription, current_period_end_date: "2027-01-07" }}
        onSave={vi.fn()}
        onCancel={onCancel}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /取消訂閱/ }));
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByText(/已付費的這一期仍會通知到 2027-01-07/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /確認取消/ }));
    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
  });

  it("shows an error when saving fails", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("boom"));
    render(<PlanCard plan={tokyo} onSave={onSave} />);
    typeTarget("9000");
    fireEvent.click(screen.getByRole("button", { name: /訂閱並付款/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("boom");
  });
});
