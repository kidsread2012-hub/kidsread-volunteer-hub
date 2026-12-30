import React from 'react';
import Rich from '@/components/hub/Rich';

// One look across the hub for advice on what to do when a child gets stuck or gets it wrong.
export const HELP = {
  box: 'border-orange-400 bg-orange-50 dark:bg-orange-950/40',
  title: 'text-orange-800 dark:text-orange-200',
};

/** The tinted box for “If a child…” advice. */
export default function HelpBox({ title, children }) {
  return (
    <section data-help className={`my-5 rounded-2xl border-l-8 px-5 pt-4 pb-0.5 ${HELP.box}`}>
      <h4 className={`text-lg font-semibold mb-2 ${HELP.title}`}><Rich>{title}</Rich></h4>
      {children}
    </section>
  );
}
