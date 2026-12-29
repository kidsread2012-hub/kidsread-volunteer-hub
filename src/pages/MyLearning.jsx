import React from 'react';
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
        Get started with the training slides and welcome lessons, then follow the kidsREAD curriculum: Read, Play, Power Up. Every module is open to every volunteer, in any
        order.
      </PageHeader>
      <CourseProgress />
      {components.map((component) => (
        <section key={component.id} id={component.id} className="mt-12 scroll-mt-20">
          <ComponentHeading component={component} />
          {component.placeholder && <PlaceholderNote>{component.placeholder}</PlaceholderNote>}
          {component.id === 'power-up' && <CourseOutcomes />}
          <Tracks component={component} />
        </section>
      ))}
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
