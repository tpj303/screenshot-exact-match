import { Bell, ArrowUpRight } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteHeader";
import { useAccount } from "@/components/AuthProvider";
import { useDocumentHead } from "@/lib/use-document-head";

export default function Dashboard() {
  const { user } = useAccount();
  useDocumentHead({
    title: "Your Dashboard | Flight Price Notifier",
    meta: [
      {
        name: "description",
        content: "Your Flight Price Notifier route dashboard. 航線追蹤儀表板即將上線。",
      },
      { property: "og:title", content: "Your Dashboard | Flight Price Notifier" },
      {
        property: "og:description",
        content: "Your dashboard is coming soon. 航線追蹤儀表板即將上線。",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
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
        <section className="dashboard-empty">
          <div className="dashboard-symbol">
            <Bell size={32} />
          </div>
          <span className="eyebrow text-muted-foreground">
            <ArrowUpRight size={13} /> COMING SOON
          </span>
          <h2>你的航線追蹤儀表板即將上線</h2>
          <p>你的航線追蹤儀表板即將上線 — 下一個里程碑會加上訂閱航線的功能。</p>
          <p className="mt-4">
            Your dashboard is coming soon. Route-subscription will be added in the next milestone.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
