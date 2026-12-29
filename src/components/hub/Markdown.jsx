import React from 'react';
import ReactMarkdown from 'react-markdown';

const components = {
  h2: ({ children }) => <h3 className="text-xl mt-6 mb-2">{children}</h3>,
  h3: ({ children }) => <h4 className="text-lg mt-5 mb-2">{children}</h4>,
  p: ({ children }) => <p className="mb-4">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-1.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-1.5">{children}</ol>,
  blockquote: ({ children }) => <blockquote className="rounded-xl bg-accent text-accent-foreground px-4 pt-4 pb-0.5 mb-4">{children}</blockquote>,
};

/** Lesson text, written in Markdown in the content files. */
export default function Markdown({ children }) {
  return <ReactMarkdown components={components}>{children || ''}</ReactMarkdown>;
}
