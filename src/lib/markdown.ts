import GithubSlugger from "github-slugger";
import type { TocHeading } from "@/components/blog/TableOfContents";

/** Extract h2/h3 headings with the same ids rehype-slug will generate. */
export function extractHeadings(markdown: string): TocHeading[] {
  const slugger = new GithubSlugger();
  const out: TocHeading[] = [];
  let inFence = false;
  for (const raw of markdown.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("```")) inFence = !inFence;
    if (inFence) continue;
    const m = /^(##|###)\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/[*_`]/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
    out.push({ id: slugger.slug(text), text, level: m[1].length as 2 | 3 });
  }
  return out;
}
