// Over the stage: camera choice, live caption, the base positions map, and the "Rotation !"
// announcement slapped over the court after each turn.
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { spring, timing } from '../design/tokens';
import { RotationAnnouncement } from '../design/ui';
import { fr } from '../domain/texts';
import { caption } from '../state/derive';
import { useStore, type Cam } from '../state/store';
import { BaseMap, baseMapVisible } from './BaseMap';
import { Seg } from './common';

/** Shows "Rotation !" with the new rotation for timing.announceHold seconds after each "Prochaine position". */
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
        <Seg<Cam>
          className="seg-cam"
          id="seg-cam"
          label="Caméra"
          value={s.cam}
          onChange={s.setCam}
          options={[
            { value: 'tribune', label: 'Tribune', id: 'cam-tribune' },
            { value: 'dessus', label: 'Dessus', id: 'cam-dessus' },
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
