import React, { useState } from 'react';
import Rich from '@/components/hub/Rich';
import { Stepper } from '../common';

/** Keep an ending and change the first letter: at, cat, sat, mat. */
export default function WordFamily({ activity: { instruction, families } }) {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <p className="mb-5"><Rich>{instruction}</Rich></p>
      <Family key={families[index].ending} family={families[index]} />
      <Stepper index={index} count={families.length} onChange={setIndex} noun="ending" />
    </div>
  );
}

function Family({ family: { ending, starts } }) {
  const [start, setStart] = useState('');
  const [made, setMade] = useState([]);
  const choose = (letter) => {
    setStart(letter);
    if (!made.includes(letter + ending)) setMade([...made, letter + ending]);
  };
  return (
    <div className="text-center">
      <p className="font-literacy text-6xl font-bold" aria-live="polite">
        <span className="sr-only">{start + ending}</span>
        <span aria-hidden="true">
          <span className="inline-block min-w-14 text-right text-primary">{start || '_'}</span>
          {ending}
        </span>
      </p>
      <div role="group" aria-label="First letters" className="flex flex-wrap justify-center gap-2 mt-5">
        {starts.map((letter) => (
          <button
            key={letter}
            type="button"
            aria-pressed={start === letter}
            onClick={() => choose(letter)}
            className={`w-14 h-14 rounded-xl border-2 font-literacy text-2xl font-bold ${
              start === letter ? 'border-primary bg-accent' : 'border-border hover:border-primary'
            }`}
          >
            {letter}
          </button>
        ))}
      </div>
      <p className="min-h-7 mt-4">
        {made.length > 1 && (
          <>
            These words rhyme: <em>{made.join(', ')}</em>
          </>
        )}
      </p>
    </div>
  );
}
