// Corner map of the base positions: who owns which zone in this rotation, and so who stands next to whom.
// Always on screen, so nobody has to click to know their neighbours. The selected player and his
// neighbours stand out; the links between cells are the seven neighbour rules (FIVB 7.4).
import { PLAYERS, RELATIONS } from '../domain/data';
import { offCourt, zonesOnCourt } from '../domain/rules';
import { fr } from '../domain/texts';
import type { PlayerId, Zone } from '../domain/types';
import { hideFaults } from '../state/derive';
import { useStore, type AppState } from '../state/store';
import { talk } from '../scene/talk';

/** Zones as seen from our camp, net on top: front row 4 3 2, back row 5 6 1. */
const GRID: Zone[] = [4, 3, 2, 5, 6, 1];
const CELL: Record<Zone, [number, number]> = { 4: [0, 0], 3: [1, 0], 2: [2, 0], 5: [0, 1], 6: [1, 1], 1: [2, 1] };
/** Centre of a cell, in % of the court box. */
const at = (z: Zone) => [((CELL[z][0] + 0.5) / 3) * 100, ((CELL[z][1] + 0.5) / 2) * 100];

/** The map would give the quiz answer away until it is answered. */
export const baseMapVisible = (s: AppState) => s.basemap && !(s.mode === 'quiz' && !s.quiz.answered);

export function BaseMap() {
  const s = useStore();
  if (!baseMapVisible(s)) return null;
  const { rot, sit } = s, zm = zonesOnCourt(rot, sit);
  const sel = s.mode === 'quiz' ? s.quiz.q?.id ?? null : s.sel;
  const selZone = GRID.find((z) => zm[z] === sel) ?? null;
  const near = new Set<Zone>();
  if (selZone) for (const r of RELATIONS) if (r.a === selZone) near.add(r.b); else if (r.b === selZone) near.add(r.a);
  const clickable = !hideFaults(s) && s.mode !== 'quiz';
  const bench = PLAYERS[offCourt(rot, sit)].code;
  const server = sit === 'sert' ? PLAYERS[zm[1]].code : null;

  return (
    <figure className="basemap" id="basemap" ref={talk.avoid('basemap')} aria-label={fr(`Positions de base, ${rot}`)}>
      <figcaption className="vb-eyebrow">Positions de base · {rot}</figcaption>
      <div className="basemap-court">
        <svg className="basemap-links" aria-hidden="true">
          {RELATIONS.map((r) => {
            const [x1, y1] = at(r.a), [x2, y2] = at(r.b);
            const on = selZone !== null && (r.a === selZone || r.b === selZone);
            return <line key={`${r.a}${r.b}`} className={on ? 'on' : ''} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`} />;
          })}
        </svg>
        {GRID.map((z) => {
          const id: PlayerId = zm[z], p = PLAYERS[id];
          const state = z === selZone ? ' sel' : selZone && !near.has(z) ? ' far' : '';
          const [col, row] = CELL[z];
          const style = { gridColumn: col + 1, gridRow: row + 1 };
          const body = (
            <>
              <small>{z}</small>
              {id === 'L' && <i className="basemap-dot libero" aria-hidden="true" />}
              {id === 'P' && <i className="basemap-dot setter" aria-hidden="true" />}
              {p.code}
            </>
          );
          return clickable ? (
            <button key={z} type="button" className={`basemap-p${state}`} style={style} aria-pressed={z === selZone} aria-label={fr(`Zone ${z} : ${p.nom}`)} onClick={() => s.select(id)}>{body}</button>
          ) : (
            <span key={z} className={`basemap-p${state}`} style={style}>{body}</span>
          );
        })}
      </div>
      <p className="basemap-foot">{fr(server ? `${server} sert · banc : ${bench}` : `Banc : ${bench}`)}</p>
    </figure>
  );
}
