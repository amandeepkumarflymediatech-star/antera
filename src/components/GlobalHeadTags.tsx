import React from "react";
import { parseHtmlSnippets } from "@/lib/scriptParser";

export function GlobalHeadTags({ html }: { html: string }) {
  const tags = parseHtmlSnippets(html);
  if (tags.length === 0) return null;

  return (
    <>
      {tags.map((tag, idx) => {
        if (tag.kind === "meta") {
          const props: Record<string, string> = {};
          if (tag.attrs.name) props.name = tag.attrs.name;
          if (tag.attrs.property) props.property = tag.attrs.property;
          if (tag.attrs["http-equiv"]) props.httpEquiv = tag.attrs["http-equiv"];
          if (tag.attrs.content !== undefined) props.content = tag.attrs.content;
          if (tag.attrs.charset) props.charSet = tag.attrs.charset;
          return <meta key={`gh-meta-${idx}`} {...props} />;
        }
        if (tag.kind === "link") {
          const props: Record<string, string> = {};
          if (tag.attrs.rel) props.rel = tag.attrs.rel;
          if (tag.attrs.href) props.href = tag.attrs.href;
          if (tag.attrs.type) props.type = tag.attrs.type;
          if (tag.attrs.as) props.as = tag.attrs.as;
          if (tag.attrs.crossorigin !== undefined) props.crossOrigin = tag.attrs.crossorigin || "anonymous";
          return <link key={`gh-link-${idx}`} {...props} />;
        }
        if (tag.kind === "style") {
          return (
            <style
              key={`gh-style-${idx}`}
              dangerouslySetInnerHTML={{ __html: tag.inner }}
            />
          );
        }
        if (tag.kind === "script") {
          if (tag.attrs.src) {
            return (
              <script
                key={`gh-script-${idx}`}
                src={tag.attrs.src}
                async={"async" in tag.attrs}
                defer={"defer" in tag.attrs}
                type={tag.attrs.type || undefined}
              />
            );
          }
          return (
            <script
              key={`gh-script-${idx}`}
              type={tag.attrs.type || undefined}
              dangerouslySetInnerHTML={{ __html: tag.inner }}
            />
          );
        }
        return null;
      })}
    </>
  );
}
