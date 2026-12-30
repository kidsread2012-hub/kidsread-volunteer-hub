import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

// Sections left open on a page, so they are still open when someone comes back to it.
// Without a name to `remember`, they are kept for that visit only.
const remembered = new Map();

/**
 * Which folded items on a page are open. Each one opens and closes on its own:
 * closing another item above would move the page under the reader's finger.
 * An address such as #blending opens that item and scrolls to it. Items inside
 * another section can pass `parents` to open that section as well.
 */
export default function useFolds({ remember, parents } = {}) {
  const { hash, key } = useLocation();
  const target = decodeURIComponent(hash.slice(1));
  const withTarget = (ids) => (target ? [...new Set([...ids, target, ...(parents?.(target) ?? [])])] : ids);
  const [open, setOpen] = useState(() => withTarget(remembered.get(remember ?? key) ?? []));

  const pending = useRef('');

  // Selecting the same link again gives a new key, and should work again.
  useEffect(() => {
    pending.current = target;
    if (target) setOpen(withTarget);
  }, [target, key]);

  // Scroll once the section around the target is open and on the page.
  useEffect(() => {
    const element = pending.current && document.getElementById(pending.current);
    if (!element) return;
    pending.current = '';
    element.scrollIntoView({ behavior: 'instant' });
  }, [open]);

  useEffect(() => {
    remembered.set(remember ?? key, open);
  }, [remember, key, open]);

  return {
    isOpen: (id) => open.includes(id),
    toggle: (id) => setOpen((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])),
  };
}
