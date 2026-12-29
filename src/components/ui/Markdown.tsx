'use client';

import { isValidElement, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import { codeLanguage, slugify } from '@/lib/utils';

function CodeBlock({ children, ...props }: ComponentPropsWithoutRef<'pre'>) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const language = codeLanguage(
    isValidElement<{ className?: string }>(children) ? children.props.className : undefined,
  );

  async function copy() {
    const text = ref.current?.innerText ?? '';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable — no-op */
    }
  }

  return (
    <div className="code-block group relative">
      <div className="code-block-bar">
        <span>{language ?? 'text'}</span>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy code to clipboard"
        className="copy-button"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre ref={ref} {...props}>
        {children}
      </pre>
    </div>
  );
}

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : '';
}

// Ids must match `headings()` in lib/utils, which builds the contents rail.
function Heading2({ children }: { children?: ReactNode }) {
  return <h2 id={slugify(textOf(children))}>{children}</h2>;
}

export function Markdown({ body }: { body: string }) {
  return (
    <ReactMarkdown rehypePlugins={[rehypeHighlight]} components={{ pre: CodeBlock, h2: Heading2 }}>
      {body}
    </ReactMarkdown>
  );
}
