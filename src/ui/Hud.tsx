// Over the stage: where we are, whether the placement is legal, camera choice, live caption, and the
// "Rotation !" announcement slapped over the court after each turn.
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { spring, timing } from '../design/tokens';
import { Icon, RotationAnnouncement } from '../design/ui';
import { fr } from '../domain/texts';
import { caption, formationCheck, playerCamAllowed, statusText } from '../state/derive';
import { useStore, type AppState, type Cam } from '../state/store';
import { BaseMap, baseMapVisible } from './BaseMap';
import { Seg, toneOf } from './common';

/** A state chip (vb-chip), straight: ok carries the check icon, fault the alert icon. */
function StateChip({ tone, children }: { tone: 'ok' | 'fault' | 'neutral'; children: ReactNode }) {
  return (
    <span className={`vb-chip vb-chip--${tone}`} id="legal">
      {tone === 'ok' && <Icon name="check" />}
      {tone === 'fault' && <Icon name="alert" />}
      <span>{children}</span>
    </span>
  );
}

function LegalChip({ s }: { s: AppState }) {
  if (s.mode === 'quiz') {
    const r = s.quiz.res;
    if (!s.quiz.answered || !r) return null;
    const tone = toneOf(r.level);
    return <StateChip tone={tone === 'near' ? 'neutral' : tone}>{fr(r.title)}</StateChip>;
  }
  if (s.playing) return null;
  if (s.mode === 'rotations' && s.phase === 'jeu') {
    return <StateChip tone="neutral">Après la frappe<span className="hide-sm">{fr(' : déplacements libres')}</span></StateChip>;
  }
  const n = formationCheck(s).faults.length;
  return (
    <StateChip tone={n ? 'fault' : 'ok'}>
      {n ? <>{n} {n === 1 ? 'faute' : 'fautes'}<span className="hide-sm"> de position</span></> : <><span className="hide-sm">Placement </span>réglementaire</>}
    </StateChip>
  );
}

/** Shows "Rotation !" with the new rotation for timing.announceHold seconds after each "Tourner". */
function Announcement() {
  const turns = useStore((s) => s.turns);
  const rot = useStore((s) => s.rot);
  const [shown, setShown] = useState<{ turn: number; rot: string } | null>(null);
  useEffect(() => {
    if (!turns) return;
    setShown({ turn: turns, rot });
    const t = window.setTimeout(() => setShown(null), timing.announceHold * 1000);
    return () => window.clearTimeout(t);
    // Only a new turn announces; the rotation is read at that moment.
  }, [turns]);
  return <AnimatePresence>{shown && <RotationAnnouncement key={shown.turn} rotation={shown.rot} />}</AnimatePresence>;
}

export function Hud() {
  const s = useStore();
  const cap = caption(s);
  const text = cap.text ? fr(cap.text) : '';
  return (
    <>
      <Announcement />
      <div className="hud hud-top">
        <div className="chips-hud">
          <span className="vb-chip" id="status">{fr(statusText(s))}</span>
          <LegalChip s={s} />
        </div>
        <Seg<Cam>
          className="seg-cam"
          id="seg-cam"
          label="Caméra"
          value={s.cam}
          onChange={s.setCam}
          options={[
            { value: 'tribune', label: 'Tribune', id: 'cam-tribune' },
            { value: 'dessus', label: 'Dessus', id: 'cam-dessus' },
            { value: 'joueur', label: 'Vue joueur', id: 'cam-joueur', disabled: !playerCamAllowed(s) },
          ]}
        />
      </div>
      <BaseMap />
      <div className={`hud hud-bottom${baseMapVisible(s) ? ' with-map' : ''}`} id="caption" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {text && (
            <motion.span
              key={text}
              className={`caption${cap.soft ? ' soft' : ''}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.1 } }}
              transition={{ ...spring.glisse, opacity: { duration: 0.12 } }}
            >
              {text}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
