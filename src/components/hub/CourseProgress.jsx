import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PartyPopper } from 'lucide-react';
import { getModuleState, getResumePoint, isCourseComplete } from '@/services';
import { Button } from '@/components/ui/button';
import { componentBar } from './ComponentHeading';
import { useHub } from './HubProvider';
import { CARD, ProgressBar } from './common';
import Rich from '@/components/hub/Rich';

/** Overall progress with a button that returns to the last visited screen. */
export default function CourseProgress() {
  const { components, modules, progress } = useHub();
  const resume = getResumePoint(modules, progress);
  const started = progress.activeModuleId !== null;

  return (
    <section aria-label="Course progress" className={`${CARD} p-5 md:p-6`}>
      <h2 className="text-lg mb-4">Modules completed</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 items-end gap-x-8 gap-y-4">
        {components.map((c) => {
          const list = modules.filter((m) => m.component.id === c.id);
          const completed = list.filter((m) => getModuleState(m, progress).status === 'completed').length;
          return list.length > 0 && <ProgressBar key={c.id} value={completed} max={list.length} label={c.title} bar={componentBar(c.id)} />;
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 mt-5">
        {resume && (
          <>
            <p>
              <span className="block text-sm text-muted-foreground">{started ? 'Pick up where you left off' : 'A good place to start'}</span>
              <span className="font-semibold">
                {resume.module.label}: <Rich>{resume.screen.title}</Rich>
              </span>
            </p>
            <Button asChild className="h-11 px-5">
              <Link to={`/learning/${resume.module.id}/${resume.screen.id}`}>
                {started ? 'Resume' : 'Start learning'} <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </>
        )}
        {isCourseComplete(modules, progress) && (
          <Button asChild variant="outline" className="h-11 px-5">
            <Link to="/learning/complete">
              <PartyPopper aria-hidden="true" /> View your completion page
            </Link>
          </Button>
        )}
      </div>
    </section>
  );
}
