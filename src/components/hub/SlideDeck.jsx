import React, { useState } from 'react';
import { BookHeart, HandHeart, Sparkles, Users } from 'lucide-react';
import { useHub } from './HubProvider';
import { ComponentIcon, componentStyle } from './ComponentHeading';
import { Stepper } from './common';

const ICONS = { book: BookHeart, children: Users, volunteer: HandHeart, together: Sparkles };

function SlideIcon({ slide }) {
  const { components } = useHub();
  const component = components.find((c) => c.id === slide.component);
  if (component) return <ComponentIcon component={component} />;
  const Icon = ICONS[slide.icon];
  return Icon ? (
    <span className="w-12 h-12 rounded-xl flex items-center justify-center bg-primary text-primary-foreground">
      <Icon className="w-6 h-6" aria-hidden="true" />
    </span>
  ) : null;
}

/** Slides to click through. A slide has text, a picture beside its text, or a picture alone. */
export default function SlideDeck({ slides }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  return (
    <section aria-label="Slides" className="my-6">
      <div aria-live="polite">
        {slide.text ? (
          <TextSlide slide={slide} />
        ) : (
          <img src={slide.image} alt={slide.alt} className="w-full rounded-2xl border border-border" />
        )}
      </div>
      <Stepper index={index} count={slides.length} onChange={setIndex} noun="slide" />
    </section>
  );
}

function TextSlide({ slide }) {
  const tone = slide.component ? componentStyle(slide.component) : 'bg-accent text-accent-foreground';
  return (
    <div
      className={`rounded-2xl p-6 sm:p-10 min-h-[24rem] sm:min-h-[22rem] grid gap-6 items-center ${tone} ${slide.image ? 'md:grid-cols-2' : ''}`}
    >
      <div>
        <SlideIcon slide={slide} />
        <h3 className="text-2xl sm:text-3xl font-bold mt-5 text-balance">{slide.title}</h3>
        <p className="text-lg mt-3 max-w-prose">{slide.text}</p>
        {slide.items && (
          <ul className="list-disc pl-6 mt-4 space-y-1.5 text-lg">
            {slide.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </div>
      {slide.image && <img src={slide.image} alt={slide.alt} className="w-full rounded-xl" />}
    </div>
  );
}
