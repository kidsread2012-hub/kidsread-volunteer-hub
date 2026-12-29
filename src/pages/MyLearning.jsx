import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GuideLinks from '@/components/hub/GuideLinks';
import CourseProgress from '@/components/hub/CourseProgress';
import ComponentHeading from '@/components/hub/ComponentHeading';
import ModuleTile from '@/components/hub/ModuleTile';
import { useHub } from '@/components/hub/HubProvider';
import { CARD, PAGE, PageHeader, PlaceholderNote } from '@/components/hub/common';

export default function MyLearning() {
  const { components } = useHub();
  return (
    <div className={PAGE}>
      <PageHeader title="My Learning">
        Start with the training slides and short lessons, then follow the kidsREAD curriculum: Read, Play, Power Up. Every module is open to every volunteer, in any
        order.
      </PageHeader>
      <CourseProgress />
      {components.map((component) => (
        <section key={component.id} id={component.id} className="mt-12 scroll-mt-20">
          <ComponentHeading component={component} />
          {component.placeholder && <PlaceholderNote>{component.placeholder}</PlaceholderNote>}
          {component.note && (
            <p className="mb-6 rounded-2xl bg-accent text-accent-foreground px-5 py-4">
              {component.note}{' '}
              <Link to="/pilot" className="font-medium underline underline-offset-4">
                See 2027 Pilot Clubs
              </Link>
            </p>
          )}
          {component.id === 'power-up' && <CourseOutcomes />}
          <Tracks component={component} />
          {component.id === 'play' && <PlayCollection />}
          {component.id === 'read' && (
            <div className="mt-8">
              <GuideLinks>Each storybook has a synopsis, with steps for before, during and after the story.</GuideLinks>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

function PlayCollection() {
  const { play } = useHub();
  const bank = play.activities.filter((a) => !a.oneBook);
  return (
    <div className="space-y-4">
      <div className={`${CARD} p-5 md:p-6`}>
        <h3 className="text-lg font-semibold">Tuning In Activities</h3>
        <p className="mt-1">
          Play your way into the story! Sing, act, play games and get the children talking before you start reading.
        </p>
        <p className="mt-2">
          This is a collection of {bank.length} activities that work with any storybook. Pick one to use as your Tuning In.
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {play.types.map((t) => (
            <li key={t.id}>
              <Link
                to={`/play?type=${t.id}`}
                className="inline-flex items-center min-h-11 px-4 rounded-lg border border-input font-medium hover:border-primary"
              >
                {t.title} ({bank.filter((a) => a.type === t.id).length})
              </Link>
            </li>
          ))}
        </ul>
        <Button asChild className="h-11 px-5 mt-4">
          <Link to="/play">
            See all Tuning In Activities <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <GuideLinks>Find the full session plan for each storybook, including its hands-on activities.</GuideLinks>
    </div>
  );
}

function CourseOutcomes() {
  const { course } = useHub();
  return (
    <div className={`${CARD} p-5 md:p-6 mb-8`}>
      <h3 className="text-lg font-semibold">{course.title}</h3>
      <p className="mt-1">By the end of this course, you will be able to:</p>
      <ul className="list-disc pl-5 mt-3 space-y-1.5">
        {course.outcomes.map((outcome) => (
          <li key={outcome}>{outcome}</li>
        ))}
      </ul>
    </div>
  );
}

function Tracks({ component }) {
  const { tracks, modules } = useHub();
  return tracks
    .filter((t) => t.component === component.id)
    .map((track) => {
      const list = modules.filter((m) => m.track === track.id);
      return (
        <div key={track.id} className="mt-8 first:mt-0">
          {track.title && (
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <div>
                <h3 className="text-xl font-semibold">{track.title}</h3>
                <p className="text-muted-foreground">{track.description}</p>
              </div>
              <span className="shrink-0 text-sm text-muted-foreground">
                {list.length} {list.length === 1 ? 'module' : 'modules'}
              </span>
            </div>
          )}
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {list.map((m) => (
              <ModuleTile key={m.id} module={m} />
            ))}
          </ul>
        </div>
      );
    });
}
