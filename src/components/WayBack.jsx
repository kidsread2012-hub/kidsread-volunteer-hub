import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, createPath, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const BackContext = createContext(null);

const STORE = 'kidsread-way-back';

// Where each visit in this tab was opened from. Kept for the tab only, so it survives a reload.
function load() {
  try {
    return JSON.parse(sessionStorage.getItem(STORE)) ?? {};
  } catch {
    return {};
  }
}

function save(trail) {
  try {
    sessionStorage.setItem(STORE, JSON.stringify(trail));
  } catch {
    // Storage is off or full: the links still work until the page is reloaded.
  }
}

// The section each inner page belongs to. The menu already goes Home, so a page
// opened from there goes back to its section instead.
const SECTIONS = [
  { path: '/learning', label: 'Training Modules' },
  { path: '/sounds', label: 'Sound Library' },
  { path: '/pilot', label: '2027 Pilot Clubs' },
];
const sectionOf = ({ pathname }) => SECTIONS.find((s) => pathname.startsWith(`${s.path}/`));

/** The name of the page on screen. A page can set its own with data-back-title. */
function pageName() {
  const named = document.querySelector('#main [data-back-title]');
  return named?.dataset.backTitle || document.querySelector('#main h1')?.textContent.trim() || 'the last page';
}

const allDetails = () => [...document.querySelectorAll('#main details')];

/** Scrolls to where the reader was, waiting a moment for the page to reach its full height. */
function returnTo({ top, open }) {
  allDetails().forEach((d, i) => {
    if (open.includes(i)) d.open = true;
  });
  let frames = 30;
  const step = () => {
    window.scrollTo({ top, behavior: 'instant' });
    frames -= 1;
    if (frames > 0 && Math.abs(window.scrollY - top) > 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Wraps the pages. When a link on one page opens another, a bar offers the way back to the
 * first page by name, at the same spot. Moving between the screens of a module
 * (inside data-steps) keeps the link. Going on to the next module goes up a level instead (data-up). From Home, it goes to the page's section. Choosing a page from the menu clears it.
 */
export default function WayBack({ children }) {
  const location = useLocation();
  const type = useNavigationType();
  const navigate = useNavigate();
  const trail = useRef(null);
  trail.current ??= load();
  const click = useRef(null);
  const last = useRef(location);
  const returning = useRef(null);
  const [back, setBack] = useState(() => trail.current[location.key]);

  // Note the page and position before a link changes them.
  useEffect(() => {
    const note = ({ target }) => {
      const kind = target.closest('[data-steps]') ? 'step' : target.closest('#main') ? 'page' : 'menu';
      const { up, upLabel } = target.closest('[data-up]')?.dataset ?? {};
      const open = allDetails().flatMap((d, i) => (d.open ? [i] : []));
      click.current = { kind, up: up && { path: up, label: upLabel }, label: pageName(), top: window.scrollY, open, index: window.history.state?.idx };
    };
    document.addEventListener('click', note, true);
    return () => document.removeEventListener('click', note, true);
  }, []);

  useLayoutEffect(() => {
    const from = last.current;
    last.current = location;
    if (from.key !== location.key && type !== 'POP') {
      const samePage = from.pathname === location.pathname;
      const { kind, up, ...spot } = click.current ?? { kind: 'menu' };
      const entry =
        type === 'REPLACE' || samePage || kind === 'step'
          ? trail.current[from.key]
          : up ?? (kind === 'page'
            ? from.pathname === '/'
              ? sectionOf(location)
              : { ...spot, path: createPath(from) }
            : undefined);
      if (entry) {
        trail.current[location.key] = entry;
        save(trail.current);
      }
    }
    setBack(trail.current[location.key]);
    if (type === 'POP' && returning.current) returnTo(returning.current);
    returning.current = null;
  }, [location, type]);

  // Room for the bar, used by the Coach and by links that jump to part of a page.
  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--back-bar', back ? '45px' : '0px');
  }, [back]);

  const go = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const steps = back.index - window.history.state?.idx;
    if (steps < 0) {
      returning.current = back;
      navigate(steps);
    } else {
      navigate(back.path);
    }
  };

  return (
    <BackContext.Provider value={back}>
      {back && (
        <nav aria-label="Back" className="sticky top-14 md:top-0 z-10 h-[45px] border-b border-border bg-card px-4 md:px-8">
          <a href={back.path} onClick={go} className="inline-flex max-w-full h-11 items-center gap-2 text-primary font-medium focus-visible:-outline-offset-2">
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate underline underline-offset-4">Back to {back.label}</span>
          </a>
        </nav>
      )}
      {children}
    </BackContext.Provider>
  );
}

/** A page's own link to the section it belongs to, for when it was not opened from another page. */
export function SectionLink({ to, children }) {
  if (useContext(BackContext)) return null;
  return (
    <Link to={to} className="inline-flex items-center gap-2 min-h-11 mb-2 text-sm text-primary font-medium underline underline-offset-4">
      <ArrowLeft className="w-4 h-4" aria-hidden="true" /> {children}
    </Link>
  );
}
