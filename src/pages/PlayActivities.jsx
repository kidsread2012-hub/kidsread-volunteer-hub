import React, { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ChevronDown, Compass, Dices, ExternalLink, MessagesSquare, Music, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ComponentBadge } from '@/components/hub/ComponentHeading';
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

  const words = plain(query).split(/\s+/).filter(Boolean);
  const found = play.activities.filter((a) => {
    const text = plain(`${a.title} ${a.book} ${a.text}`);
    return (!level || a.guide === level) && (!type || a.type === type) && words.every((w) => text.includes(w));
  });

  return (
    <div className={PAGE}>
      <div className="mb-3">
        <ComponentBadge component={components.find((c) => c.id === 'play')} />
      </div>
      <PageHeader title="Play Activities">
        Play your way into the story! Sing, act, play games and get the children talking before you start reading. These are
        the Tuning In activities from the Volunteer Resource Guidebooks, and each one goes with a storybook.
      </PageHeader>

      <div role="search" className="grid sm:grid-cols-3 gap-4">
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Search</span>
          <span className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              className={`${field} pl-9`}
              placeholder="Try a book or elephant"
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
              <option key={g.id} value={g.id}>{g.label}</option>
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
      {play.guides.map((guide) => {
        const list = found.filter((a) => a.guide === guide.id);
        return list.length > 0 && (
          <section key={guide.id} className="mb-10">
            <h2 className="text-2xl mb-4">{guide.label}</h2>
            <ul className="space-y-3">
              {list.map((a) => (
                <PlayActivity
                  key={a.id}
                  activity={a}
                  guide={guide}
                  type={play.types.find((t) => t.id === a.type)}
                  open={open === a.id}
                  onToggle={() => setOpen(open === a.id ? '' : a.id)}
                />
              ))}
            </ul>
          </section>
        );
      })}
      <GuideLinks>Find the storytelling steps and follow-up activities for each storybook.</GuideLinks>
    </div>
  );
}

function PlayActivity({ activity, guide, type, open, onToggle }) {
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
              {type.title} · For <i>{activity.book}</i>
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
