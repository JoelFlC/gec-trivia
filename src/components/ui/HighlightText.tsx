import { normalizeText } from '../../utils/textNormalize';

interface HighlightTextProps {
  text: string;
  query: string;
}

export function HighlightText({ text, query }: HighlightTextProps) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  const normText = normalizeText(text);
  const normQuery = normalizeText(trimmed);
  if (!normQuery) return <>{text}</>;

  // Map normalized indices safely when lengths match (common in Spanish NFD)
  if (normText.length !== text.length) {
    return <>{text}</>;
  }

  const parts: { chunk: string; match: boolean }[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const found = normText.indexOf(normQuery, cursor);
    if (found < 0) {
      parts.push({ chunk: text.slice(cursor), match: false });
      break;
    }
    if (found > cursor) {
      parts.push({ chunk: text.slice(cursor, found), match: false });
    }
    parts.push({ chunk: text.slice(found, found + normQuery.length), match: true });
    cursor = found + normQuery.length;
  }

  return (
    <>
      {parts.map((part, idx) =>
        part.match ? (
          <mark
            key={idx}
            className="rounded-md bg-[#FDE68A] px-0.5 text-[#451A03]"
          >
            {part.chunk}
          </mark>
        ) : (
          <span key={idx}>{part.chunk}</span>
        ),
      )}
    </>
  );
}
