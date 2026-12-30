import React from 'react';
import { Link } from 'react-router-dom';
import { getModuleState } from '@/services';
import CourseProgress from '@/components/hub/CourseProgress';
import { useHub } from '@/components/hub/HubProvider';
import ComponentHeading from '@/components/hub/ComponentHeading';
import { CARD, PAGE, PageHeader, PlaceholderNote, StatusLabel, TimeLabel } from '@/components/hub/common';

const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function MyProgress() {
  const { components, modules, progress } = useHub();
  return (
    <div className={PAGE}>
      <PageHeader title="My Progress">
        Your progress is saved only in this browser, on this device. No personal details are collected.
      </PageHeader>
      <CourseProgress />
      {components.map((component) => (
        <ComponentModules key={component.id} component={component} modules={modules} progress={progress} />
      ))}
    </div>
  );
}

function ComponentModules({ component, modules, progress }) {
  const list = modules.filter((m) => m.component.id === component.id);
  if (!list.length && !component.placeholder) return null;
  return (
    <section className="mt-10">
      <ComponentHeading component={component} />
      {!list.length && <PlaceholderNote>{component.placeholder}</PlaceholderNote>}
      <ul className={list.length ? `${CARD} divide-y divide-border` : undefined}>
        {list.map((m) => {
          const s = getModuleState(m, progress);
          return (
            <li key={m.id} className="p-5 grid sm:grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-2">
              <div>
                <Link to={`/learning/${m.id}`} className="font-semibold text-primary underline-offset-4 hover:underline">
                  {m.heading}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {s.done} of {s.total} screens · {s.checksDone} of {s.checksTotal} knowledge checks
                </p>
              </div>
              <div className="flex flex-wrap gap-x-4 sm:flex-col sm:items-end">
                <TimeLabel>{m.minutes} minutes</TimeLabel>
                <StatusLabel status={s.status} minutesLeft={s.minutesLeft} />
                {s.completedDate && <p className="text-sm text-muted-foreground">{formatDate(s.completedDate)}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
