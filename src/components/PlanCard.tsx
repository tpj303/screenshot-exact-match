import { useState, type FormEvent } from "react";
import { Check, Clock, CreditCard, Pencil, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatTwd,
  MONTHLY_PRICE_TWD,
  statusOf,
  type Plan,
  type Subscription,
  type SubscriptionStatus,
} from "@/lib/flight-api";

interface PlanCardProps {
  plan: Plan;
  subscription?: Subscription | undefined;
  /** Saves the target price. For unpaid plans this hands the browser to the ECPay cashier. */
  onSave: (targetPrice: number) => Promise<void>;
  /** Stops future renewals; service continues until the paid period ends. */
  onCancel?: () => Promise<void>;
}

function Badge({ status, until }: { status: SubscriptionStatus; until: string | undefined }) {
  switch (status) {
    case "active":
      return (
        <span className="plan-badge">
          <Check size={13} /> 已訂閱 Subscribed
        </span>
      );
    case "cancelled":
      return (
        <span className="plan-badge" data-tone="warn">
          已取消 · 有效至 {until ?? "-"}
        </span>
      );
    case "expired":
      return (
        <span className="plan-badge" data-tone="muted">
          已結束 Ended
        </span>
      );
    default:
      return (
        <span className="plan-badge" data-tone="warn">
          <Clock size={13} /> 未完成付款 Payment pending
        </span>
      );
  }
}

export function PlanCard({ plan, subscription, onSave, onCancel }: PlanCardProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const status = subscription ? statusOf(subscription) : undefined;
  const hasRow = Boolean(subscription);
  const needsPayment = status === "pending_payment" || status === "expired";
  const showForm = !hasRow || editing;
  const inputId = `target-${plan.name}`;
  const until = subscription?.current_period_end_date;

  function startEditing() {
    setValue(subscription ? String(subscription.target_price) : "");
    setError("");
    setEditing(true);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = Number(value);
    if (!Number.isFinite(target) || target <= 0) {
      setError("請輸入大於 0 的目標價 / Enter a target price above 0.");
      return;
    }
    await run(async () => {
      await onSave(target);
      setEditing(false);
      setValue("");
    });
  }

  async function pay() {
    if (!subscription) return;
    await run(() => onSave(subscription.target_price));
  }

  async function confirmCancel() {
    if (!onCancel) return;
    await run(async () => {
      await onCancel();
      setConfirmingCancel(false);
    });
  }

  const submitLabel = busy
    ? "Saving…"
    : !hasRow
      ? "訂閱並付款 Subscribe"
      : needsPayment
        ? "儲存並前往付款 Save & Pay"
        : "儲存 Save";

  return (
    <article className="plan-card" data-subscribed={status === "active" || status === "cancelled"}>
      <div className="plan-card-head">
        <span className="feature-icon">
          <Plane size={20} />
        </span>
        {status && <Badge status={status} until={until} />}
      </div>
      <h3>{plan.label}</h3>
      <p className="feature-en">{plan.english}</p>

      {!showForm && subscription && (
        <>
          <p className="plan-target">
            <span>目標價 Target</span>
            <strong>{formatTwd(subscription.target_price)}</strong>
          </p>

          {status === "cancelled" && (
            <p className="plan-hint plan-note">已取消續訂，降價通知會持續到 {until ?? "-"}。</p>
          )}
          {status === "pending_payment" && (
            <p className="plan-hint plan-note">
              付款完成後才會開始寄降價通知（每月 {formatTwd(MONTHLY_PRICE_TWD)}）。
            </p>
          )}
          {status === "expired" && (
            <p className="plan-hint plan-note">訂閱已結束，重新訂閱即可繼續收到通知。</p>
          )}

          {confirmingCancel ? (
            <div className="plan-confirm">
              <p className="plan-hint">
                確定要取消？之後不再自動扣款，已付費的這一期仍會通知到 {until ?? "期末"}。
              </p>
              <div className="plan-actions">
                <Button
                  type="button"
                  className="hero-button"
                  disabled={busy}
                  onClick={confirmCancel}
                >
                  {busy ? "Cancelling…" : "確認取消 Confirm"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => {
                    setConfirmingCancel(false);
                    setError("");
                  }}
                >
                  返回 Back
                </Button>
              </div>
            </div>
          ) : (
            <div className="plan-actions">
              {needsPayment && (
                <Button type="button" className="hero-button" disabled={busy} onClick={pay}>
                  <CreditCard />{" "}
                  {busy
                    ? "Redirecting…"
                    : status === "expired"
                      ? "重新訂閱 Resubscribe"
                      : "完成付款 Pay"}
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                className="header-action"
                onClick={startEditing}
              >
                <Pencil /> 更新目標價 Update
              </Button>
              {status === "active" && onCancel && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setError("");
                    setConfirmingCancel(true);
                  }}
                >
                  取消訂閱 Cancel plan
                </Button>
              )}
            </div>
          )}
          {error && (
            <p role="alert" className="auth-error">
              {error}
            </p>
          )}
        </>
      )}

      {showForm && (
        <form className="auth-form" onSubmit={submit} noValidate>
          <div>
            <label htmlFor={inputId}>目標價 (NT$) / Target price</label>
            <input
              className="auth-input"
              id={inputId}
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder={`例如 ${plan.hint.toLocaleString("en-US")}`}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              disabled={busy}
            />
            <p className="plan-hint">
              近期參考價約 {formatTwd(plan.hint)}，價格達到你的目標就會寄信通知。
            </p>
            {!hasRow && (
              <p className="plan-hint">
                每月 {formatTwd(MONTHLY_PRICE_TWD)} · 信用卡定期定額 · 隨時可取消
              </p>
            )}
          </div>
          {error && (
            <p role="alert" className="auth-error">
              {error}
            </p>
          )}
          <div className="plan-actions">
            <Button type="submit" className="hero-button" disabled={busy}>
              {submitLabel}
            </Button>
            {editing && (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  setEditing(false);
                  setError("");
                }}
              >
                取消 Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </article>
  );
}
