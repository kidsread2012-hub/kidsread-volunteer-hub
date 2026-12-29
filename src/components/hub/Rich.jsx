import React from 'react';
import { splitRich } from '@/lib/rich';

/**
 * A line of text that shows *cat* in italics and **remember** in bold.
 * The span keeps the words together when the parent is a flex container.
 */
export default function Rich({ children }) {
  if (typeof children !== 'string') return children ?? null;
  return (
    <span>
      {splitRich(children).map((part, i) => {
        if (part.startsWith('**')) return <b key={i}>{part.slice(2, -2)}</b>;
        if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
        return part;
      })}
    </span>
  );
}
