import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useHub } from '@/components/hub/HubProvider';
import VideoPlayerCard from '@/components/hub/VideoPlayerCard';
import ComponentHeading from '@/components/hub/ComponentHeading';
import Fold from '@/components/hub/Fold';
import Rich from '@/components/hub/Rich';
import useFolds from '@/components/hub/useFolds';
import { PAGE, PageHeader, PlaceholderNote } from '@/components/hub/common';
import { plainText } from '@/lib/rich';

const field = 'w-full min-h-11 rounded-lg border border-input bg-card px-3';
const plain = (text) => plainText(text).toLowerCase().replace(/[‘’]/g, "'");
const count = (n) => `${n} ${n === 1 ? 'video' : 'videos'}`;
const foldId = (group) => `group-${group.id}`;
const laterId = (component) => `later-${component.id}`;

function Cards({ list }) {
  return (
    <div className="grid md:grid-cols-2 gap-5 items-start">
      {list.map((video) => (
        <div key={video.id} id={video.id} className="scroll-mt-20">
          <VideoPlayerCard video={video} />
        </div>
      ))}
    </div>
  );
}

export default function VideoLibrary() {
  const { components, modules, videos } = useHub();
  // Kept in the address, so a search can be shared.
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const part = params.get('part') ?? '';
  const set = (key, value) =>
    setParams(
      (now) => {
        if (value) now.set(key, value);
        else now.delete(key);
        return now;
      },
      { replace: true }
    );

  // One group for each module. Videos without a module are extra phonics demonstrations.
  const groups = [
    ...modules.map((m) => ({ id: m.id, component: m.component.id, title: m.title, label: m.label, list: videos.filter((v) => v.moduleId === m.id) })),
    { id: 'more', component: 'power-up', title: 'More Power Up videos', list: videos.filter((v) => !v.moduleId) },
  ].filter((g) => g.list.length);
  const parents = (videoId) => {
    const group = groups.find((g) => g.list.some((v) => v.id === videoId));
    if (!group) return [];
    return [group.list.find((v) => v.id === videoId).source ? foldId(group) : laterId({ id: group.component })];
  };
  const { isOpen, toggle } = useFolds({ remember: 'videos', parents });

  const words = plain(query).split(/\s+/).filter(Boolean);
  const matches = (video, group) => {
    const text = plain([video.title, video.description, ...video.keyPoints, group.title, group.label ?? ''].join(' '));
    return words.every((w) => text.includes(w));
  };
  const parts = components.filter((c) => c.placeholder || groups.some((g) => g.component === c.id));
  const shown = parts
    .filter((c) => !part || c.id === part)
    .map((component) => {
      const own = groups
        .filter((g) => g.component === component.id)
        .map((g) => ({ ...g, list: g.list.filter((v) => matches(v, g)) }));
      return {
        component,
        ready: own.map((g) => ({ ...g, list: g.list.filter((v) => v.source) })).filter((g) => g.list.length),
        later: own.map((g) => ({ ...g, list: g.list.filter((v) => !v.source) })).filter((g) => g.list.length),
      };
    })
    .filter(({ component, ready, later }) => ready.length || later.length || (component.placeholder && !words.length));
  const total = shown.flatMap((s) => s.ready).reduce((n, g) => n + g.list.length, 0);

  return (
    <div className={PAGE}>
      <PageHeader title="Video Library">
        Search for a video, or open a topic to see what is inside. Videos load only when you ask for them, and some are hosted on YouTube or Google Drive.
      </PageHeader>

      <div role="search" className="grid sm:grid-cols-2 gap-4">
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Search</span>
          <span className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              className={`${field} pl-9`}
              placeholder="Try blending or pencil"
              value={query}
              onChange={(e) => set('q', e.target.value)}
            />
          </span>
        </label>
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Show</span>
          <select className={field} value={part} onChange={(e) => set('part', e.target.value)}>
            <option value="">All videos</option>
            {parts.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center justify-between gap-4 my-5 min-h-11">
        <p aria-live="polite" className="font-medium">
          {count(total)} ready to watch
        </p>
        {(query || part) && (
          <Button variant="outline" className="h-11" onClick={() => setParams({}, { replace: true })}>
            Clear search
          </Button>
        )}
      </div>

      {shown.length === 0 && <p>No videos match. Try a different word, or clear the search.</p>}
      {shown.map(({ component, ready, later }) => (
        <section key={component.id} className="mb-12">
          <ComponentHeading component={component} />
          {component.placeholder && <PlaceholderNote>{component.placeholder}</PlaceholderNote>}
          {/* A search shows its videos at once, with nothing left to open. */}
          {words.length > 0 ? (
            ready.map((g) => (
              <section key={g.id} className="mb-8">
                <h3 className="text-lg font-semibold mb-3"><Rich>{g.title}</Rich></h3>
                <Cards list={g.list} />
              </section>
            ))
          ) : (
            <div className="space-y-3">
              {ready.map((g) => (
                <Fold
                  key={g.id}
                  id={foldId(g)}
                  heading="h3"
                  title={<Rich>{g.title}</Rich>}
                  note={[g.label, count(g.list.length)].filter(Boolean).join(' · ')}
                  open={isOpen(foldId(g))}
                  onToggle={() => toggle(foldId(g))}
                >
                  <Cards list={g.list} />
                </Fold>
              ))}
            </div>
          )}
          {later.length > 0 && (
            <div className="mt-3">
              <Fold
                id={laterId(component)}
                heading="h3"
                title="Still to come"
                note={`${count(later.reduce((n, g) => n + g.list.length, 0))} to be supplied`}
                open={isOpen(laterId(component))}
                onToggle={() => toggle(laterId(component))}
              >
                {later.map((g) => (
                  <div key={g.id} className="mt-3 first:mt-0">
                    <h4 className="font-semibold"><Rich>{g.title}</Rich></h4>
                    <ul className="list-disc pl-5 mt-1 space-y-1">
                      {g.list.map((v) => (
                        <li key={v.id} id={v.id} className="scroll-mt-20"><Rich>{v.title}</Rich></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </Fold>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
