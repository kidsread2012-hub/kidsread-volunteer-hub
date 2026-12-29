import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Stepper } from './common';
import Markdown from './Markdown';

/** Pictures of slides to click through, each with its links and a text version. */
export default function SlideDeck({ slides }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const following = slides[index + 1]?.image;
  const sections = slides.flatMap(({ section }, i) => (section ? [{ section, start: i }] : []));
  const current = sections.filter((s) => s.start <= index).at(-1);

  // Fetch the next picture early, so that it is ready when it is needed.
  useEffect(() => {
    if (following) new Image().src = following;
  }, [following]);

  return (
    <section aria-label="Slides" className="my-6">
      {sections.length > 1 && (
        <label className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-4 font-medium">
          Go to section
          <select
            value={current?.start}
            onChange={(e) => setIndex(Number(e.target.value))}
            className="min-h-11 max-w-full rounded-lg border border-input bg-card px-3"
          >
            {sections.map(({ section, start }) => (
              <option key={start} value={start}>
                {section}
              </option>
            ))}
          </select>
        </label>
      )}
      <div aria-live="polite">
        <img
          src={slide.image}
          alt={`Slide ${index + 1}: ${slide.title}`}
          width={1600}
          height={900}
          className="w-full h-auto rounded-xl border border-border bg-white"
        />
      </div>
      <Stepper index={index} count={slides.length} onChange={setIndex} noun="slide" />
      {slide.links && (
        <ul className="mt-4">
          {slide.links.map(({ label, url }) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 min-h-11 text-primary font-medium underline underline-offset-4"
              >
                {label} <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {/* Stays open from slide to slide, which helps on small screens. */}
      <details className="mt-4 rounded-xl border border-border p-4">
        <summary className="cursor-pointer font-medium">Read this slide as text</summary>
        <h3 className="text-lg font-semibold mt-4 mb-2">{slide.title}</h3>
        <Markdown>{slide.text}</Markdown>
      </details>
    </section>
  );
}
