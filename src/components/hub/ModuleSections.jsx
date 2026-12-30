import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessagesSquare, Volume2, Zap } from 'lucide-react';
import { getModuleState } from '@/services';
import { Button } from '@/components/ui/button';
import { useHub } from './HubProvider';
import { ComponentIcon, componentBar, componentStyle } from './ComponentHeading';
import { CARD, ProgressBar, StatusLabel, TimeLabel, totalTime } from './common';

/** Read and Play as smaller cards, then Power Up as the largest part, with its modules on show. */
export default function ModuleSections() {
  const { components } = useHub();
  return (
    <>
      <GettingStarted />
      <ChoiceHeading />
      <ul className="grid lg:grid-cols-2 gap-4">
        {components.filter((c) => c.focus).map((c) => (c.id === 'power-up' ? <PowerUpCard key={c.id} component={c} /> : <PartCard key={c.id} component={c} />))}
      </ul>
    </>
  );
}

function PowerUpCard({ component: c }) {
  const { modules, progress, tracks } = useHub();
  const list = modules.filter((m) => m.component.id === c.id).map((m) => ({ ...m, state: getModuleState(m, progress) }));
  const done = list.filter((m) => m.state.status === 'completed').length;
  return (
    <li className="lg:col-span-2 rounded-3xl relative overflow-hidden border-2 border-nlb-red md:border md:border-border bg-card p-5 pt-8 md:p-8 md:pt-10">
      <span className="absolute inset-x-0 top-0 h-3 md:h-2 bg-nlb-red" aria-hidden="true" />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center bg-nlb-red text-white">
          <Zap className="w-8 h-8" aria-hidden="true" />
        </span>
        <h3 className="flex-1 text-4xl font-bold">{c.title}</h3>
        <div className="flex flex-col items-start sm:items-end">
          <TimeLabel>About {totalTime(list)}</TimeLabel>
          <p className="font-medium">
            {done} of {list.length} modules done
          </p>
        </div>
      </div>
      <p className="mt-4 text-xl font-semibold">{c.help}</p>
      <p className="mt-1">{c.emphasis}</p>
      {/* The same groups, numbers and order as on the Training Modules page. */}
      {tracks.filter((t) => t.component === c.id).map((track) => (
        <section key={track.id} className="mt-5">
          <h4 className="font-semibold">{track.title}</h4>
          <ul className="mt-2 grid lg:grid-cols-2 gap-2.5">
            {list.filter((m) => m.track === track.id).map((m) => (
              <PowerUpModule key={m.id} module={m} />
            ))}
          </ul>
        </section>
      ))}
      <div className="mt-5 flex flex-wrap gap-2.5">
        <QuickLink to="/scenarios#blending" icon={MessagesSquare}>Practise blending scenarios</QuickLink>
        <QuickLink to="/sounds" icon={Volume2}>Look up a sound</QuickLink>
        <QuickLink to="/learning#power-up" icon={ArrowRight}>More about Power Up</QuickLink>
      </div>
      <p className="mt-4 text-sm">{c.note}</p>
    </li>
  );
}

function PowerUpModule({ module: m }) {
  const { status, minutesLeft } = m.state;
  return (
    <li>
      <Link
        to={`/learning/${m.id}`}
        className="h-full min-h-14 flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5 hover:border-primary"
      >
        <span className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center font-bold ${componentStyle(m.component.id)}`}>
          <span className="sr-only">Module </span>
          {m.number}
        </span>
        <span className="flex-1 font-medium">{m.title}</span>
        <span className="shrink-0 flex flex-col items-end">
          <TimeLabel>{m.minutes} min</TimeLabel>
          {status !== 'not_started' && <StatusLabel status={status} minutesLeft={minutesLeft} />}
        </span>
      </Link>
    </li>
  );
}

function QuickLink({ to, icon: Icon, children }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 min-h-11 rounded-lg border border-primary bg-card text-primary px-4 font-medium hover:bg-secondary">
      <Icon className="w-4 h-4" aria-hidden="true" /> {children}
    </Link>
  );
}

function ChoiceHeading() {
  return (
    <>
      <h2 className="text-2xl font-bold mt-10">What would you like to learn?</h2>
      <p className="text-muted-foreground mt-1 mb-5">Choose your volunteer training. You can do it in any order.</p>
    </>
  );
}

function GettingStarted() {
  const { components, modules, progress } = useHub();
  const c = components.find((x) => !x.focus);
  const module = modules.find((m) => m.component.id === c.id);
  const { status, minutesLeft } = getModuleState(module, progress);
  const finished = status === 'completed';
  return (
    <section className={`${CARD} mt-6 p-5 md:p-6 flex flex-wrap items-center gap-4 ${finished ? '' : 'border-2 border-primary'}`}>
      <ComponentIcon component={c} />
      <div className="flex-1 basis-64">
        <h2 className={finished ? 'text-xl font-bold' : 'text-2xl font-bold'}>{finished ? c.title : 'New to kidsREAD? Let’s get you started.'}</h2>
        {!finished && <p className="font-semibold">{c.title}</p>}
        <p className="text-muted-foreground">{module.description}</p>
        <p className="mt-1 flex flex-wrap gap-x-4">
          <TimeLabel>About {module.minutes} minutes</TimeLabel>
          {status !== 'not_started' && <StatusLabel status={status} minutesLeft={minutesLeft} />}
        </p>
      </div>
      <Button asChild variant={finished ? 'outline' : 'default'} className="h-12 px-6 text-base">
        <Link to={`/learning/${module.id}`} aria-label={`${ACTION[status]} ${c.title}`}>
          {ACTION[status]} <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}

function PartCard({ component: c }) {
  const { modules, progress } = useHub();
  const list = modules.filter((m) => m.component.id === c.id);
  const done = list.filter((m) => getModuleState(m, progress).status === 'completed').length;
  return (
    <li>
      <Link to={`/learning#${c.id}`} className={`${CARD} relative overflow-hidden h-full p-4 pt-5 md:p-5 md:pt-7 flex flex-col hover:border-primary`}>
        <span className={`absolute inset-x-0 top-0 h-2 ${componentBar(c.id)}`} aria-hidden="true" />
        {/* On phones Read and Play are short, so that Power Up below stands out as the largest part. */}
        <div className="flex items-center gap-3">
          <ComponentIcon component={c} />
          <span className="flex-1 text-xl md:text-2xl font-bold">{c.title}</span>
          <TimeLabel className="hidden md:inline-flex">About {totalTime(list)}</TimeLabel>
          <span className="md:hidden text-sm text-muted-foreground">
            {done} of {list.length} done
          </span>
          <ArrowRight className="md:hidden w-5 h-5 shrink-0 text-primary" aria-hidden="true" />
        </div>
        <h3 className="mt-3 md:mt-4 md:text-lg font-semibold">{c.help}</h3>
        <p className="md:hidden text-sm text-muted-foreground">{c.training}</p>
        <TimeLabel className="mt-1 md:hidden">About {totalTime(list)}</TimeLabel>
        <p className="hidden md:block mt-1 mb-5 text-muted-foreground">
          {c.training}: {c.summary}
        </p>
        <div className="hidden md:block mt-auto">
          <ProgressBar value={done} max={list.length} label="Modules done" bar={componentBar(c.id)} />
        </div>
        <span className="hidden md:inline-flex mt-4 items-center gap-2 font-medium text-primary">
          See {list.length === 2 ? 'both' : `all ${list.length}`} training modules <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}

const ACTION = { completed: 'Review', in_progress: 'Continue', not_started: 'Start' };
