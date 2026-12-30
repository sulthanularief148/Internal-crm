'use client';

import { useEffect, useState } from 'react';

interface Tip {
  text: string;
  x: number;
  y: number;
  below: boolean;
}

/** One small layer that explains any mark carrying a data-tip. */
export function Tips() {
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    let current: Element | null = null;
    const show = (e: Event) => {
      const at = (e.target as Element | null)?.closest?.('[data-tip]') ?? null;
      // A finger on a link or button opens it, and its tip would stay behind on the next page.
      const tapped = e instanceof PointerEvent ? e.pointerType === 'touch' : !at?.matches(':focus-visible');
      const el = tapped && at?.closest('a, button') ? null : at;
      if (el === current) return;
      current = el;
      if (!el) return setTip(null);
      const r = el.getBoundingClientRect();
      const below = r.top < 70;
      const x = Math.min(Math.max(r.left + r.width / 2, 90), window.innerWidth - 90);
      setTip({ text: el.getAttribute('data-tip')!, x, y: below ? r.bottom + 8 : r.top - 8, below });
    };
    const hide = () => {
      current = null;
      setTip(null);
    };
    document.addEventListener('pointerover', show);
    document.addEventListener('focusin', show);
    document.addEventListener('focusout', hide);
    window.addEventListener('scroll', hide, { passive: true, capture: true });
    return () => {
      document.removeEventListener('pointerover', show);
      document.removeEventListener('focusin', show);
      document.removeEventListener('focusout', hide);
      window.removeEventListener('scroll', hide, { capture: true });
    };
  }, []);

  if (!tip) return null;
  return (
    <div className="tip" role="tooltip" style={{ left: tip.x, top: tip.y, transform: `translate(-50%, ${tip.below ? '0' : '-100%'})` }}>
      {tip.text}
    </div>
  );
}
