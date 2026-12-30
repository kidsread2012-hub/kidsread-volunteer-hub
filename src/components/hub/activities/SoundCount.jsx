import React, { useState } from 'react';
import { RecordingButton } from '../useRecording';
import { Feedback, Stepper } from '../common';
import Rich from '@/components/hub/Rich';
import SoundBoxes, { countSounds, explainSounds, plural } from './SoundBoxes';

export default function SoundCount({ activity }) {
  const [index, setIndex] = useState(0);
  const item = activity.words[index];
  return (
    <div>
      <CountWord key={item.word} item={item} />
      <Stepper index={index} count={activity.words.length} onChange={setIndex} />
    </div>
  );
}

function CountWord({ item: { word, graphemes, recordingId } }) {
  const [answer, setAnswer] = useState(null);
  const total = countSounds(graphemes);
  const correct = answer === total;
  const hint =
    answer < total
      ? 'There are more sounds than that. Say the word slowly and put up one finger for each sound you hear.'
      : answer === word.length
        ? `*${word}* has ${plural(word.length, 'letter')}, but count what you hear. Do any of the letters work together to make one sound?`
        : 'That is too many. Say the word slowly and count each sound you hear, not each letter you see.';

  return (
    <div className="text-center">
      <p className="font-literacy text-5xl font-bold">{word}</p>
      <div className="mt-3">
        <RecordingButton id={recordingId} label={`*${word}*`} />
      </div>
      <fieldset className="mt-5">
        <legend className="mx-auto font-medium mb-3">How many individual sounds are in this word?</legend>
        <div className="flex flex-wrap justify-center gap-2">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={answer === n}
              onClick={() => setAnswer(n)}
              className={`w-12 h-12 rounded-xl border-2 text-lg font-semibold ${
                answer === n ? 'border-primary bg-accent' : 'border-border hover:border-primary'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" className="mt-5 text-left">
        {answer !== null && !correct && (
          <Feedback title="Not quite yet">
            <p><Rich>{hint}</Rich></p>
          </Feedback>
        )}
        {correct && (
          <Feedback correct title={`Yes, ${plural(total, 'sound')}`}>
            <p>
              <em>{word}</em> has {plural(word.length, 'letter')} and {plural(total, 'sound')}. <Rich>{explainSounds(graphemes)}</Rich>
            </p>
            <p className="mt-2">Each dot below is one sound.</p>
          </Feedback>
        )}
      </div>
      {correct && (
        <div className="mt-5">
          <SoundBoxes word={word} graphemes={graphemes} />
        </div>
      )}
    </div>
  );
}
