import { AuthForm } from "@/components/AuthForm";
import { useDocumentHead } from "@/lib/use-document-head";

export default function Signup() {
  useDocumentHead({
    title: "Sign Up | Flight Price Notifier",
    meta: [
      {
        name: "description",
        content: "Create your Flight Price Notifier account. 建立機票降價通知帳號。",
      },
      { property: "og:title", content: "Sign Up | Flight Price Notifier" },
      { property: "og:description", content: "A better fare is worth waiting for. 建立你的帳號。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  });

  return <AuthForm signup />;
}
