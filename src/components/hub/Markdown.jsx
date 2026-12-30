import React from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import HelpBox from './HelpBox';

const link = 'text-primary font-medium underline underline-offset-4';

/** Links inside the hub open without reloading it, so the way back is kept. Other sites open in a new tab. */
export function MarkdownLink({ href, children }) {
  if (href?.startsWith('/')) return <Link to={href} className={link}>{children}</Link>;
  if (!href?.startsWith('http')) return <a href={href} className={link}>{children}</a>;
  return (
    <a href={href} target="_blank" rel="noreferrer" className={link}>
      {children} <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

const components = {
  a: MarkdownLink,
  h2: ({ children }) => <h3 className="text-xl mt-6 mb-2">{children}</h3>,
  h3: ({ children }) => <h4 className="text-lg mt-5 mb-2">{children}</h4>,
  p: ({ children }) => <p className="mb-4">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-1.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-1.5">{children}</ol>,
  blockquote: ({ children }) => <blockquote className="rounded-xl bg-accent text-accent-foreground px-4 pt-4 pb-0.5 mb-4">{children}</blockquote>,
};

// A help box in the text starts with a line “::: Title” and ends with a line “:::”.
const HELP_BOX = /^::: (.+)\n([\s\S]*?)\n:::$/m;

/** Lesson text, written in Markdown in the content files. */
export default function Markdown({ children }) {
  // Splitting gives text, title, body, text, title, body… and ends with text.
  const parts = (children || '').split(HELP_BOX);
  return parts.map((part, i) => {
    if (i % 3 === 1) {
      return (
        <HelpBox key={i} title={part}>
          <ReactMarkdown components={components}>{parts[i + 1]}</ReactMarkdown>
        </HelpBox>
      );
    }
    return i % 3 === 0 && part.trim() && <ReactMarkdown key={i} components={components}>{part}</ReactMarkdown>;
  });
}
