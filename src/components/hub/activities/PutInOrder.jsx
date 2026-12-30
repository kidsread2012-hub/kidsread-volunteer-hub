import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Rich from '@/components/hub/Rich';
import { Explanation, Feedback } from '../common';
import { shuffle } from './shuffle';

const mixed = (items) => {
  let list = shuffle(items);
  while (list.every((item, i) => item === items[i])) list = shuffle(items);
  return list;
};

/** Choose the steps one by one, in the right order. A wrong choice can be taken out again. */
export default function PutInOrder({ question: { situation, question, items, explanation }, onSolved }) {
  const [choices] = useState(() => mixed(items));
  const [placed, setPlaced] = useState([]);
  const full = placed.length === items.length;
  const correct = full && placed.every((item, i) => item === items[i]);

  const place = (item) => {
    const next = placed.includes(item) ? placed.filter((p) => p !== item) : [...placed, item];
    setPlaced(next);
    if (next.length === items.length && next.every((p, i) => p === items[i])) onSolved?.();
  };

  return (
    <fieldset>
      {situation && <p className="mb-4 rounded-xl bg-muted p-4"><Rich>{situation}</Rich></p>}
      <legend className="sr-only"><Rich>{question}</Rich></legend>
      <p className="font-semibold" aria-hidden="true"><Rich>{question}</Rich></p>
      <p className="text-sm text-muted-foreground mb-3">Select the steps from first to last. Select a step again to take it out.</p>
      <div className="space-y-2.5">
        {choices.map((item) => {
          const at = placed.indexOf(item) + 1;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={at > 0}
              disabled={correct}
              onClick={() => place(item)}
              className={`flex items-center gap-3 w-full text-left p-4 rounded-xl border-2 ${
                at ? 'border-primary bg-secondary' : 'border-border hover:border-primary'
              }`}
            >
              <span className="w-8 h-8 shrink-0 rounded-full border-2 border-primary font-bold flex items-center justify-center">
                {at > 0 && (
                  <>
                    <span className="sr-only">Step </span>
                    {at}
                  </>
                )}
              </span>
              <Rich>{item}</Rich>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-4">
        {full && (
          <Feedback correct={correct} title={correct ? 'That’s right' : 'Not quite yet'}>
            <Explanation>
              {correct ? explanation : 'Say the steps aloud in your order. What needs to come first? Then try again.'}
            </Explanation>
          </Feedback>
        )}
      </div>
      {full && !correct && (
        <Button variant="outline" className="h-11 px-5 mt-4" onClick={() => setPlaced([])}>
          <RotateCcw aria-hidden="true" /> Start again
        </Button>
      )}
    </fieldset>
  );
}
