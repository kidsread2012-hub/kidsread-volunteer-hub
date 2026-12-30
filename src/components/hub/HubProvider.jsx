import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  loadHubProgress,
  saveHubProgress,
  visitScreen,
  finishScreen,
  finishCheck,
  solveQuestion,
  clearQuestions,
  markModule,
  loadSavedSounds,
  saveSavedSounds,
} from '@/services';

const HubContext = createContext(null);
export const useHub = () => useContext(HubContext);

const FILES = ['modules', 'sounds', 'words', 'audio', 'guidance', 'videos', 'activities', 'questions', 'scenarios', 'coach', 'play', 'pilot', 'games'];

const byId = (list) => Object.fromEntries(list.map((item) => [item.id, item]));

// The files point to each other by id, so a word, recording or tip is written
// once. These helpers swap each word id for the word itself.
const linkWord = (words) => ({ wordId, ...rest }) => {
  if (!wordId) return { ...rest, word: rest.text };
  const { text, graphemes, soundIds, recordingId } = words[wordId];
  return { ...rest, word: text, graphemes, soundIds, recordingId };
};

const linkEntry = (entry, words) => ({
  ...entry,
  example: linkWord(words)({ wordId: entry.exampleWordId }),
  parts: entry.parts.map((p) => ({ ...p, words: p.wordIds.map((wordId) => linkWord(words)({ wordId })) })),
});

const linkScreen = (screen, words) =>
  screen.visual?.wordIds
    ? { ...screen, visual: { ...screen.visual, words: screen.visual.wordIds.map((wordId) => linkWord(words)({ wordId })) } }
    : screen;

// Every module belongs to a part of the training through its track. The label
// always names it, because Read and Power Up both have a module 1. The modules
// that come before them have no number.
const linkModule = (module, words, tracks, components) => {
  const component = components.find((c) => c.id === tracks.find((t) => t.id === module.track).component);
  const label = module.number ? `${component.title} Module ${module.number}` : module.title;
  return {
    ...module,
    component,
    label,
    heading: module.number ? `${label}: ${module.title}` : module.title,
    screens: module.screens.map((s) => linkScreen(s, words)),
  };
};

const linkScenario = (scenario, questions) => ({
  ...scenario,
  questions: scenario.questions.map((q) => (q.questionId ? questions[q.questionId] : q)),
});

const linkActivity = (activity, words) => ({
  ...activity,
  ...(activity.words && { words: activity.words.map(linkWord(words)) }),
  ...(activity.type === 'magic-e' && {
    pairs: activity.pairs.map((p) => ({
      vowel: p.vowel,
      base: linkWord(words)({ wordId: p.baseId }),
      withE: linkWord(words)({ wordId: p.withEId }),
    })),
  }),
});

// Content is fetched when the page opens rather than bundled, so the files in
// public/content/learning can be edited on the host without a rebuild.
async function loadContent() {
  const parts = await Promise.all(
    FILES.map(async (name) => {
      const res = await fetch(`/content/learning/${name}.json`, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`${name}.json: ${res.status}`);
      return [name, await res.json()];
    })
  );
  const files = Object.fromEntries(parts);
  const words = byId(files.words.words);
  const { components, tracks } = files.modules;
  const { questions } = files.questions;
  const entries = files.sounds.entries.map((e) => linkEntry(e, words));
  return {
    version: files.modules.version,
    course: files.modules.course,
    components,
    tracks,
    modules: files.modules.modules.map((m) => linkModule(m, words, tracks, components)),
    library: { ...files.sounds, entries },
    entries: byId(entries),
    sounds: byId(entries.flatMap((e) => e.parts)),
    audio: Object.fromEntries(files.audio.recordings.map((r) => [r.id, r.url])),
    // The same recordings without the example word at the end, for activities where the word would give the answer away.
    soundOnly: Object.fromEntries(files.audio.recordings.map((r) => [r.id, r.soundOnlyUrl])),
    // Words joined from the letter recordings, at three speeds, with the time each letter starts.
    blends: Object.fromEntries(files.audio.recordings.map((r) => [r.id, r.blend])),
    guidance: byId(files.guidance.guidance),
    videos: files.videos.videos,
    activities: Object.fromEntries(
      Object.entries(files.activities.activities).map(([id, a]) => [id, linkActivity(a, words)])
    ),
    questions,
    practice: { ...files.scenarios, scenarios: files.scenarios.scenarios.map((s) => linkScenario(s, questions)) },
    coach: files.coach,
    play: files.play,
    pilot: files.pilot,
    games: files.games,
  };
}

/** Layout route that loads the content, then renders the Learning Hub pages. */
export default function HubProvider() {
  const { data, isError, refetch } = useQuery({
    queryKey: ['hub-content'],
    queryFn: loadContent,
    staleTime: Infinity,
  });

  if (isError) {
    return (
      <div role="alert" className="max-w-md mx-auto px-4 py-24 text-center">
        <h1 className="text-xl mb-2">The learning content could not be loaded</h1>
        <p className="text-muted-foreground mb-5">Check your connection, then try again.</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }
  if (!data) {
    return (
      <div role="status" className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-primary animate-spin" aria-hidden="true" />
        <span className="sr-only">Loading</span>
      </div>
    );
  }
  return <HubReady content={data} />;
}

function HubReady({ content }) {
  const [progress, setProgress] = useState(() => loadHubProgress(content.version));

  const [savedSounds, setSavedSounds] = useState(loadSavedSounds);

  useEffect(() => saveHubProgress(progress), [progress]);
  useEffect(() => saveSavedSounds(savedSounds), [savedSounds]);

  const value = useMemo(
    () => ({
      ...content,
      progress,
      savedSounds,
      toggleSaved: (id) => setSavedSounds((list) => (list.includes(id) ? list.filter((s) => s !== id) : [...list, id])),
      visit: (moduleId, screenId) => setProgress((p) => visitScreen(p, moduleId, screenId)),
      finish: (moduleId, screenId) => setProgress((p) => finishScreen(p, moduleId, screenId)),
      passCheck: (moduleId, screenId) => setProgress((p) => finishCheck(p, moduleId, screenId)),
      solve: (moduleId, questionId) => setProgress((p) => solveQuestion(p, moduleId, questionId)),
      retry: (moduleId, questionIds) => setProgress((p) => clearQuestions(p, moduleId, questionIds)),
      mark: (moduleId, complete) => setProgress((p) => markModule(p, moduleId, complete)),
    }),
    [content, progress, savedSounds]
  );

  return (
    <HubContext.Provider value={value}>
      <Outlet />
    </HubContext.Provider>
  );
}
