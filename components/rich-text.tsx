import { Fragment } from "react";

/**
 * Renders admin-editable titles: a new line becomes <br />, and *text*
 * becomes the italic accent (<em>) used across the site's headings.
 */
export function RichText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          {line.split(/(\*[^*]+\*)/g).map((part, partIndex) =>
            part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
              <em key={partIndex}>{part.slice(1, -1)}</em>
            ) : (
              <Fragment key={partIndex}>{part}</Fragment>
            ),
          )}
          {lineIndex < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </>
  );
}

/** Plain-text version of a rich title, for alt text, metadata and aria labels. */
export function plainText(text: string) {
  return text.replace(/\*/g, "").replace(/\n/g, " ");
}
