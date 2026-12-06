import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { spring, stickerAngle, timing } from '../design/tokens';
import { Sticker, type IconName, type StickerTone } from '../design/ui';
import type { Level } from '../domain/quiz';
import { fr } from '../domain/texts';

export interface SegOption<T extends string> { value: T; label: ReactNode; id?: string; disabled?: boolean }

/** Segmented control (vb-seg): one pressed button among a few. */
export function Seg<T extends string>(props: {
  id?: string;
  label: string;
  value: T;
  options: SegOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}) {
  const { id, label, value, options, onChange, className } = props;
  return (
    <div className={className ? `vb-seg ${className}` : 'vb-seg'} id={id} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} id={o.id} type="button" aria-pressed={o.value === value} disabled={o.disabled} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** ok: right answer. fault: a broken rule, the only red. near: not wrong, not there yet (no colour of its own). */
export type Tone = 'ok' | 'fault' | 'near';
export const toneOf = (level: Level): Tone => (level === 'faute' ? 'fault' : level === 'loin' ? 'near' : 'ok');

const STICKER: Record<Tone, { tone: StickerTone; icon: IconName }> = {
  ok: { tone: 'ok', icon: 'check' },
  fault: { tone: 'fault', icon: 'alert' },
  near: { tone: 'neutral', icon: 'arrow' },
};

/** A panel that slides in with the "glisse" spring. */
export function Panel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <motion.section
      className="vb-panel panel"
      id={id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring.glisse, opacity: { duration: 0.15 } }}
    >
      {children}
    </motion.section>
  );
}

/** The verdict: a tilted sticker slapped on (plus "Série ×3" on a streak), then the explanation. */
export function Feedback({ id, tone, title, lines, streak = 0 }: { id?: string; tone: Tone; title: string; lines: string[]; streak?: number }) {
  const st = STICKER[tone];
  return (
    <motion.div
      className="feedback"
      id={id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring.glisse, opacity: { duration: 0.12 } }}
    >
      {/* keyed on the verdict, so each new one slaps on again */}
      <div className="feedback-stickers" key={`${tone}|${title}`}>
        <Sticker tone={st.tone} icon={st.icon} angle={stickerAngle(0)}>
          <strong>{fr(title)}</strong>
        </Sticker>
        {tone === 'ok' && streak >= 2 && (
          <Sticker angle={stickerAngle(1)} delay={timing.stagger * 2}>
            Série ×{streak}
          </Sticker>
        )}
      </div>
      <ul>
        {lines.map((l, i) => <li key={i}>{fr(l)}</li>)}
      </ul>
    </motion.div>
  );
}

export function Score({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <div className="score">
      {items.map(([label, value]) => (
        <div key={label}>
          <span className="vb-eyebrow">{label}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
