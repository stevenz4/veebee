// What the court says: players' speech bubbles, the quiz thought, onomatopoeias during the action,
// and the HTML layer that shows everything the scene added to `talk` this frame.
import { useFrame, useThree } from '@react-three/fiber';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { spring, stickerAngle, timing } from '../design/tokens';
import { Bubble, Burst, Chip, Label, Sticker, Thought } from '../design/ui';
import { confessText, fr } from '../domain/texts';
import type { PlayerId } from '../domain/types';
import { formationCheck, hiddenId } from '../state/derive';
import { sim } from '../state/sim';
import { useStore, type Store } from '../state/store';
import { talk, useTalk, type TalkItem } from './talk';

/** Height of a speech bubble's tail tip: just over the player's name label. */
const OVER_HEAD = 3.0;
/** Where the quiz thinks when the asked player is hidden (his place would give the answer away). */
const THOUGHT_SPOT = [0, 1.7, 10.4] as const;

function head(key: string, id: PlayerId, say: (key: string, x: number, y: number, z: number) => void) {
  const b = sim.players[id];
  say(key, b.x, OVER_HEAD + b.y, b.z);
}

/** "Trouve la faute": the player at fault owns up, a player wrongly accused says he is fine. */
function findBubbles(s: Store) {
  const { fq } = s, sc = fq.sc;
  if (s.mode !== 'libre' || s.sub !== 'find' || !sc) return;
  if (fq.probe && !fq.found) {
    head(`bubble-${fq.probe}`, fq.probe, (k, x, y, z) => talk.add(k, x, y, z, { kind: 'bubble', tone: 'player', text: 'Pas moi : je respecte mes voisins !' }));
  }
  if (!fq.found) return;
  const id = sc.moved;
  if (fq.fixed) {
    head(`bubble-${id}`, id, (k, x, y, z) => talk.add(k, x, y, z, { kind: 'bubble', tone: 'player', text: 'Me voilà dans ma zone !' }));
    return;
  }
  const chk = formationCheck(s);
  const rel = chk.rels.find((r) => !r.ok && (r.ida === id || r.idb === id));
  const text = rel ? confessText(rel, id) : chk.faults.some((f) => f.ids.includes(id)) ? 'Oups ! Mes pieds sont hors du terrain.' : null;
  if (text) head(`bubble-${id}`, id, (k, x, y, z) => talk.add(k, x, y, z, { kind: 'bubble', tone: 'fault', text }));
}

function quizThought(s: Store) {
  const { q, answered } = s.quiz;
  if (s.mode !== 'quiz' || !q || answered) return;
  const text = q.phase === 'jeu' ? 'Je vais où ?' : 'Je me place où ?';
  if (hiddenId(s) === q.id) talk.add('thought', ...THOUGHT_SPOT, { kind: 'thought', text });
  else head('thought', q.id, (k, x, y, z) => talk.add(k, x, y, z, { kind: 'thought', text }));
}

/** "Pof !" when the serve is struck, "Smash !" on the attack, each for timing.burstHold seconds. */
function bursts(s: Store) {
  const plan = sim.action?.plan;
  if (!plan) return;
  const t = sim.actionT, hold = timing.burstHold * s.speed;
  plan.bursts.forEach((b, i) => {
    if (t < b.t || t > b.t + hold) return;
    talk.add(`burst-${i}`, b.at[0], b.at[1] + 0.6, b.at[2], {
      kind: 'burst', tone: b.kind === 'serve' ? 'white' : 'lime', text: b.text, angle: stickerAngle(i * 3 + 1),
    });
  });
}

/** Adds the players' words to this frame. */
export function TalkDriver() {
  useFrame(() => {
    const s = useStore.getState();
    bursts(s);
    if (s.playing || s.cam === 'joueur') return;
    findBubbles(s);
    quizThought(s);
  });
  return null;
}

/** Mounted last in the canvas: runs after everything else has spoken this frame. */
export function TalkFlush() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const canvas = useThree((s) => s.gl.domElement);
  useFrame(() => talk.flush(camera, size.width, size.height, canvas));
  return null;
}

/** Straight things (chips, hints) pop in and out with the bubble spring. */
function Pop({ children }: { children: ReactNode }) {
  return (
    <motion.span
      style={{ display: 'inline-block' }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
      transition={{ ...spring.pop, opacity: { duration: 0.1 } }}
    >
      {children}
    </motion.span>
  );
}

function TalkView({ item }: { item: TalkItem }) {
  const text = fr(item.text);
  switch (item.kind) {
    case 'sticker':
      return <Sticker tone={item.tone} icon={item.icon} angle={item.angle}>{text}</Sticker>;
    case 'chip':
      return <Pop><Chip tone={item.tone}>{text}</Chip></Pop>;
    case 'hint':
      return <Pop><Label tone="hint">{text}</Label></Pop>;
    case 'bubble':
      return <Bubble tone={item.tone}>{text}</Bubble>;
    case 'thought':
      return <Pop><Thought>{text}</Thought></Pop>;
    case 'burst':
      return <Burst tone={item.tone} angle={item.angle}>{text}</Burst>;
  }
}

const ALIGN: Record<TalkItem['kind'], string> = {
  sticker: 'center', chip: 'center', hint: 'center', burst: 'center', bubble: 'bubble', thought: 'thought',
};

/** The HTML layer over the canvas. Anchors are moved by talk.flush, never by React. */
export function TalkLayer() {
  const items = useTalk((s) => s.items);
  return (
    <div className="talk">
      <AnimatePresence>
        {items.map((item) => (
          <div key={item.key} ref={talk.anchor(item.key)} className="talk-anchor">
            <div className={`talk-align talk-align--${ALIGN[item.kind]}`} data-align={ALIGN[item.kind]}>
              <TalkView item={item} />
            </div>
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
