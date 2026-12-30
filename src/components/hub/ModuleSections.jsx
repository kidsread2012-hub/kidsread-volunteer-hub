import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getModuleState } from '@/services';
import { Button } from '@/components/ui/button';
import { useHub } from './HubProvider';
import { ComponentIcon, componentBar } from './ComponentHeading';
import { CARD, ProgressBar, StatusLabel } from './common';

/** Getting Started on its own, then Read, Play and Power Up side by side as equal choices. */
export default function ModuleSections() {
  const { components } = useHub();
  return (
    <>
      <GettingStarted />
      <ChoiceHeading />
      <ul className="grid lg:grid-cols-3 gap-4">
        {components.filter((c) => c.focus).map((c) => (
          <PartCard key={c.id} component={c} />
        ))}
      </ul>
    </>
  );
}

export function ChoiceHeading() {
  return (
    <>
      <h2 className="text-2xl font-bold mt-10">What would you like help with?</h2>
      <p className="text-muted-foreground mt-1 mb-5">Pick any, in any order.</p>
    </>
  );
}

export function GettingStarted() {
  const { components, modules, progress } = useHub();
  const c = components.find((x) => !x.focus);
  const module = modules.find((m) => m.component.id === c.id);
  const { status } = getModuleState(module, progress);
  return (
    <section className={`${CARD} mt-6 p-5 md:p-6 flex flex-wrap items-center gap-4`}>
      <ComponentIcon component={c} />
      <div className="flex-1 basis-64">
        <h2 className="text-xl font-bold">{status === 'completed' ? c.title : `New here? ${c.title}`}</h2>
        <p className="text-muted-foreground">{module.description}</p>
        {status !== 'not_started' && <StatusLabel status={status} />}
      </div>
      <Button asChild variant={status === 'completed' ? 'outline' : 'default'} className="h-11 px-5">
        <Link to={`/learning/${module.id}`} aria-label={`${ACTION[status]} ${c.title}`}>
          {ACTION[status]} <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}

export function PartCard({ component: c }) {
  const { modules, progress } = useHub();
  const list = modules.filter((m) => m.component.id === c.id);
  const done = list.filter((m) => getModuleState(m, progress).status === 'completed').length;
  return (
    <li>
      <Link to={`/learning#${c.id}`} className={`${CARD} relative overflow-hidden h-full p-5 pt-7 flex flex-col hover:border-primary`}>
        <span className={`absolute inset-x-0 top-0 h-2 ${componentBar(c.id)}`} aria-hidden="true" />
        <div className="flex items-center gap-3">
          <ComponentIcon component={c} />
          <span className="text-2xl font-bold">{c.title}</span>
        </div>
        <h3 className="mt-4 text-lg font-semibold">{c.help}</h3>
        <p className="mt-1 mb-5 text-muted-foreground">{c.description}</p>
        <div className="mt-auto">
          <ProgressBar value={done} max={list.length} label="Modules done" bar={componentBar(c.id)} />
        </div>
        <span className="mt-4 inline-flex items-center gap-2 font-medium text-primary">
          See {list.length === 1 ? 'the module' : `all ${list.length} modules`} <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}

const ACTION = { completed: 'Review', in_progress: 'Continue', not_started: 'Start' };
