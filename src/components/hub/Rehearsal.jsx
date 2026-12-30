import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Rich from '@/components/hub/Rich';

/**
 * A stored rehearsal: read the step, decide what to do, then compare with how
 * the children might respond and one possible approach. Anything typed stays on
 * the page and is not saved. Going back shows the step as it was left.
 */
export default function Rehearsal({ rehearsal: { goal, setting, steps } }) {
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [seen, setSeen] = useState([]);
  const field = useId();
  const top = useRef(null);
  const moved = useRef(false);
  const step = steps[index];
  const finished = index === steps.length;
  const shown = seen.includes(index);

  // Steps differ in length, so the page can end up far from the new step. Left to
  // itself, the browser puts the focused line in the middle of the screen, which
  // shows the end of the section. Bring the start of the step to the top instead,
  // and leave the page alone if the start is already in the upper part of the screen.
  useLayoutEffect(() => {
    if (!moved.current) return;
    const line = top.current;
    line.focus({ preventScroll: true });
    const { top: y } = line.getBoundingClientRect();
    if (y < parseFloat(getComputedStyle(line).scrollMarginTop) || y > window.innerHeight / 3) {
      line.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [index]);

  const go = (next) => {
    moved.current = true;
    setIndex(next);
  };
  const restart = () => {
    setResponses({});
    setSeen([]);
    go(0);
  };
  const back = index > 0 && (
    <Button variant="outline" className="h-11 px-5" onClick={() => go(index - 1)}>
      <ArrowLeft aria-hidden="true" /> Back
    </Button>
  );

  return (
    <section>
      <h4 className="text-lg">Rehearse: <Rich>{goal}</Rich></h4>
      <p className="mt-2"><Rich>{setting}</Rich></p>
      <div className="mt-5 rounded-xl border border-border p-4 sm:p-5">
        <p ref={top} tabIndex={-1} className="font-semibold text-primary outline-none scroll-mt-20">
          {finished ? 'Rehearsal complete' : `Step ${index + 1} of ${steps.length}`}
        </p>
        {finished ? (
          <>
            <p className="mt-2">
              You have worked through every step. Try saying your responses aloud before your next session.
            </p>
            <div className="flex flex-wrap gap-3 mt-4">
              {back}
              <Button variant="outline" className="h-11 px-5" onClick={restart}>
                <RotateCcw aria-hidden="true" /> Rehearse again
              </Button>
            </div>
          </>
        ) : (
          <>
            <label htmlFor={field} className="block mt-2 font-medium">
              <Rich>{step.task}</Rich>
            </label>
            <textarea
              id={field}
              value={responses[index] ?? ''}
              onChange={(e) => setResponses({ ...responses, [index]: e.target.value })}
              rows={3}
              aria-describedby={`${field}-note`}
              className="mt-3 w-full rounded-xl border border-input bg-background px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p id={`${field}-note`} className="mt-1 text-sm text-muted-foreground">
              Writing is optional. You can also say it aloud. Your words stay on this page and are not saved.
            </p>
            {!shown && (
              <div className="flex flex-wrap gap-3 mt-4">
                {back}
                <Button className="h-11 px-5" onClick={() => setSeen([...seen, index])}>
                  <Eye aria-hidden="true" /> See how it might go
                </Button>
              </div>
            )}
            <div aria-live="polite">
              {shown && (
                <div className="mt-5 space-y-4">
                  <div>
                    <p className="font-semibold">How the children might respond</p>
                    <p><Rich>{step.children}</Rich></p>
                  </div>
                  <div>
                    <p className="font-semibold">Look for these in your response</p>
                    <ul className="list-disc pl-6 mt-1 space-y-1">
                      {step.lookFor.map((item) => (
                        <li key={item}><Rich>{item}</Rich></li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-secondary p-4">
                    <p className="font-semibold">One way to do it</p>
                    <p><Rich>{step.example}</Rich></p>
                  </div>
                </div>
              )}
            </div>
            {shown && (
              <div className="flex flex-wrap gap-3 mt-5">
                {back}
                <Button className="h-11 px-5" onClick={() => go(index + 1)}>
                  {index + 1 < steps.length ? 'Next step' : 'Finish'} <ArrowRight aria-hidden="true" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
