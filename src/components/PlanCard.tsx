import { useState, type FormEvent } from "react";
import { Check, Pencil, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTwd, type Plan, type Subscription } from "@/lib/flight-api";

interface PlanCardProps {
  plan: Plan;
  subscription?: Subscription | undefined;
  onSave: (targetPrice: number) => Promise<void>;
}

export function PlanCard({ plan, subscription, onSave }: PlanCardProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const subscribed = Boolean(subscription);
  const showForm = !subscribed || editing;
  const inputId = `target-${plan.name}`;

  function startEditing() {
    setValue(subscription ? String(subscription.target_price) : "");
    setError("");
    setEditing(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = Number(value);
    if (!Number.isFinite(target) || target <= 0) {
      setError("請輸入大於 0 的目標價 / Enter a target price above 0.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onSave(target);
      setEditing(false);
      setValue("");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="plan-card" data-subscribed={subscribed}>
      <div className="plan-card-head">
        <span className="feature-icon">
          <Plane size={20} />
        </span>
        {subscribed && (
          <span className="plan-badge">
            <Check size={13} /> 已訂閱 Subscribed
          </span>
        )}
      </div>
      <h3>{plan.label}</h3>
      <p className="feature-en">{plan.english}</p>

      {!showForm && subscription && (
        <>
          <p className="plan-target">
            <span>目標價 Target</span>
            <strong>{formatTwd(subscription.target_price)}</strong>
          </p>
          <Button type="button" variant="outline" className="header-action" onClick={startEditing}>
            <Pencil /> 更新目標價 Update
          </Button>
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
          </div>
          {error && (
            <p role="alert" className="auth-error">
              {error}
            </p>
          )}
          <div className="plan-actions">
            <Button type="submit" className="hero-button" disabled={busy}>
              {busy ? "Saving…" : subscribed ? "儲存 Save" : "開始追蹤 Track"}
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
