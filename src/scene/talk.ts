// "The court talks": stickers, bubbles and bursts are HTML over the canvas, anchored to 3D points.
// Each frame the scene adds what it wants to say (talk.add), then TalkFlush hands React the list
// only when it changed, and moves every anchor to its point projected on screen. Positions never go
// through React, so text stays sharp and readable by screen readers without re-rendering each frame.
import { Vector3, type Camera } from 'three';
import { create } from 'zustand';
import type { IconName } from '../design/ui';

export type TalkContent =
  /** A comment, always tilted: a broken rule, a bound at fault. */
  | { kind: 'sticker'; tone: 'fault' | 'ok' | 'neutral'; icon?: IconName; text: string; angle: number }
  /** A respected bound: a state, straight. */
  | { kind: 'chip'; tone: 'ok' | 'neutral'; text: string }
  /** A hint on the court, straight: "Recule de 1,2 m". */
  | { kind: 'hint'; text: string }
  /** A player explains his place; red when he is at fault. Anchored over his head. */
  | { kind: 'bubble'; tone: 'player' | 'fault'; text: string }
  /** The quiz question, over the player whose place is asked. */
  | { kind: 'thought'; text: string }
  /** An onomatopoeia during the played action. */
  | { kind: 'burst'; tone: 'lime' | 'white'; text: string; angle: number };

export type TalkItem = TalkContent & { key: string };

const frame: TalkItem[] = [];
/** Last anchor of every key, kept after it leaves so its exit animation stays in place. */
const anchors = new Map<string, Vector3>();
const elements = new Map<string, HTMLElement>();
/** HUD boxes over the stage that the court's words must not cover. */
const obstacles = new Map<string, HTMLElement>();
let signature = '';

/** What React renders over the court. */
export const useTalk = create<{ items: TalkItem[] }>(() => ({ items: [] }));

export const talk = {
  /** Start of a frame: forget what was said last frame. */
  begin() {
    frame.length = 0;
  },
  add(key: string, x: number, y: number, z: number, content: TalkContent) {
    frame.push({ key, ...content });
    const a = anchors.get(key);
    if (a) a.set(x, y, z);
    else anchors.set(key, new Vector3(x, y, z));
  },
  /** End of a frame: publish the list if it changed, then place every anchor on screen. */
  flush(camera: Camera, width: number, height: number, canvas?: HTMLElement) {
    const sig = JSON.stringify(frame);
    if (sig !== signature) {
      signature = sig;
      useTalk.setState({ items: frame.slice() });
    }
    const k = width < SMALL ? SMALL_SCALE : 1;
    placed.length = 0;
    if (canvas && obstacles.size) {
      const o = canvas.getBoundingClientRect();
      for (const el of obstacles.values()) {
        const r = el.getBoundingClientRect();
        placed.push({ l: r.left - o.left - GAP, t: r.top - o.top - GAP, r: r.right - o.left + GAP, b: r.bottom - o.top + GAP });
      }
    }
    // This frame's items first, in the order they were said: the first ones keep their spot.
    const keys = [...frame.map((i) => i.key), ...[...elements.keys()].filter((key) => !frame.some((i) => i.key === key))];
    for (const key of keys) {
      const el = elements.get(key), a = anchors.get(key);
      if (!el || !a) continue;
      v.copy(a).project(camera);
      if (v.z > 1) {
        el.style.visibility = 'hidden';
        continue;
      }
      const [x, y] = place(el, ((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height, k, width, height);
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${k})`;
      el.style.visibility = 'visible';
    }
  },
  /** Ref callback for a HUD box that the court's words stay off. */
  avoid: (key: string) => (el: HTMLElement | null) => {
    if (el) obstacles.set(key, el);
    else obstacles.delete(key);
  },
  /** Ref callback for the element that follows the anchor `key`. */
  anchor: (key: string) => (el: HTMLElement | null) => {
    if (el) elements.set(key, el);
    else elements.delete(key);
  },
};

const v = new Vector3();

/** Narrow stages draw the court's words smaller. */
const SMALL = 600, SMALL_SCALE = 0.78;
/** Room kept free for the HUD: chips on top, the caption at the bottom, px. */
const MARGIN = { top: 58, bottom: 66, side: 8 };
/** Air between two items pushed apart, px. */
const GAP = 4;

/** Where the box sits relative to its anchor, by alignment (matches .talk-align--* in styles.css). */
function offset(align: string | undefined, w: number, h: number): [number, number] {
  if (align === 'bubble') return [-24, -h - 22];
  if (align === 'thought') return [-27, -h - 34];
  return [-w / 2, -h / 2];
}

const placed: { l: number; t: number; r: number; b: number }[] = [];

/**
 * Keep an item inside the stage, clear of the HUD, and off the items already placed this frame:
 * an overlap pushes it up or down, whichever way it already leans. Returns the anchor to use.
 */
function place(el: HTMLElement, x: number, y: number, k: number, width: number, height: number): [number, number] {
  const box = el.firstElementChild as HTMLElement | null;
  if (!box) return [x, y];
  const w = box.offsetWidth * k, h = box.offsetHeight * k;
  const [ox, oy] = offset(box.dataset.align, w / k, h / k).map((o) => o * k);
  let l = Math.min(Math.max(x + ox, MARGIN.side), width - MARGIN.side - w);
  let t = Math.min(Math.max(y + oy, MARGIN.top), height - MARGIN.bottom - h);
  for (let n = 0; n < 6; n++) {
    const hit = placed.find((p) => l < p.r && l + w > p.l && t < p.b && t + h > p.t);
    if (!hit) break;
    t = t + h / 2 < (hit.t + hit.b) / 2 ? hit.t - h - GAP : hit.b + GAP;
  }
  l = Math.min(Math.max(l, MARGIN.side), width - MARGIN.side - w);
  placed.push({ l, t, r: l + w, b: t + h });
  return [l - ox, t - oy];
}
