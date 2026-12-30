import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, CircleDot, MessagesSquare, Volume2, Zap } from 'lucide-react';
import { getModuleState } from '@/services';
import { useHub } from './HubProvider';
import { ChoiceHeading, GettingStarted, PartCard } from './ModuleSections';

const ICON = { completed: CheckCircle2, in_progress: CircleDot, not_started: Circle };
const STATUS = { completed: 'Completed', in_progress: 'In progress' };

/** Read and Play as smaller cards, then Power Up as the largest part, with its modules on show. */
export default function ModuleSectionsPowerUp() {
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
  const { modules, progress } = useHub();
  const list = modules.filter((m) => m.component.id === c.id).map((m) => ({ ...m, state: getModuleState(m, progress) }));
  const done = list.filter((m) => m.state.status === 'completed').length;
  return (
    <li className="lg:col-span-2 rounded-3xl relative overflow-hidden border border-border bg-card p-5 pt-8 md:p-8 md:pt-10">
      <span className="absolute inset-x-0 top-0 h-2 bg-[#e00838]" aria-hidden="true" />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center bg-[#e00838] text-white">
          <Zap className="w-8 h-8" aria-hidden="true" />
        </span>
        <h3 className="flex-1 text-3xl md:text-4xl font-bold">{c.title}</h3>
        <p className="font-medium">
          {done} of {list.length} modules done
        </p>
      </div>
      <p className="mt-4 text-xl font-semibold">{c.help}</p>
      <p className="mt-1">{c.emphasis}</p>
      <ul className="mt-5 grid lg:grid-cols-2 gap-2.5">
        {list.map((m) => {
          const Icon = ICON[m.state.status];
          return (
            <li key={m.id}>
              <Link
                to={`/learning/${m.id}`}
                className="h-full min-h-14 flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5 hover:border-primary"
              >
                <Icon className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" />
                <span className="flex-1 font-medium">{m.title}</span>
                <span className="shrink-0 text-sm text-muted-foreground">{STATUS[m.state.status] ?? `${m.minutes} min`}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <QuickLink to="/scenarios#blending" icon={MessagesSquare}>Practise blending scenarios</QuickLink>
        <QuickLink to="/sounds" icon={Volume2}>Look up a sound</QuickLink>
        <QuickLink to="/learning#power-up" icon={ArrowRight}>More about Power Up</QuickLink>
      </div>
      <p className="mt-4 text-sm">{c.note}</p>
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
