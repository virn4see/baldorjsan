import type { Block } from "@/lib/content-types";

/** An article's text. Shared by the article page and the editor's preview. */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) =>
    b.type === "h" ? (
      <h2 key={i}>{b.text}</h2>
    ) : b.type === "q" ? (
      <p key={i} className="ui font-medium">
        {b.text}
      </p>
    ) : (
      <p key={i}>{b.text}</p>
    ),
  );
}
