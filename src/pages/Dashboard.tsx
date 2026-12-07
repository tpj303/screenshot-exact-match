import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { SiteHeader, SiteFooter } from "@/components/SiteHeader";
import { PlanCard } from "@/components/PlanCard";
import { useAccount } from "@/components/AuthProvider";
import { useDocumentHead } from "@/lib/use-document-head";
import {
  cancelSubscription,
  listSubscriptions,
  PLANS,
  saveSubscription,
  startCheckout,
  statusOf,
  type Plan,
} from "@/lib/flight-api";

export default function Dashboard() {
  const { user } = useAccount();
  const queryClient = useQueryClient();
  useDocumentHead({
    title: "Your Dashboard | Flight Price Notifier",
    meta: [
      {
        name: "description",
        content: "Pick a route and a target price. 選擇航線與目標價，降價時寄信通知你。",
      },
      { property: "og:title", content: "Your Dashboard | Flight Price Notifier" },
      {
        property: "og:description",
        content: "Track Taipei–Tokyo and Taipei–Seoul fares. 追蹤台北飛東京、首爾的票價。",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  });

  const email = user?.email ?? "";
  const subscriptionsKey = ["subscriptions", email] as const;

  // ECPay sends the browser back with ?purchase=success|failed. Activation arrives via a
  // server-to-server callback, so right after a successful payment keep refreshing until
  // the pending row flips to active.
  const [searchParams] = useSearchParams();
  const purchase = searchParams.get("purchase");

  const subscriptions = useQuery({
    queryKey: subscriptionsKey,
    queryFn: () => listSubscriptions(email),
    enabled: Boolean(email),
    refetchInterval: (query) =>
      purchase === "success" &&
      query.state.data?.some((item) => statusOf(item) === "pending_payment")
        ? 2000
        : false,
  });

  const save = useMutation({
    mutationFn: ({ plan, targetPrice }: { plan: Plan; targetPrice: number }) =>
      saveSubscription({ email, plan_name: plan.name, target_price: targetPrice }),
    onSuccess: (result) => {
      if (result.kind === "checkout") {
        // Unpaid plan: hand the browser to ECPay's cashier (the page navigates away).
        startCheckout(result.html);
        return;
      }
      return queryClient.invalidateQueries({ queryKey: subscriptionsKey });
    },
  });

  const cancel = useMutation({
    mutationFn: (plan: Plan) => cancelSubscription({ email, route: plan.route }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: subscriptionsKey }),
  });

  // ProtectedRoute only renders this route once `user` is set, but guard
  // defensively in case of a race on sign-out.
  if (!user) return null;

  return (
    <>
      <SiteHeader dashboard />
      <main className="dashboard site-width enter">
        <p className="section-label">YOUR TRAVEL SPACE</p>
        <h1>Hi {user.email}</h1>
        <p className="section-subtitle">
          選擇航線並設定目標價，達標時我們會寄 Email 通知你。
          <br />
          Pick a route and set a target price — we&apos;ll email you when a fare drops to your
          budget.
        </p>

        {purchase === "success" && (
          <p role="status" className="purchase-notice" data-tone="success">
            付款完成，謝謝你！訂閱啟用後就會開始寄降價通知。 Payment received — your plan activates
            in a moment.
          </p>
        )}
        {purchase === "failed" && (
          <p role="alert" className="purchase-notice" data-tone="failed">
            付款未完成，沒有扣款。你可以在下方點「完成付款」重試。 Payment did not go through — you
            were not charged.
          </p>
        )}

        <section aria-labelledby="plans-heading" className="plans">
          <h2 id="plans-heading" className="plans-heading">
            選擇航線，設定目標價 <span>Pick a route and a target price</span>
          </h2>
          {subscriptions.isError && (
            <p role="alert" className="auth-error">
              無法載入你的訂閱，請稍後重試。 {subscriptions.error.message}
            </p>
          )}
          <div className="plan-grid">
            {PLANS.map((plan) => (
              <PlanCard
                key={plan.name}
                plan={plan}
                subscription={subscriptions.data?.find((item) => item.route === plan.route)}
                onSave={async (targetPrice) => {
                  await save.mutateAsync({ plan, targetPrice });
                }}
                onCancel={() => cancel.mutateAsync(plan)}
              />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
