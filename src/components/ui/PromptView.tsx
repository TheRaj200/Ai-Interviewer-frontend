import type { ReactNode } from 'react';

function renderInline(line: string): ReactNode[] {
  const tokens = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="rounded bg-slate-900/10 px-1.5 py-0.5 font-mono text-[0.85em] dark:bg-white/10"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function cleanPrompt(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\n+(?:#{1,4}\s*|\*\*)?Samples?(?:\s+test\s+cases)?\*{0,2}\s*$/i, '')
    .trim();
}

export function PromptView({ text, compact = false }: { text: string; compact?: boolean }) {
  const source = cleanPrompt(text);
  const segments = source.split(/(```[\s\S]*?```)/g);
  const nodes: ReactNode[] = [];

  segments.forEach((segment, segIdx) => {
    if (segment.startsWith('```') && segment.endsWith('```')) {
      const body = segment.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, '').trimEnd();
      nodes.push(
        <pre
          key={'code-' + segIdx}
          className="overflow-x-auto rounded-xl border border-white/10 bg-[#111225] p-3.5 font-mono text-xs leading-relaxed text-slate-100"
        >
          <code>{body}</code>
        </pre>,
      );
      return;
    }

    const lines = segment.split('\n');
    let listItems: string[] = [];
    let paragraph: string[] = [];

    const flushParagraph = (key: string) => {
      if (!paragraph.length) return;
      nodes.push(
        <p key={key} className={(compact ? 'text-sm ' : '') + 'break-words leading-relaxed text-ink/90'}>
          {renderInline(paragraph.join(' '))}
        </p>,
      );
      paragraph = [];
    };

    const flushList = (key: string) => {
      if (!listItems.length) return;
      nodes.push(
        <ul key={key} className={(compact ? 'text-sm ' : '') + 'list-disc space-y-1.5 pl-5 leading-relaxed text-ink/90'}>
          {listItems.map((item, idx) => (
            <li key={idx} className="break-words">{renderInline(item)}</li>
          ))}
        </ul>,
      );
      listItems = [];
    };

    lines.forEach((rawLine, lineIdx) => {
      const line = rawLine.trim();
      const key = `${segIdx}-${lineIdx}`;
      if (!line) {
        flushParagraph('p-' + key);
        flushList('l-' + key);
        return;
      }
      const headingMatch = /^#{1,4}\s+(.+)$/.exec(line) ?? /^\*\*([^*]{2,80})\*\*$/.exec(line);
      if (headingMatch?.[1]) {
        flushParagraph('p-' + key);
        flushList('l-' + key);
        nodes.push(
          <h3 key={'h-' + key} className="pt-2 text-sm font-semibold tracking-tight text-ink">
            {headingMatch[1].replace(/:$/, '')}
          </h3>,
        );
        return;
      }
      const bulletMatch = /^[-*]\s+(.+)$/.exec(line);
      if (bulletMatch?.[1]) {
        flushParagraph('p-' + key);
        listItems.push(bulletMatch[1]);
        return;
      }
      flushList('l-' + key);
      paragraph.push(line);
    });

    flushParagraph('p-end-' + segIdx);
    flushList('l-end-' + segIdx);
  });

  return <div className="space-y-3">{nodes}</div>;
}
