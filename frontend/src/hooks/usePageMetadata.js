import { useEffect } from "react";
export function usePageMetadata(
  title,
  description = "Exam Guru — free competitive examination preparation for Sri Lanka. Prepare smarter. Achieve more.",
) {
  useEffect(() => {
    document.title = `${title} | Exam Guru`;
    const url = new URL(window.location.pathname, window.location.origin).href;
    for (const [name, content] of [
      ["description", description],
      ["og:title", document.title],
      ["og:description", description],
      ["og:url", url],
      ["og:type", "website"],
    ]) {
      const attribute = name.startsWith("og:") ? "property" : "name";
      let meta = document.head.querySelector(`meta[${attribute}="${name}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attribute, name);
        document.head.appendChild(meta);
      }
      meta.content = content;
    }
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [title, description]);
}
