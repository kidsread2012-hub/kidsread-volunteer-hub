import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Target, Users } from 'lucide-react';
import { useHub } from '@/components/hub/HubProvider';
import Markdown from '@/components/hub/Markdown';
import PageNotFound from '@/lib/PageNotFound';
import { CARD, PAGE, PageHeader, PlaceholderNote } from '@/components/hub/common';
import Rich from '@/components/hub/Rich';

const textLink = 'inline-flex items-center gap-2 min-h-11 text-primary font-medium underline underline-offset-4';

/** One session plan for the 2027 pilot clubs. */
export default function PilotSession() {
  const { pilot } = useHub();
  const { sessionId } = useParams();
  const session = pilot.sessions.find((s) => s.id === sessionId);
  if (!session) return <PageNotFound />;
  const other = pilot.sessions.find((s) => s.id !== sessionId);

  return (
    <div className={PAGE}>
      <Link to="/pilot" className={`${textLink} mb-2`}>
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> {pilot.title}
      </Link>
      <PageHeader title={`${session.title}: ${session.name}`}>{session.summary}</PageHeader>
      <p className="-mt-3 mb-6 flex gap-2.5 font-medium">
        <Users className="w-5 h-5 mt-0.5 text-primary shrink-0" aria-hidden="true" />
        {pilot.audience}
      </p>
      <ul aria-label="Time for each part" className="grid lg:grid-cols-2 gap-4 mb-10">
        {session.blocks.map((b) => (
          <li key={b.part} className="rounded-2xl bg-secondary text-secondary-foreground p-5">
            <p className="flex justify-between gap-4 text-lg font-semibold">
              <span>{b.part}</span>
              <span>{b.minutes} minutes</span>
            </p>
            <p>{b.text}</p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="before">
        <h2 id="before" className="text-2xl mb-4">Before the session</h2>
        <ol className={`${CARD} divide-y divide-border`}>
          {session.before.map((b, i) => (
            <li key={b.title} className="flex gap-4 px-5 pt-4 pb-0.5">
              <span className="w-8 h-8 shrink-0 rounded-full bg-secondary text-secondary-foreground font-semibold flex items-center justify-center" aria-hidden="true">
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold pt-0.5">{b.title}</h3>
                <Markdown>{b.text}</Markdown>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 rounded-2xl bg-accent text-accent-foreground p-5">
          <b>Remember:</b> {session.remember}
        </p>
      </section>

      <section aria-labelledby="during" className="mt-10">
        <h2 id="during" className="text-2xl mb-1">During the session</h2>
        <p className="mb-4">{session.timing}</p>
        <ol className="space-y-4">
          {session.segments.map((s) => (
            <li key={s.title} className={`${CARD} p-5 md:p-6`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-3">
                <span className="rounded-full bg-secondary text-secondary-foreground px-3 py-1 text-sm font-semibold">{s.part}</span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                  <Clock className="w-4 h-4" aria-hidden="true" /> {s.minutes} minutes
                </span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{s.title}</h3>
              <Markdown>{s.text}</Markdown>
              {s.questions && <Questions rows={s.questions} />}
              {s.placeholder && <PlaceholderNote>{s.placeholder}</PlaceholderNote>}
              {s.link && (
                <Link to={s.link.to} className={textLink}>
                  <Rich>{s.link.label}</Rich>
                </Link>
              )}
              <p className="mt-3 pt-4 border-t border-border flex gap-2.5">
                <Target className="w-5 h-5 mt-0.5 text-primary shrink-0" aria-hidden="true" />
                <span>
                  <b>Objective:</b> {s.objective}
                </span>
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-4">{pilot.independentReading}</p>
      </section>

      <div className="mt-8 flex flex-wrap gap-x-8">
        <Link to={`/pilot/${other.id}`} className={textLink}>
          Go to {other.title}: {other.name} <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link to="/pilot#schedule" className={textLink}>
          See the 2027 book schedule
        </Link>
      </div>
    </div>
  );
}

function Questions({ rows }) {
  return (
    <div className="mb-4">
      <h4 className="font-semibold mb-2">Recall questions</h4>
      <ul className="rounded-xl border border-border divide-y divide-border">
        {rows.map(([word, junior, senior]) => (
          <li key={word} className="px-4 py-3 grid lg:grid-cols-[5rem_1fr_1fr] gap-x-5 gap-y-1.5">
            <p className="font-semibold">{word}</p>
            <p>
              <span className="block text-sm text-muted-foreground">Junior (ages 4–6)</span>
              {junior}
            </p>
            <p>
              <span className="block text-sm text-muted-foreground">Senior (ages 7–8)</span>
              {senior}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
