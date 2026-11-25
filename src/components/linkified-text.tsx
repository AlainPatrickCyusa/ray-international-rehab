import { Fragment } from "react";

const URL_RE = /((?:https?:\/\/|www\.)[^\s<>"']+)/gi;
const TRAILING = /[.,;:!?)\]}]+$/;

export function toHref(raw: string) {
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

/** Finds every web address in a piece of text (trailing punctuation removed, duplicates dropped). */
export function extractLinks(text: string | null | undefined): string[] {
  if (!text) return [];
  const found = (text.match(URL_RE) ?? []).map((u) => u.replace(TRAILING, ""));
  return Array.from(new Set(found));
}

/** Shows text with every web address turned into a clickable link that opens in a new tab. */
export function LinkifiedText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(URL_RE);
  return (
    <p className={className}>
      {parts.map((part, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
        const clean = part.replace(TRAILING, "");
        const tail = part.slice(clean.length);
        return (
          <Fragment key={i}>
            <a href={toHref(clean)} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-primary underline underline-offset-2">{clean}</a>
            {tail}
          </Fragment>
        );
      })}
    </p>
  );
}
