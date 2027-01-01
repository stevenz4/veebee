import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { persist } from '../state/persist';

/** px. The menu never goes narrower than MIN, and never leaves the court less than STAGE_MIN. */
export const SIDE = { MIN: 340, DEFAULT: 380, MAX: 760, STAGE_MIN: 480, GRIP: 20, STEP: 20 } as const;
/** Text in the info card grows from 1× at the default width up to this at the max width. */
const TEXT_MAX = 1.35;

const maxFor = (layout: HTMLElement | null) =>
  Math.max(SIDE.MIN, Math.min(SIDE.MAX, (layout?.clientWidth ?? window.innerWidth) - SIDE.STAGE_MIN - SIDE.GRIP));
const clamp = (w: number, max: number) => Math.round(Math.min(max, Math.max(SIDE.MIN, w)));
export const textScale = (w: number) =>
  1 + (TEXT_MAX - 1) * Math.min(1, Math.max(0, (w - SIDE.DEFAULT) / (SIDE.MAX - SIDE.DEFAULT)));

/** The menu width, kept across reloads, and the CSS variables that apply it to the layout. */
export function useSideWidth() {
  const [w, setW] = useState<number>(() => persist.get<number>('sideW', SIDE.DEFAULT));
  useEffect(() => { persist.set('sideW', w); }, [w]);
  const style = { '--side-w': `${w}px`, '--side-k': textScale(w).toFixed(3) } as CSSProperties;
  return { w, setW, style };
}

/** Vertical grip between the menu and the court: drag it, or focus it and use ← →. Double-click resets. */
export function SideResizer({ w, setW }: { w: number; setW: (w: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; w: number; max: number } | null>(null);
  const [active, setActive] = useState(false);
  const layout = () => ref.current?.parentElement ?? null;

  const down = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const max = maxFor(layout());
    drag.current = { x: e.clientX, w: clamp(w, max), max };
    setActive(true);
    e.preventDefault();
  }, [w]);
  const move = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d) setW(clamp(d.w + e.clientX - d.x, d.max));
  }, [setW]);
  const up = useCallback(() => { drag.current = null; setActive(false); }, []);

  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const m = maxFor(layout());
    const cur = clamp(w, m); // the CSS already caps the saved width to what this window allows
    const next = { ArrowLeft: cur - SIDE.STEP, ArrowRight: cur + SIDE.STEP, Home: SIDE.MIN, End: m }[e.key];
    if (next === undefined) return;
    setW(clamp(next, m));
    e.preventDefault();
    e.stopPropagation(); // ← → also change the rotation: not while the grip has focus.
  };

  return (
    <div
      ref={ref}
      className={`resizer${active ? ' active' : ''}`}
      role="separator"
      aria-orientation="vertical"
      aria-label="Largeur du menu"
      aria-valuemin={SIDE.MIN}
      aria-valuemax={SIDE.MAX}
      aria-valuenow={w}
      tabIndex={0}
      title="Glisser pour élargir le menu · double-clic pour revenir à la largeur normale"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onDoubleClick={() => setW(SIDE.DEFAULT)}
      onKeyDown={key}
    >
      <span className="resizer-grip" aria-hidden="true">
        <svg width="14" height="22" viewBox="0 0 14 22">
          <path d="M5 5L1.5 11 5 17M9 5l3.5 6L9 17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}
