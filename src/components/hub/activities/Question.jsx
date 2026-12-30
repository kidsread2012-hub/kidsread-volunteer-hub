import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, CircleDot } from 'lucide-react';
import { useHub } from '../HubProvider';
import { RecordingButton } from '../useRecording';
import { Explanation, Feedback, PlaceholderNote } from '../common';
import PutInOrder from './PutInOrder';
import WordSort, { SortReasons } from './WordSort';
import { shuffle } from './shuffle';
import Rich from '@/components/hub/Rich';

/** False while a question that depends on recordings is still missing one. */
export function isAnswerable(question, audio) {
  if (question.type === 'audio-match') return Boolean(audio[question.recordingId]);
  if (question.type === 'audio-compare') return question.options.every((o) => audio[o.recordingId]);
  return true;
}

function ReviewLink({ review }) {
  const { modules } = useHub();
  const module = modules.find((m) => m.id === review?.moduleId);
  const screen = module?.screens.find((s) => s.id === review.screenId);
  if (!screen) return null;
  return (
    <p className="mt-1">
      Revisit{' '}
      <Link to={`/learning/${module.id}/${screen.id}`} className="font-medium underline underline-offset-4">
        {module.label}, <Rich>{screen.title}</Rich>
      </Link>
    </p>
  );
}

/** One question of any type. Learners can change a wrong answer freely. */
export default function Question({ question, solvedBefore = false, onSolved }) {
  const { activities, audio } = useHub();
  const { type, review } = question;
  const [resumed] = useState(solvedBefore);
  const [options] = useState(() => shuffle(question.options ?? []));
  const [picked, setPicked] = useState(() => (solvedBefore ? options.find((o) => o.correct) : null));
  const solved = Boolean(picked?.correct);

  const pick = (option) => {
    setPicked(option);
    if (option.correct) onSolved?.();
  };

  if (type === 'order') return <PutInOrder question={question} onSolved={onSolved} />;

  if (type === 'word-sort') {
    return (
      <div>
        <p className="font-semibold mb-3"><Rich>{question.question}</Rich></p>
        {resumed ? (
          <Feedback correct title="You have already sorted these">
            <SortReasons activity={activities[question.activityId]} />
          </Feedback>
        ) : (
          <WordSort activity={{ ...activities[question.activityId], instruction: null }} onSolved={onSolved} />
        )}
      </div>
    );
  }

  return (
    <div>
      {question.situation && <p className="mb-4 rounded-xl bg-muted p-4"><Rich>{question.situation}</Rich></p>}
      <fieldset>
        <legend className="font-semibold mb-3"><Rich>{question.question}</Rich></legend>
        {type === 'audio-match' && (
          <div className="mb-4">
            <RecordingButton id={question.recordingId} label="the sound" soundOnly />
          </div>
        )}
        {!isAnswerable(question, audio) && (
          <div className="mb-4">
            <PlaceholderNote>Recordings to be supplied. This question does not count until then</PlaceholderNote>
          </div>
        )}
        <div className="space-y-2.5">
          {options.map((option) => {
            const isPicked = picked === option;
            const Icon = isPicked ? (option.correct ? CheckCircle2 : CircleDot) : Circle;
            return (
              <div key={option.text}>
                {option.recordingId && (
                  <div className="mb-1.5">
                    <RecordingButton id={option.recordingId} label={option.text} />
                  </div>
                )}
                <button
                  type="button"
                  aria-pressed={isPicked}
                  disabled={(solved && !isPicked) || !isAnswerable(question, audio)}
                  onClick={() => pick(option)}
                  className={`flex items-start gap-3 w-full text-left p-4 rounded-xl border-2 ${
                    isPicked ? 'border-primary bg-secondary' : 'border-border enabled:hover:border-primary disabled:opacity-60'
                  } ${type === 'audio-match' ? 'font-literacy text-2xl' : ''}`}
                >
                  <Icon className="w-5 h-5 mt-1 shrink-0 text-primary" aria-hidden="true" />
                  <Rich>{option.text}</Rich>
                </button>
              </div>
            );
          })}
        </div>
        <div aria-live="polite" className="mt-4">
          {picked && (
            <Feedback correct={solved} title={solved ? 'That’s right' : 'Not quite yet'}>
              <Explanation>{picked.feedback ?? question.explanation}</Explanation>
              {!solved && (
                <>
                  <p className="mt-2">Choose another answer whenever you are ready.</p>
                  <ReviewLink review={review} />
                </>
              )}
            </Feedback>
          )}
        </div>
      </fieldset>
    </div>
  );
}
