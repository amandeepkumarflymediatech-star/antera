export interface ParsedHeadTag {
  kind: "script" | "meta" | "link" | "style" | "noscript";
  attrs: Record<string, string>;
  inner: string;
}

function parseAttributes(attrStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrStr)) !== null) {
    const key = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? "";
    attrs[key] = val;
  }
  return attrs;
}

export function parseHtmlSnippets(rawHtml: string): ParsedHeadTag[] {
  if (!rawHtml || !rawHtml.trim()) return [];
  const tags: ParsedHeadTag[] = [];
  const tagRe =
    /<(script|style|noscript)([^>]*)>([\s\S]*?)<\/\1>|<(meta|link)([^>]*?)\/?\s*>/gi;

  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(rawHtml)) !== null) {
    if (m[1]) {
      const kind = m[1].toLowerCase() as "script" | "style" | "noscript";
      tags.push({
        kind,
        attrs: parseAttributes(m[2] || ""),
        inner: m[3] || "",
      });
    } else if (m[4]) {
      const kind = m[4].toLowerCase() as "meta" | "link";
      tags.push({
        kind,
        attrs: parseAttributes(m[5] || ""),
        inner: "",
      });
    }
  }
  return tags;
}
