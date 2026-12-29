/**
 * A case study's long text (the admin's "Full project content", markdown)
 * as blocks for the project page: paragraphs split on blank lines, with a
 * single line break kept; "## " lines as subheadings and "- " or "* " lines
 * as lists, the markdown the field is most likely to hold. Emphasis and
 * code marks are dropped, links keep their words.
 */
export type StoryBlock =
  | { kind: "heading"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "paragraph"; lines: string[] };

const HEADING = /^#{1,6}(\s+|$)/;
const ITEM = /^[-*]\s+/;

/** Inline markdown as plain words: [words](url) → words, no ** __ ` marks. */
function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|`)/g, "")
    .trim();
}

export function storyBlocks(text: string): StoryBlock[] {
  const blocks: StoryBlock[] = [];
  for (const chunk of text.split(/\n\s*\n/)) {
    let lines: string[] = [];
    let items: string[] = [];
    const flush = () => {
      if (lines.length > 0) blocks.push({ kind: "paragraph", lines });
      if (items.length > 0) blocks.push({ kind: "list", items });
      lines = [];
      items = [];
    };
    for (const raw of chunk.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      if (HEADING.test(line)) {
        flush();
        const heading = plain(line.replace(HEADING, ""));
        if (heading) blocks.push({ kind: "heading", text: heading });
      } else if (ITEM.test(line)) {
        if (lines.length > 0) flush();
        const item = plain(line.replace(ITEM, ""));
        if (item) items.push(item);
      } else {
        if (items.length > 0) flush();
        const words = plain(line);
        if (words) lines.push(words);
      }
    }
    flush();
  }
  return blocks;
}
