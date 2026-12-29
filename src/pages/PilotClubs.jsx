import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Users } from 'lucide-react';
import { useHub } from '@/components/hub/HubProvider';
import { CARD, PAGE, PageHeader } from '@/components/hub/common';

const link = 'text-primary underline underline-offset-4';

export default function PilotClubs() {
  const { pilot, games } = useHub();
  const { groups, before, pilot: from, sessions } = pilot;
  return (
    <div className={PAGE}>
      <PageHeader title={pilot.title}>{pilot.introduction}</PageHeader>

      <section aria-labelledby="groups" className={`${CARD} p-5 md:p-6`}>
        <h2 id="groups" className="text-xl font-semibold">Two groups of clubs in 2027</h2>
        <ul className="mt-4 grid md:grid-cols-2 gap-4">
          {groups.map((g) => (
            <li key={g.title} className="flex gap-3 rounded-xl bg-secondary p-4">
              <Users className="w-5 h-5 mt-1 text-primary shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-semibold">{g.title}</h3>
                <p>{g.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          Not sure which group your club is in? Ask your club coordinator. {pilot.everyone}
        </p>
      </section>

      <section aria-labelledby="plans" className="mt-10">
        <h2 id="plans" className="text-2xl mb-1">Session plans</h2>
        <p className="text-muted-foreground mb-4">{pilot.audience}</p>
        <ul className="grid sm:grid-cols-2 gap-4">
          {sessions.map((s) => (
            <li key={s.id}>
              <Link to={`/pilot/${s.id}`} className={`${CARD} h-full p-5 flex flex-col hover:border-primary`}>
                <span className="text-lg font-semibold">
                  {s.title}: {s.name}
                </span>
                <span className="font-medium">{s.parts}</span>
                <span className="mt-1 text-muted-foreground">{s.summary}</span>
                <span className="mt-auto pt-3 inline-flex items-center gap-2 text-primary font-medium">
                  Open the plan <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="games" className="mt-10">
        <h2 id="games" className="text-2xl mb-4">{games.title}</h2>
        <Link to="/pilot/games" className={`${CARD} p-5 flex flex-col hover:border-primary`}>
          <span className="text-lg">{games.introduction}</span>
          <span className="pt-3 inline-flex items-center gap-2 text-primary font-medium">
            Choose a game <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </span>
        </Link>
      </section>

      <section aria-labelledby="schedule" className="mt-10">
        <h2 id="schedule" className="text-2xl mb-1 scroll-mt-20">2027 book schedule</h2>
        <p className="text-muted-foreground">
          For pilot clubs only. Select a storybook to see a Tuning In activity that goes with it.
        </p>

        <h3 className="text-xl font-semibold mt-8 mb-1">{before.title}</h3>
        <p className="mb-4">{before.text}</p>
        <div className="space-y-4">
          {before.months.map((m) => (
            <Books key={m.month} title={m.month} rows={m.sessions.map((s) => ({ ...s, when: s.label }))} />
          ))}
        </div>

        <h3 className="text-xl font-semibold mt-10 mb-1">{from.title}</h3>
        <p>{from.text}</p>
        <p className="mb-4">
          See the plans for{' '}
          {sessions.map((s, i) => (
            <React.Fragment key={s.id}>
              {i > 0 && ' and '}
              <Link to={`/pilot/${s.id}`} className={link}>
                {s.title}: {s.name}
              </Link>
            </React.Fragment>
          ))}
          .
        </p>
        <div className="space-y-4">
          <Milestone {...from.start} />
          {from.themes.map((t) => (
            <Books key={t.title} label="Theme" title={t.title} rows={t.books.map((b) => ({ ...b, when: b.weeks }))} />
          ))}
          <Milestone {...from.end} />
        </div>
      </section>
    </div>
  );
}

function Milestone({ weeks, title, text }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-dashed border-input px-5 py-4">
      <CalendarDays className="w-5 h-5 mt-1 text-primary shrink-0" aria-hidden="true" />
      <div>
        <h4 className="font-semibold">
          {weeks}: {title}
        </h4>
        {text && <p>{text}</p>}
      </div>
    </div>
  );
}

function Books({ label, title, rows }) {
  return (
    <div className={`${CARD} overflow-hidden`}>
      <h4 className="bg-secondary text-secondary-foreground px-5 py-3 text-lg font-semibold">
        {label && <span className="font-normal">{label}: </span>}
        {title}
      </h4>
      <ul className="divide-y divide-border">
        {rows.map((r) => (
          <li key={r.when} className="px-5 py-3 grid lg:grid-cols-[9rem_1fr_1fr] gap-x-6 gap-y-1">
            <p className="font-semibold lg:py-2.5">{r.when}</p>
            <Book level="Junior" book={r.junior} />
            <Book level="Senior" book={r.senior} />
            {r.note && <p className="lg:col-start-2 lg:col-span-2 pb-2">{r.note}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Book({ level, book }) {
  const { play } = useHub();
  const activity = play.activities.find((a) => a.id === book.tuningIn);
  // Activities for one book are hidden along with the year's book list.
  const shown = activity && (play.bookList.show || !activity.oneBook);
  return (
    <p className="flex items-baseline gap-2 min-h-11 py-2.5">
      <span className="w-14 shrink-0 text-sm text-muted-foreground">{level}</span>
      {shown ? (
        <Link to={`/play#${activity.id}`} className={link}>
          {book.title}
        </Link>
      ) : (
        book.title
      )}
    </p>
  );
}
