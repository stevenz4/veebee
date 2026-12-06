// The scene draws text on canvases: redraw it once the bundled web fonts are in.
import { create } from 'zustand';
import { FONT } from './draw';

/** Bumped once the web fonts are in, so canvas text gets redrawn with them. */
export const useFonts = create<{ epoch: number }>(() => ({ epoch: 0 }));

export function loadFonts() {
  if (!document.fonts?.load) return;
  Promise.all([document.fonts.load(`700 44px ${FONT}`), document.fonts.load(`700 230px ${FONT}`)])
    .then(() => useFonts.setState((s) => ({ epoch: s.epoch + 1 })))
    .catch(() => {});
}
