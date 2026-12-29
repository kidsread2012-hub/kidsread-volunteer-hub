import React, { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ChevronDown, Compass, Dices, ExternalLink, MessagesSquare, Music, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ComponentBadge } from '@/components/hub/ComponentHeading';
import DraftNote from '@/components/hub/DraftNote';
import GuideLinks from '@/components/hub/GuideLinks';
import { useHub } from '@/components/hub/HubProvider';
import Markdown from '@/components/hub/Markdown';
import { CARD, PAGE, PageHeader } from '@/components/hub/common';

const field = 'w-full min-h-11 rounded-lg border border-input bg-card px-3';
const ICONS = { song: Music, game: Dices, explore: Compass, talk: MessagesSquare };
// Curly and straight apostrophes count as the same when searching.
const plain = (text) => text.toLowerCase().replace(/[‘’]/g, "'");

export default function PlayActivities() {
  const { components, play } = useHub();
  const { hash } = useLocation();
  // Kept in the address, so a filtered list can be shared.
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(hash.slice(1));
  const query = params.get('q') ?? '';
  const level = params.get('level') ?? '';
  const type = params.get('type') ?? '';
  const set = (key, value) =>
    setParams(
      (now) => {
        if (value) now.set(key, value);
        else now.delete(key);
        return now;
      },
      { replace: true }
    );

  useEffect(() => {
    if (!hash) return;
    setOpen(hash.slice(1));
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  // Titles in the book list belong to one year. The activities do not.
  const { bookList } = play;
  const words = plain(query).split(/\s+/).filter(Boolean);
  const matches = (a) => {
    const text = plain(`${a.title} ${a.text} ${bookList.show ? a.book : ''}`);
    return (!level || a.guide === level) && (!type || a.type === type) && words.every((w) => text.includes(w));
  };
  const bank = play.activities.filter((a) => !a.oneBook);
  const found = bank.filter(matches);
  const forOneBook = bookList.show ? play.activities.filter((a) => a.oneBook && matches(a)) : [];
  const item = (a) => (
    <PlayActivity
      key={a.id}
      activity={a}
      guide={play.guides.find((g) => g.id === a.guide)}
      type={play.types.find((t) => t.id === a.type)}
      bookList={bookList}
      open={open === a.id}
      onToggle={() => setOpen(open === a.id ? '' : a.id)}
    />
  );

  return (
    <div className={PAGE}>
      <div className="mb-3">
        <ComponentBadge component={components.find((c) => c.id === 'play')} />
      </div>
      <PageHeader title="Tuning In Activities">
        Play your way into the story! Sing, act, play games and get the children talking before you start reading.
      </PageHeader>
      <div className={`${CARD} p-5 md:p-6 mb-8`}>
        <h2 className="text-lg font-semibold">Your collection of {bank.length} ready-to-use activities</h2>
        <p className="mt-1">
          Pick any activity here to use as your Tuning In. You do not need a particular storybook, so choose one that suits
          your story and your children. Tuning In takes about 5 minutes.
        </p>
        <p className="mt-3">
          New to Tuning In?{' '}
          <Link to="/learning/play-1" className="font-medium text-primary underline underline-offset-4">
            Start with the training: why it matters and how to lead it
          </Link>
        </p>
      </div>
      <div className="mb-6 empty:hidden">
        <DraftNote items={play.activities}>
          Some activities are reworded from the guidebooks to suit any story. They are marked as drafts, waiting for review by
          the kidsREAD team
        </DraftNote>
      </div>

      <div role="search" className="grid sm:grid-cols-3 gap-4">
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Search</span>
          <span className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              className={`${field} pl-9`}
              placeholder="Try elephant or bedtime"
              value={query}
              onChange={(e) => set('q', e.target.value)}
            />
          </span>
        </label>
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Level</span>
          <select className={field} value={level} onChange={(e) => set('level', e.target.value)}>
            <option value="">All levels</option>
            {play.guides.map((g) => (
              <option key={g.id} value={g.id}>{g.level}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Kind of activity</span>
          <select className={field} value={type} onChange={(e) => set('type', e.target.value)}>
            <option value="">All kinds</option>
            {play.types.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center justify-between gap-4 my-5 min-h-11">
        <p aria-live="polite" className="font-medium">
          {found.length} {found.length === 1 ? 'activity' : 'activities'}
        </p>
        {(query || level || type) && (
          <Button variant="outline" className="h-11" onClick={() => setParams({}, { replace: true })}>
            Clear search and filters
          </Button>
        )}
      </div>

      {found.length === 0 && <p className="mb-10">No activities match. Try a different word, or clear the filters.</p>}
      {play.types.map((t) => {
        const list = found.filter((a) => a.type === t.id);
        return list.length > 0 && (
          <section key={t.id} className="mb-10">
            <h2 className="text-2xl mb-4">{t.title}</h2>
            <ul className="space-y-3">{list.map(item)}</ul>
          </section>
        );
      })}
      {forOneBook.length > 0 && (
        <section className="mb-10">
          <h2 className="text-2xl mb-1">For one storybook only</h2>
          <p className="text-muted-foreground mb-4">These activities use words from a storybook on the {bookList.title}.</p>
          <ul className="space-y-3">{forOneBook.map(item)}</ul>
        </section>
      )}
      <div className="space-y-4">
        {bookList.show && <BookList title={bookList.title} play={play} />}
        <GuideLinks>Find the storytelling steps and follow-up activities for each storybook.</GuideLinks>
      </div>
    </div>
  );
}

function BookList({ title, play }) {
  return (
    <details className={`${CARD} p-5 md:p-6`}>
      <summary className="cursor-pointer text-lg font-semibold">Using the {title}?</summary>
      <p className="mt-2">
        Select a storybook to see the Tuning In activity that goes with it. Pilot clubs can also see the{' '}
        <Link to="/pilot#schedule" className="text-primary underline underline-offset-4">
          2027 book schedule
        </Link>
        .
      </p>
      <div className="grid md:grid-cols-2 gap-x-8">
        {play.guides.map((g) => (
          <div key={g.id} className="mt-4">
            <h3 className="font-semibold">{g.label}</h3>
            <ul>
              {play.activities.filter((a) => a.guide === g.id).map((a) => (
                <li key={a.id}>
                  <Link to={`/play#${a.id}`} className="inline-flex items-center min-h-11 text-primary underline underline-offset-4">
                    {a.book}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}

function PlayActivity({ activity, guide, type, bookList, open, onToggle }) {
  const Icon = ICONS[type.id];
  return (
    <li id={activity.id} className={`${CARD} scroll-mt-20`}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="w-full min-h-14 flex items-center gap-4 px-5 py-4 rounded-2xl text-left hover:bg-secondary"
        >
          <Icon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
          <span className="flex-1 min-w-0">
            <span className="block font-semibold">{activity.title}</span>
            <span className="block text-sm font-normal text-muted-foreground">
              {type.title} · {guide.level}
              {activity.status === 'draft' && ' · Draft'}
            </span>
          </span>
          <ChevronDown
            className={`w-5 h-5 shrink-0 text-primary transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      {open && (
        <div className="px-5 pb-5 pt-2">
          {activity.prepare && (
            <p className="mb-4">
              <b>Before the session:</b> {activity.prepare}
            </p>
          )}
          <Markdown>{activity.text}</Markdown>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {activity.video && <OutLink href={activity.video.url}>{activity.video.label}</OutLink>}
            <OutLink href={guide.url}>
              {guide.label} guide, page {activity.page}
            </OutLink>
          </div>
          {bookList.show && (
            <p className="mt-2 text-sm text-muted-foreground">
              On the {bookList.title}, this goes with <i>{activity.book}</i>.
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function OutLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 min-h-11 text-primary font-medium underline underline-offset-4"
    >
      <span>{children}</span>
      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
