import ReactMarkdown from "react-markdown";
import { safeUrl } from "../../lib/public";

export const proseClass =
  "leading-7 text-slate-700 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-brand-600 [&_a]:underline [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold [&_img]:my-4 [&_img]:max-w-full [&_img]:rounded-xl"; // CHANGED

// Markdown without raw HTML; only safe links
export function Prose({ text }: { text: string }) {
  return (
    <div className={proseClass}>
      <ReactMarkdown urlTransform={safeUrl}>{text}</ReactMarkdown>
    </div>
  );
}
