import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Dices, Target, Users } from 'lucide-react';
import { SectionLink } from '@/components/WayBack';
import { useHub } from '@/components/hub/HubProvider';
import { ComponentBadge } from '@/components/hub/ComponentHeading';
import DraftNote from '@/components/hub/DraftNote';
import HelpBox from '@/components/hub/HelpBox';
import Rich from '@/components/hub/Rich';
import VideoPlayerCard from '@/components/hub/VideoPlayerCard';
import useFolds from '@/components/hub/useFolds';
import { CARD, PAGE, PageHeader } from '@/components/hub/common';

const field = 'w-full min-h-11 rounded-lg border border-input bg-card px-3';

/** The Power Up Games Bank for the 2027 pilot clubs. */
export default function PowerUpGames() {
  const { components, games: bank, pilot } = useHub();
  // Kept in the address, so a filtered list can be shared.
  const [params, setParams] = useSearchParams();
  const { isOpen, toggle } = useFolds();
  const skill = params.get('skill') ?? '';
  const suits = params.get('suits') ?? '';
  const set = (key, value) =>
    setParams(
      (now) => {
        if (value) now.set(key, value);
        else now.delete(key);
        return now;
      },
      { replace: true }
    );

  const shown = (game) => game.variations.filter((v) => !skill || v.skill === skill);
  const found = bank.games.filter((g) => shown(g).length > 0 && (!suits || g.tags.includes(suits)));

  return (
    <div className={PAGE}>
      <SectionLink to="/pilot">{pilot.title}</SectionLink>
      <div className="mb-3">
        <ComponentBadge component={components.find((c) => c.id === 'power-up')} />
      </div>
      <PageHeader title={bank.title}>{bank.introduction}</PageHeader>
      <p className="-mt-3 mb-8 flex gap-2.5 font-medium">
        <Users className="w-5 h-5 mt-0.5 text-primary shrink-0" aria-hidden="true" />
        For 2027 pilot clubs only.
      </p>

      <details className={`${CARD} p-5 md:p-6 mb-8`}>
        <summary className="cursor-pointer text-lg font-semibold">Questions to guide your planning</summary>
        <div className="mt-4 grid lg:grid-cols-3 gap-4">
          {bank.guidingQuestions.map((g) => (
            <section key={g.stage} className="rounded-xl bg-secondary text-secondary-foreground p-4">
              <h2 className="font-semibold">{g.stage}</h2>
              <p className="mt-1 mb-3 font-medium">{g.key}</p>
              <ul className="list-disc pl-5 space-y-1.5">
                {g.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </details>

      <div className="mb-6 empty:hidden">
        <DraftNote items={bank.games}>These games are new or rewritten. They are drafts, waiting for review by the kidsREAD team</DraftNote>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 max-w-2xl">
        <Filter label="What do you want to practise?" all="All skills" options={bank.skills} value={skill} onChange={(v) => set('skill', v)} />
        <Filter label="What suits your group?" all="Any group" options={bank.tags} value={suits} onChange={(v) => set('suits', v)} />
      </div>
      <p aria-live="polite" className="my-5 font-medium">
        {found.length} {found.length === 1 ? 'game' : 'games'}
      </p>
      {found.length === 0 && <p>No games match both. Try a different choice.</p>}
      <ul className="space-y-3">
        {found.map((g) => (
          <Game
            key={g.id}
            game={g}
            variations={shown(g)}
            bank={bank}
            open={isOpen(g.id)}
            onToggle={() => toggle(g.id)}
          />
        ))}
      </ul>
    </div>
  );
}

function Filter({ label, all, options, value, onChange }) {
  return (
    <label className="block text-sm font-medium">
      <span className="block mb-1.5">{label}</span>
      <select className={field} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.title}</option>
        ))}
      </select>
    </label>
  );
}

function Game({ game, variations, bank, open, onToggle }) {
  const { videos } = useHub();
  const video = videos.find((v) => v.id === game.videoId);
  const skillOf = (v) => bank.skills.find((s) => s.id === v.skill).title;
  return (
    <li id={game.id} className={`${CARD} scroll-mt-20`}>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="w-full min-h-14 flex items-center gap-4 px-5 py-4 rounded-2xl text-left hover:bg-secondary"
        >
          <Dices className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
          <span className="flex-1 min-w-0">
            <span className="block font-semibold">{game.title}</span>
            <span className="block text-sm font-normal text-muted-foreground">{game.summary}</span>
            <span className="mt-1 block text-sm font-medium text-primary">{[...new Set(variations.map(skillOf))].join(' · ')}</span>
          </span>
          <ChevronDown
            className={`w-5 h-5 shrink-0 text-primary transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h2>
      {open && (
        <div className="px-5 pb-5 pt-2 space-y-5">
          {game.tags.length > 0 && (
            <p>
              <b>Good for:</b>{' '}
              {bank.tags.filter((t) => game.tags.includes(t.id)).map((t) => t.title.toLowerCase()).join(', ')}
            </p>
          )}
          {video && (
            <div className="max-w-xl">
              <VideoPlayerCard video={video} />
            </div>
          )}
          {game.original && (
            <section>
              <h3 className="text-lg font-semibold mb-3">Original game</h3>
              <HowTo {...game.original} />
            </section>
          )}
          {variations.map((v) => (
            <section key={v.id} className="rounded-xl border border-border p-4 md:p-5">
              <p className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
                <span className="rounded-full bg-secondary text-secondary-foreground px-3 py-1">{skillOf(v)}</span>
                {game.original && `Power Up Variation ${game.variations.indexOf(v) + 1}`}
              </p>
              <h3 className="text-lg font-semibold mb-3">{v.title}</h3>
              {v.objective && (
                <p className="mb-4 flex gap-2.5">
                  <Target className="w-5 h-5 mt-0.5 text-primary shrink-0" aria-hidden="true" />
                  <span>
                    <b>Learning objective:</b> <Rich>{v.objective}</Rich>
                  </span>
                </p>
              )}
              <HowTo {...v} wordList={bank.wordLists[v.skill]} />
            </section>
          ))}
        </div>
      )}
    </li>
  );
}

function HowTo({ steps, tips, help, easier, harder, wordList }) {
  return (
    <div className="grid lg:grid-cols-[3fr_2fr] gap-x-8 gap-y-5">
      <div className="min-w-0">
        <h4 className="font-semibold mb-2">Instructions</h4>
        <ol className="list-decimal pl-6 space-y-2">
          {steps.map((s, i) => (
            <li key={i}>
              <Rich>{s.text ?? s}</Rich>
              {s.examples && (
                <ul className="mt-2 list-disc pl-5 space-y-1.5">
                  {s.examples.map((e) => (
                    <li key={e}><Rich>{e}</Rich></li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="min-w-0">
        <h4 className="font-semibold mb-2">Tips for Reading Buddies</h4>
        <ul className="list-disc pl-6 space-y-2">
          {tips.map((t) => (
            <li key={t}><Rich>{t}</Rich></li>
          ))}
        </ul>
        {help && (
          <HelpBox title={help.title}>
            <p className="mb-4"><Rich>{help.text}</Rich></p>
          </HelpBox>
        )}
      </div>
      {easier && (
        <dl className="lg:col-span-2 grid lg:grid-cols-2 gap-4">
          {[['Make it easier', easier], ['Make it harder', harder]].map(([title, text]) => (
            <div key={title} className="rounded-xl bg-secondary text-secondary-foreground px-4 py-3">
              <dt className="font-semibold">{title}</dt>
              <dd><Rich>{text}</Rich></dd>
            </div>
          ))}
        </dl>
      )}
      {wordList && <WordList rows={wordList} />}
    </div>
  );
}

function WordList({ rows }) {
  return (
    <details className="lg:col-span-2">
      <summary className="cursor-pointer min-h-11 py-2.5 font-semibold text-primary">Words you can use</summary>
      <dl className="mt-1 rounded-xl border border-border divide-y divide-border">
        {rows.map((r) => (
          <div key={r.label} className="px-4 py-2.5 grid sm:grid-cols-[10rem_1fr] gap-x-5">
            <dt className="font-semibold"><Rich>{r.label}</Rich></dt>
            <dd><Rich>{r.words}</Rich></dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
