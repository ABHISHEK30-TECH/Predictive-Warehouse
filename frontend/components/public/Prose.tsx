import ReactMarkdown from "react-markdown";
import { safeUrl } from "../../lib/public";

export const proseClass =
  "leading-7 text-slate-700 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-brand-600 [&_a]:underline";

// Markdown without raw HTML; only safe links
export function Prose({ text }: { text: string }) {
  return (
    <div className={proseClass}>
      <ReactMarkdown urlTransform={safeUrl}>{text}</ReactMarkdown>
    </div>
  );
}
