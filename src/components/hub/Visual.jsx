import React from 'react';
import { Link } from 'react-router-dom';
import SoundBoxes, { countSounds, plural } from './activities/SoundBoxes';
import Rich from '@/components/hub/Rich';

/** A worked example: words in sound boxes, numbered steps, or a picture. */
export default function Visual({ visual }) {
  return (
    <figure className="my-6 rounded-2xl bg-blue-50 dark:bg-blue-950/40 p-4 sm:p-6">
      {visual.title && <h3 className="text-xl mb-4">{visual.title}</h3>}
      {visual.type === 'words' && (
        <div className={`grid gap-6 ${visual.words.length > 1 ? 'sm:grid-cols-2' : ''}`}>
          {visual.words.map(({ word, graphemes }) => (
            <div key={word} className="text-center">
              <SoundBoxes word={word} graphemes={graphemes} />
              <p className="mt-2">
                <b className="font-literacy text-lg italic">{word}</b>: {plural(word.length, 'letter')},{' '}
                {plural(countSounds(graphemes), 'sound')}
              </p>
            </div>
          ))}
        </div>
      )}
      {visual.type === 'steps' && (
        <ol className={`grid gap-3 sm:grid-cols-2 ${visual.steps.length === 4 ? '' : 'lg:grid-cols-3'}`}>
          {visual.steps.map((step, i) => (
            <li key={step.title} className="rounded-xl bg-card border border-border p-4">
              <span className="w-8 h-8 rounded-full bg-accent text-accent-foreground font-bold flex items-center justify-center" aria-hidden="true">
                {i + 1}
              </span>
              <p className="font-semibold mt-2"><Rich>{step.title}</Rich></p>
              <p><Rich>{step.text}</Rich></p>
              {step.link && (
                <Link to={step.link.to} className="inline-flex items-center min-h-11 font-medium text-primary underline underline-offset-4">
                  {step.link.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      )}
      {visual.type === 'image' && <img src={visual.src} alt={visual.alt} className="w-full rounded-xl" />}
      {visual.caption && <figcaption className="mt-4 text-sm"><Rich>{visual.caption}</Rich></figcaption>}
    </figure>
  );
}
