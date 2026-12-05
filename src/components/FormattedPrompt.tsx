import React from 'react';

/**
 * Renders JAMB/WAEC prompt markup cleanly:
 * - _word_ or *word* -> underlined emphasized text (no raw underscores/asterisks)
 * - word[letters]word (e.g. "b[ea]rd") -> underlined bold vowel/consonant cluster
 */
export const FormattedPrompt: React.FC<{
  text: string;
  underlineClassName?: string;
}> = ({
  text,
  underlineClassName = 'underline decoration-2 underline-offset-4 font-bold',
}) => {
  const tokenRegex = /(_[^_]+_|\*[^*]+\*|\[[a-zA-Z]{1,5}\])/g;
  const parts = String(text || '').split(tokenRegex);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (
          (part.startsWith('_') && part.endsWith('_') && part.length > 2) ||
          (part.startsWith('*') && part.endsWith('*') && part.length > 2)
        ) {
          return (
            <u key={idx} className={underlineClassName}>
              {part.slice(1, -1)}
            </u>
          );
        }
        if (part.startsWith('[') && part.endsWith(']') && /^\[[a-zA-Z]{1,5}\]$/.test(part)) {
          return (
            <u key={idx} className={underlineClassName}>
              {part.slice(1, -1)}
            </u>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};

export function formatPromptHtml(
  text: string,
  escapeHtmlFn: (s: string) => string
): string {
  const tokenRegex = /(_[^_]+_|\*[^*]+\*|\[[a-zA-Z]{1,5}\])/g;
  const parts = String(text || '').split(tokenRegex);
  return parts
    .map((part) => {
      if (!part) return '';
      if (
        (part.startsWith('_') && part.endsWith('_') && part.length > 2) ||
        (part.startsWith('*') && part.endsWith('*') && part.length > 2) ||
        (part.startsWith('[') && part.endsWith(']') && /^\[[a-zA-Z]{1,5}\]$/.test(part))
      ) {
        return `<u style="text-underline-offset:3px;font-weight:700">${escapeHtmlFn(part.slice(1, -1))}</u>`;
      }
      return escapeHtmlFn(part);
    })
    .join('');
}
