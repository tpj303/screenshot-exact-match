import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SiteHeader, SiteFooter } from "@/components/SiteHeader";
import { PlanCard } from "@/components/PlanCard";
import { useAccount } from "@/components/AuthProvider";
import { useDocumentHead } from "@/lib/use-document-head";
import { listSubscriptions, PLANS, saveSubscription, type Plan } from "@/lib/flight-api";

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

  const subscriptions = useQuery({
    queryKey: subscriptionsKey,
    queryFn: () => listSubscriptions(email),
    enabled: Boolean(email),
  });

  const save = useMutation({
    mutationFn: ({ plan, targetPrice }: { plan: Plan; targetPrice: number }) =>
      saveSubscription({ email, plan_name: plan.name, target_price: targetPrice }),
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
        <p className="section-subtitle">機票降價通知 · Your dashboard</p>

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
                onSave={(targetPrice) => save.mutateAsync({ plan, targetPrice })}
              />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
