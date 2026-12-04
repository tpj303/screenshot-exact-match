import { Link } from "react-router-dom";
import { ArrowRight, Radio, Mail, ShieldCheck, Plane, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/SiteHeader";
import { useAccount } from "@/components/AuthProvider";
import { useDocumentHead } from "@/lib/use-document-head";
import heroArt from "@/assets/dragonfly-dusk.jpg";

const features = [
  {
    Icon: Radio,
    title: "盯緊熱門航線",
    english: "Always-on route watching",
    description: "持續監控台北出發的熱門航線（東京、首爾），自動抓最低票價。",
  },
  {
    Icon: Mail,
    title: "達標自動通知",
    english: "Target-price email alerts",
    description: "低於你設定的目標價，就寄 email 提醒你，附上立即訂購連結。",
  },
  {
    Icon: ShieldCheck,
    title: "隨時取消",
    english: "Cancel anytime",
    description: "月訂閱制，不想用隨時停，沒有綁約。",
  },
];

export default function Index() {
  const { user } = useAccount();
  useDocumentHead({
    title: "Flight Price Notifier | 機票降價通知",
    meta: [
      {
        name: "description",
        content:
          "設定航線與目標價，機票降價就通知你。Set a route and a target price — we email you when the fare drops.",
      },
      { property: "og:title", content: "Flight Price Notifier | 機票降價通知" },
      {
        property: "og:description",
        content: "Set a route and a target price — we email you when the fare drops.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  });

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <img
            className="hero-photo"
            src={heroArt}
            alt="Two softly glowing dragonflies drifting across a dusk sky that fades from deep green-black to blue and blush pink"
            width={816}
            height={1330}
            fetchPriority="high"
          />
          <div className="hero-content enter">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> LESS SPENDING. MORE GOING.
            </span>
            <h1>
              Flight Price
              <br />
              Notifier<span className="text-primary">.</span>
            </h1>
            <p className="hero-value">
              設定航線與目標價，
              <br className="sm:hidden" />
              機票降價就通知你
            </p>
            <p className="hero-english">
              Set a route and a target price — we email you when the fare drops.
            </p>
            <Button asChild className="hero-button">
              <Link to={user ? "/app" : "/signup"}>
                {user ? "Your dashboard / 儀表板" : "Get started / 開始使用"}
                <ArrowRight />
              </Link>
            </Button>
            <p className="hero-note">不用每天查票價，把等待交給我們。</p>
            <div className="destination-strip">
              <span className="destination">
                <MapPin size={14} /> 台北 TPE
              </span>
              <Plane size={15} className="text-muted-foreground" />
              <span className="destination">東京 Tokyo</span>
              <span className="destination-divider" />
              <span className="destination">首爾 Seoul</span>
            </div>
          </div>
        </section>
        <section className="features site-width">
          <p className="section-label">THE SMARTER WAY TO TAKE OFF</p>
          <h2 className="section-heading">
            好價格，值得等。<span className="text-muted-foreground">不用你盯。</span>
          </h2>
          <p className="section-subtitle">
            Less searching. More looking forward to your next trip.
          </p>
          <div className="feature-grid">
            {features.map(({ Icon, title, english, description }) => (
              <article className="feature-card" key={title}>
                <span className="feature-icon">
                  <Icon size={21} />
                </span>
                <h3>{title}</h3>
                <p className="feature-en">{english}</p>
                <p className="feature-description">{description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
