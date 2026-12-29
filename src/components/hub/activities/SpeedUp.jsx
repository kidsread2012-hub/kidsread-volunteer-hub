import React, { useState } from 'react';
import { FastForward, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Rich from '@/components/hub/Rich';
import { Stepper } from '../common';

/** A word to say aloud in steps, a little faster each time. Nothing is played: the volunteer does the saying. */
export default function SpeedUp({ activity: { instruction, items, noun } }) {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <p className="mb-4"><Rich>{instruction}</Rich></p>
      <Lines key={index} item={items[index]} />
      <Stepper index={index} count={items.length} onChange={setIndex} noun={noun} />
    </div>
  );
}

function Lines({ item: { label, lines, tip } }) {
  const [shown, setShown] = useState(1);
  const done = shown === lines.length;
  return (
    <div className="text-center">
      {label && <h4 className="text-lg mb-3"><Rich>{label}</Rich></h4>}
      <ol className="min-h-44 flex flex-col justify-center gap-2" aria-live="polite">
        {lines.slice(0, shown).map((line, i) => (
          <li
            key={line}
            className={`font-literacy break-words ${
              i === lines.length - 1 ? 'text-5xl font-bold text-primary' : i === shown - 1 ? 'text-4xl font-bold' : 'text-3xl text-muted-foreground'
            }`}
          >
            {line}
          </li>
        ))}
      </ol>
      <p className="mt-3"><Rich>{tip}</Rich></p>
      <Button className="h-11 px-5 mt-4" onClick={() => setShown(done ? 1 : shown + 1)}>
        {done ? <RotateCcw aria-hidden="true" /> : <FastForward aria-hidden="true" />}
        {done ? 'Say it again from the start' : 'Show the next line'}
      </Button>
    </div>
  );
}
