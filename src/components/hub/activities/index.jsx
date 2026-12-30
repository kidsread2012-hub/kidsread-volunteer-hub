import React from 'react';
import { useHub } from '../HubProvider';
import { PlaceholderNote } from '../common';
import Blending from './Blending';
import BuildWord from './BuildWord';
import Checklist from './Checklist';
import Flashcards from './Flashcards';
import FlipCards from './FlipCards';
import Highlight from './Highlight';
import ListenPick from './ListenPick';
import MagicE from './MagicE';
import Match from './Match';
import Question from './Question';
import SoundCount from './SoundCount';
import SpeedUp from './SpeedUp';
import WordFamily from './WordFamily';
import WordSort from './WordSort';
import { HELP } from '@/components/hub/HelpBox';
import Rich from '@/components/hub/Rich';

function Questions({ activity }) {
  const { questions } = useHub();
  return (
    <div className="space-y-8">
      {activity.questionIds.map((id) => (
        <Question key={id} question={questions[id]} />
      ))}
    </div>
  );
}

const TYPES = {
  blending: Blending,
  'build-word': BuildWord,
  checklist: Checklist,
  flashcards: Flashcards,
  'flip-cards': FlipCards,
  highlight: Highlight,
  'listen-pick': ListenPick,
  'magic-e': MagicE,
  match: Match,
  questions: Questions,
  'sound-count': SoundCount,
  'speed-up': SpeedUp,
  'word-family': WordFamily,
  'word-sort': WordSort,
};

export default function Activity({ id }) {
  const { activities } = useHub();
  const activity = activities[id];
  const Component = TYPES[activity?.type];
  if (!Component) return <PlaceholderNote>This activity has not been added yet</PlaceholderNote>;
  // Cards about what to do when a child gets stuck look like the help boxes in the lessons.
  return (
    <section className={activity.help ? `rounded-2xl border-l-8 p-5 ${HELP.box}` : undefined}>
      <h3 className={`text-lg mb-4 ${activity.help ? HELP.title : ''}`}><Rich>{activity.title}</Rich></h3>
      <Component activity={activity} />
    </section>
  );
}
