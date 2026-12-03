import { AuthForm } from "@/components/AuthForm";
import { useDocumentHead } from "@/lib/use-document-head";

export default function Auth() {
  useDocumentHead({
    title: "Sign In | Flight Price Notifier",
    meta: [
      { name: "description", content: "Sign in to Flight Price Notifier. 登入機票降價通知。" },
      { property: "og:title", content: "Sign In | Flight Price Notifier" },
      { property: "og:description", content: "Your next trip starts here. 登入機票降價通知。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  });

  return <AuthForm />;
}
