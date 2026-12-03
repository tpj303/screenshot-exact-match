import { useEffect } from "react";

type MetaTag = { name?: string; property?: string; content: string };

/**
 * Sets document.title and upserts <meta> tags for the lifetime of the calling
 * page component, restoring the previous title and removing any tag it added
 * on unmount. Replaces TanStack Start's per-route `head()` now that routing
 * is client-side only (no SSR head rendering).
 */
export function useDocumentHead(options: { title: string; meta?: MetaTag[] }) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = options.title;

    const created: HTMLMetaElement[] = [];
    for (const tag of options.meta ?? []) {
      const selector = tag.name ? `meta[name="${tag.name}"]` : `meta[property="${tag.property}"]`;
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement("meta");
        if (tag.name) el.setAttribute("name", tag.name);
        if (tag.property) el.setAttribute("property", tag.property);
        document.head.appendChild(el);
        created.push(el);
      }
      el.setAttribute("content", tag.content);
    }

    return () => {
      document.title = previousTitle;
      for (const el of created) el.remove();
    };
  }, [options.title, options.meta]);
}
