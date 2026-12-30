import React, { useEffect, useRef, useState } from 'react';
import { MoveRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { playAudio, stopAll } from '@/lib/letterAudioManager';
import { useHub } from '../HubProvider';
import { useRecording, RecordingButton } from '../useRecording';
import { Stepper } from '../common';

// Each go is faster than the last, as in the lesson. Seconds for each letter when there is no sound to follow.
const SPEEDS = [0.8, 0.5, 0.25];
const SILENT = 'silent';

function Tile({ grapheme, recordingId, active }) {
  const rec = useRecording(recordingId, { soundOnly: true });
  const silent = recordingId === SILENT;
  const note = silent ? 'Silent' : rec.failed ? 'Could not play' : rec.available ? 'Hear it' : 'To come';
  return (
    <button
      type="button"
      onClick={rec.toggle}
      disabled={!rec.available}
      aria-label={`${grapheme}: ${silent ? 'silent' : rec.available ? 'play sound' : 'recording to come'}`}
      className={`flex-1 min-w-0 max-w-24 px-1 py-4 rounded-xl border-2 text-center transition-colors duration-100 ${
        active || rec.playing ? 'border-primary bg-accent' : 'border-border bg-card enabled:hover:border-primary'
      }`}
    >
      <span className="block font-literacy text-3xl sm:text-5xl font-bold leading-tight text-foreground">{grapheme}</span>
      <span className="block text-xs text-muted-foreground mt-3">{note}</span>
    </button>
  );
}

export default function Blending({ activity }) {
  const [index, setIndex] = useState(0);
  const item = activity.words[index];
  return (
    <div>
      <BlendWord key={item.word} item={item} />
      <Stepper index={index} count={activity.words.length} onChange={setIndex} />
    </div>
  );
}

/** How many letters have been said at this time, counting part of a letter. */
function lettersSaid(time, { cues, end }) {
  const i = cues.findLastIndex((cue) => time >= cue);
  if (i < 0) return 0;
  return i + Math.min((time - cues[i]) / ((cues[i + 1] ?? end) - cues[i]), 1);
}

function BlendWord({ item }) {
  const { word, pattern, graphemes, soundIds, recordingId } = item;
  const { blends } = useHub();
  const joined = blends[recordingId];
  const [said, setSaid] = useState(null); // null: not started
  const [blended, setBlended] = useState(false);
  const [go, setGo] = useState(0);
  const frame = useRef(0);
  const sweeping = said !== null && !blended;

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      stopAll();
    },
    []
  );

  // The bar follows the clock of the sound itself, so the two cannot drift apart.
  const run = (speed, withSound) => {
    const plan = withSound ? joined[speed] : { cues: graphemes.map((_, i) => i * SPEEDS[speed]), end: graphemes.length * SPEEDS[speed] };
    const audio = withSound && playAudio(plan.url, `blend-${recordingId}`, () => {
      cancelAnimationFrame(frame.current);
      run(speed, false);
    });
    const began = performance.now();
    const step = () => {
      const time = audio ? audio.currentTime : (performance.now() - began) / 1000;
      if (audio ? audio.ended : time >= plan.end) {
        setSaid(graphemes.length);
        setBlended(true);
        return;
      }
      if (audio?.paused) {
        // Another sound was started instead.
        setSaid(null);
        return;
      }
      setSaid(lettersSaid(time, plan));
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  const start = () => {
    stopAll();
    const speed = blended ? (go + 1) % SPEEDS.length : go;
    setGo(speed);
    setBlended(false);
    setSaid(0);
    run(speed, Boolean(joined));
  };

  return (
    <div className="text-center">
      <p className="text-sm font-medium text-muted-foreground">{pattern}</p>
      <p className="mt-1">
        {joined
          ? 'Select each tile to hear its sound. Then blend the sounds and hear them run together, a little faster each time.'
          : 'Select each tile to hear its sound, then say the word aloud as the tiles join. Blend it again to go faster.'}
      </p>
      <div
        className={`flex justify-center mt-6 transition-[gap] duration-300 motion-reduce:transition-none ${said !== null ? 'gap-0' : 'gap-2 sm:gap-4'}`}
      >
        {graphemes.map((g, i) => (
          <Tile key={i} grapheme={g} recordingId={soundIds[i]} active={said !== null && said > i} />
        ))}
      </div>
      {/* As wide as the tiles, so that it passes under each letter as the letter is said. */}
      <div
        className="h-2 mx-auto mt-5 rounded-full bg-muted overflow-hidden"
        style={{ width: `${graphemes.length * 6}rem`, maxWidth: '100%' }}
        aria-hidden="true"
      >
        <div data-bar className="h-full bg-primary" style={{ width: `${((said ?? 0) / graphemes.length) * 100}%` }} />
      </div>
      <p className="min-h-10 mt-4 text-xl" aria-live="polite">
        {blended && (
          <>
            Blended together, the sounds say <b className="font-literacy italic">{word}</b>
          </>
        )}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-3">
        <Button className="h-11 px-5" onClick={start} disabled={sweeping}>
          {blended ? <RotateCcw aria-hidden="true" /> : <MoveRight aria-hidden="true" />}
          {!blended ? 'Blend the sounds' : go < SPEEDS.length - 1 ? 'Blend again, faster' : 'Blend again, slowly'}
        </Button>
        {blended && <RecordingButton id={recordingId} label={`*${word}*`} />}
      </div>
    </div>
  );
}
