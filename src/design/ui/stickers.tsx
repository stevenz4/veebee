import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { palette, spring } from '../tokens';
import { Icon, type IconName } from './Icon';

export type StickerTone = 'neutral' | 'fault' | 'ok' | 'new';

interface StickerProps {
  children: ReactNode;
  /** Degrees. Take it from stickerAngle(i) so neighbouring stickers never share an angle. */
  angle: number;
  tone?: StickerTone;
  icon?: IconName;
  round?: boolean;
  big?: boolean;
  /** Seconds before it slaps on. */
  delay?: number;
}

/** A comment slapped on the screen: tilted, hard shadow, arrives with the "claque" spring. */
export function Sticker({ children, angle, tone = 'neutral', icon, round, big, delay = 0 }: StickerProps) {
  const cls = ['vb-sticker', `vb-sticker--${tone}`, round && 'vb-sticker--round', big && 'vb-sticker--big']
    .filter(Boolean)
    .join(' ');
  return (
    <motion.span
      className={cls}
      initial={{ opacity: 0, scale: 1.7, rotate: angle - 14 }}
      animate={{ opacity: 1, scale: 1, rotate: angle }}
      exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
      transition={{ ...spring.claque, delay, opacity: { duration: 0.08, delay } }}
    >
      {icon && <Icon name={icon} size={20} />}
      {children}
    </motion.span>
  );
}

/** Speech bubble: a player explains his place. The fault variant is red. */
export function Bubble({ children, tone = 'player', delay = 0 }: { children: ReactNode; tone?: 'player' | 'fault'; delay?: number }) {
  const fault = tone === 'fault';
  return (
    <motion.div
      className={fault ? 'vb-bubble vb-bubble--fault' : 'vb-bubble'}
      style={{ transformOrigin: '30px 120%' }}
      initial={{ opacity: 0, scale: 0.3, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.15 } }}
      transition={{ ...spring.pop, delay, opacity: { duration: 0.1, delay } }}
    >
      {children}
      <svg className="vb-bubble__tail" width="30" height="24" viewBox="0 0 30 24" aria-hidden="true" focusable="false">
        <path d="M2 0 L4 22 L26 0" fill={fault ? palette.fault : palette.white} stroke={palette.ink} strokeWidth="3" strokeLinejoin="round" />
      </svg>
    </motion.div>
  );
}

/** Thought bubble: the quiz asks the player where he goes. Dots pop first, then the cloud. */
export function Thought({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const dot = (d: number) => ({ ...spring.pop, delay: delay + d });
  return (
    <div className="vb-thought">
      <motion.div
        className="vb-thought__cloud"
        style={{ transformOrigin: '20% 120%' }}
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...spring.pop, delay: delay + 0.12, opacity: { duration: 0.1, delay: delay + 0.12 } }}
      >
        {children}
      </motion.div>
      <motion.span
        aria-hidden="true"
        className="vb-thought__dot"
        style={{ left: 30, bottom: -18, width: 14, height: 14 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={dot(0.06)}
      />
      <motion.span
        aria-hidden="true"
        className="vb-thought__dot"
        style={{ left: 20, bottom: -32, width: 9, height: 9 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={dot(0)}
      />
    </div>
  );
}

const BURST =
  '158,50 136.3,57.9 150.3,70.8 125.1,72.1 128.6,87.5 105,82 97.4,96.8 80,85.5 62.6,96.8 55,82 31.4,87.5 ' +
  '34.9,72.1 9.7,70.8 23.7,57.9 2,50 23.7,42.1 9.7,29.2 34.9,27.9 31.4,12.5 55,18 62.6,3.2 80,14.5 97.4,3.2 ' +
  '105,18 128.6,12.5 125.1,27.9 150.3,29.2 136.3,42.1';

/** Onomatopoeia during the played action ("Pof !", "Smash !"): a starburst, lime or white, never red. */
export function Burst({ children, angle, tone = 'lime', delay = 0 }: { children: ReactNode; angle: number; tone?: 'lime' | 'white'; delay?: number }) {
  return (
    <motion.div
      className="vb-burst"
      initial={{ opacity: 0, scale: 0.2, rotate: angle + 20 }}
      animate={{ opacity: 1, scale: 1, rotate: angle }}
      exit={{ opacity: 0, scale: 1.3, transition: { duration: 0.12 } }}
      transition={{ ...spring.claque, delay, opacity: { duration: 0.06, delay } }}
    >
      <svg width="166" height="106" viewBox="0 0 166 106" aria-hidden="true" focusable="false">
        <polygon transform="translate(4 4)" points={BURST} fill={palette.ink} />
        <polygon points={BURST} fill={tone === 'lime' ? palette.lime : palette.white} stroke={palette.ink} strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <span>{children}</span>
    </motion.div>
  );
}

/** "Rotation !" slapped over the court after "Prochaine position". Render it inside <AnimatePresence> with a key per turn. */
export function RotationAnnouncement({ rotation }: { rotation: string }) {
  return (
    <motion.div className="vb-announce" role="status" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
      <div style={{ position: 'relative' }}>
        <Sticker big angle={-6}>
          Rotation !
        </Sticker>
        <span className="vb-announce__badge">
          <Sticker round angle={10} delay={0.12}>
            {rotation}
          </Sticker>
        </span>
      </div>
    </motion.div>
  );
}
