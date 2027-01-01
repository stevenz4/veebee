import { useEffect } from 'react';
import { loadFonts } from './scene/env';
import { Stage } from './scene/Stage';
import { useStore } from './state/store';
import { Hud } from './ui/Hud';
import { SideResizer, useSideWidth } from './ui/SideResizer';
import { DisplayPanel, FaultsPanel, InfoPanel, QuizPanel, RotationPanel, TopBar } from './ui/Panels';

/** ← → change rotation, Space plays the rally or pauses it, 1 2 switch cameras. */
function onKey(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName ?? '';
  if (/INPUT|TEXTAREA|SELECT/.test(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
  const s = useStore.getState();
  const canTurn = s.mode === 'rotations' || (s.mode === 'libre' && s.sub !== 'find');
  if (e.key === 'ArrowRight' && canTurn) { s.turn(1); e.preventDefault(); }
  else if (e.key === 'ArrowLeft' && canTurn) { s.turn(-1); e.preventDefault(); }
  else if (e.key === ' ' && s.mode === 'rotations' && tag !== 'BUTTON') {
    if (s.playing) s.togglePause();
    else s.playAction();
    e.preventDefault();
  }
  else if (e.key === '1') s.setCam('tribune');
  else if (e.key === '2') s.setCam('dessus');
}

export function App() {
  const side = useSideWidth();
  useEffect(() => {
    useStore.getState().boot();
    loadFonts();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="app vb">
      <TopBar />
      <main className="layout" style={side.style}>
        <section className="stage-wrap" aria-label="Terrain en 3D">
          <Stage />
          <Hud />
        </section>
        <aside className="side">
          <RotationPanel />
          <FaultsPanel />
          <QuizPanel />
          <InfoPanel />
          <DisplayPanel />
        </aside>
        <SideResizer w={side.w} setW={side.setW} />
      </main>
    </div>
  );
}
