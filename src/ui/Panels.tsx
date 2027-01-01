// The sidebar: rotation controls, the two fault exercises, the quiz, rotation notes and display options.
import { INFO, ORDER, PLAYERS } from '../domain/data';
import { questionHint, questionText, questionTitle, type QuizType } from '../domain/quiz';
import { boundText, isFront, legalBox, offCourt, zoneOf, zonesOnCourt } from '../domain/rules';
import { ROLE_LABEL, SIT_LABEL, destText, fr } from '../domain/texts';
import type { Phase, PlayerId, Role, Situation, Zone } from '../domain/types';
import { displayPositions, formationCheck, guideFocus, hideFaults } from '../state/derive';
import { useStore, type AppState, type Mode, type Sub } from '../state/store';
import { stickerAngle } from '../design/tokens';
import { Button, Sticker } from '../design/ui';
import { Feedback, Panel, Score, Seg, toneOf, type Tone } from './common';

const ROLES: Role[] = ['passeur', 'r4', 'central', 'pointu', 'libero'];
const MODES: [Mode, string][] = [['rotations', 'Rotations'], ['libre', 'Fautes'], ['quiz', 'Quiz']];

export function TopBar() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <h1>Rotations Volley 3D</h1>
          <p className="vb-eyebrow">Système 5-1 avec libéro · règles FIVB</p>
        </div>
      </div>
      <nav className="modes" role="tablist" aria-label="Mode">
        {MODES.map(([m, label]) => (
          <button key={m} type="button" role="tab" id={`tab-${m}`} aria-selected={mode === m} onClick={() => setMode(m)}>{label}</button>
        ))}
      </nav>
    </header>
  );
}

export function RotationPanel() {
  const s = useStore();
  if (s.mode === 'quiz' || (s.mode === 'libre' && s.sub === 'find')) return null;
  return (
    <Panel id="panel-rot">
      <div className="field">
        <div className="field-head">
          <span className="vb-eyebrow">Rotation</span>
          <Button size="small" id="btn-turn" icon="arrow" title="Passer à la position suivante (flèche droite)" onClick={() => s.turn(1)}>Prochaine position</Button>
        </div>
        <div className="rotstrip" id="rotstrip">
          {ORDER.map((rot, i) => (
            <button key={rot} type="button" id={`rot-${rot}`} aria-pressed={s.rot === rot} aria-label={`Rotation ${i + 1}, passeur en zone ${rot.slice(1)}`} onClick={() => s.setRot(rot)}>
              <b>{rot}</b>
              <small>rot. {i + 1}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span className="vb-eyebrow">Situation</span>
        <Seg<Situation> id="seg-sit" label="Situation" value={s.sit} onChange={s.setSit} options={[
          { value: 'recoit', label: 'Réception', id: 'sit-recoit' },
          { value: 'sert', label: 'Service', id: 'sit-sert' },
        ]} />
      </div>
      {s.mode === 'rotations' && (
        <div className="field" id="field-phase">
          <span className="vb-eyebrow">Moment</span>
          <Seg<Phase> id="seg-phase" label="Moment" value={s.phase} onChange={s.setPhase} options={[
            { value: 'service', label: 'Au service', id: 'ph-service' },
            { value: 'jeu', label: 'En jeu', id: 'ph-jeu' },
          ]} />
          <div className="btnrow">
            {s.playing ? (
              <>
                <Button variant="primary" className="grow" id="btn-pause" icon={s.paused ? 'play' : undefined} onClick={s.togglePause}>
                  {s.paused ? 'Reprendre' : 'Pause'}
                </Button>
                <Button id="btn-play" onClick={() => s.stopAction()}>Arrêter</Button>
              </>
            ) : (
              <Button variant="primary" className="grow" id="btn-play" icon="play" disabled={!s.ready} onClick={s.playAction}>
                {s.phase === 'jeu' ? 'Rejouer' : 'Jouer'}
              </Button>
            )}
            <Button id="btn-speed" title="Vitesse de l'animation" onClick={s.toggleSpeed}>
              Vitesse {s.speed === 1 ? '1×' : '0,5×'}
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
}

function findFeedback(s: AppState): { tone: Tone; title: string; lines: string[] } | null {
  const { fq } = s, sc = fq.sc;
  if (!sc) return null;
  if (fq.fixed) return { tone: 'ok', title: 'Corrigé', lines: ['Placement réglementaire : chaque joueur respecte ses voisins.'] };
  if (fq.found) {
    return {
      tone: 'ok', title: fq.tries === 1 ? 'Trouvé du premier coup' : 'Trouvé',
      lines: [sc.msg, `${PLAYERS[sc.moved].code} a franchi la ligne. Glisse-le dans sa zone blanche pour corriger.`],
    };
  }
  if (fq.probe) {
    return {
      tone: 'near', title: 'Pas lui',
      lines: [`${PLAYERS[fq.probe].code} respecte ses voisins : il est bien dans sa zone blanche.`, 'Cherche encore : une seule paire de joueurs est en faute.'],
    };
  }
  return null;
}

export function FaultsPanel() {
  const s = useStore();
  if (s.mode !== 'libre') return null;
  const { fq } = s, find = s.sub === 'find';
  const fb = find ? findFeedback(s) : null;
  const faults = find ? [] : formationCheck(s).faults;
  return (
    <Panel id="panel-libre">
      <Seg<Sub> id="seg-sub" label="Exercice" value={s.sub} onChange={s.setSub} options={[
        { value: 'find', label: 'Trouve la faute', id: 'sub-find' },
        { value: 'sandbox', label: 'Bac à sable', id: 'sub-sandbox' },
      ]} />
      {find ? (
        <div className="field" id="find-box">
          <div className="qcard">
            <span className="vb-eyebrow" id="f-eyebrow">Situation {fq.n}</span>
            <h3 id="f-title" className="vb-marker">{fq.sc ? fr(`${fq.sc.rot} · ${SIT_LABEL[fq.sc.sit]}`) : ''}</h3>
            <p>Une faute de position s'est glissée au moment du service. Clique sur un des deux joueurs en faute.</p>
          </div>
          {fb && <Feedback id="f-feedback" {...fb} streak={fq.found && fq.tries === 1 ? fq.streak : 0} />}
          <Score items={[['Série', fq.streak], ['Record', fq.best], ['Du 1er coup', `${fq.ok}/${fq.total}`]]} />
        </div>
      ) : (
        <div className="field" id="sandbox-box">
          <p className="muted">Glisse les joueurs. Gauche et droite se lisent face au filet, depuis ton camp.</p>
          <ul className="faults" id="fault-list">
            {faults.length
              ? faults.map((f) => <li key={f.msg}>{fr(f.msg)}</li>)
              : <li className="ok">{fr('Aucune faute : ce placement est réglementaire.')}</li>}
          </ul>
        </div>
      )}
      <div className="btnrow">
        {(!find || fq.found) && <Button id="btn-reset" onClick={s.resetLibre}>Remettre le placement type</Button>}
        {find && <Button variant={fq.found ? 'primary' : 'secondary'} className="grow" id="btn-fnext" onClick={s.newFault}>Nouvelle situation</Button>}
      </div>
    </Panel>
  );
}

export function QuizPanel() {
  const s = useStore();
  if (s.mode !== 'quiz') return null;
  const qz = s.quiz, q = qz.q;
  return (
    <Panel id="panel-quiz">
      <div className="field">
        <span className="vb-eyebrow">Ton poste</span>
        <div className="chips" id="quiz-roles">
          {ROLES.map((r) => (
            <button key={r} type="button" id={`role-${r}`} aria-pressed={qz.role === r} onClick={() => s.setRole(r)}>{ROLE_LABEL[r]}</button>
          ))}
        </div>
      </div>
      <div className="field">
        <span className="vb-eyebrow">Questions</span>
        <Seg<QuizType> id="seg-qtype" label="Type de questions" value={qz.type} onChange={s.setQuizType} options={[
          { value: 'service', label: 'Au service', id: 'qt-service' },
          { value: 'jeu', label: 'En jeu', id: 'qt-jeu' },
          { value: 'mix', label: 'Mélange', id: 'qt-mix' },
        ]} />
      </div>
      {q && (
        <div className="qcard">
          <span className="vb-eyebrow" id="q-eyebrow">Question {qz.n}</span>
          <h3 id="q-title">{fr(questionTitle(q))}</h3>
          <p id="q-text">{fr(questionText(q))}</p>
          {qz.hint && <p className="hint" id="q-hint">{fr(questionHint(q))}</p>}
        </div>
      )}
      {qz.answered && qz.res && <Feedback id="q-feedback" tone={toneOf(qz.res.level)} title={qz.res.title} lines={qz.res.lines} streak={qz.streak} />}
      <div className="btnrow">
        <Button id="btn-hint" disabled={qz.answered || qz.hint} onClick={s.showHint}>Indice</Button>
        <Button id="btn-reveal" disabled={qz.answered} onClick={s.reveal}>Voir la réponse</Button>
        <Button variant={qz.answered ? 'primary' : 'secondary'} className="grow" id="btn-next" onClick={s.newQuestion}>Question suivante</Button>
      </div>
      <Score items={[['Série', qz.streak], ['Record', qz.best], ['Réussite', `${qz.ok}/${qz.total}`]]} />
    </Panel>
  );
}

/** The white zone of the focused player: where he may stand, drawn by his neighbours. */
function Neighbors({ s }: { s: AppState }) {
  const id = guideFocus(s);
  if (!id || s.mode === 'quiz') return null;
  const pos = displayPositions(s);
  const box = legalBox(s.rot, s.sit, id, (k) => pos[k]);
  if (!box) return null;
  const { code } = PLAYERS[id];
  const rows = box.server
    ? [{ t: 'Derrière la ligne de fond, entre les lignes de côté', ok: box.inCourt }]
    : [...box.bounds.map((b) => ({ t: boundText(b, true), ok: b.ok })), ...(box.inCourt ? [] : [{ t: 'Les pieds dans le terrain', ok: false }])];
  return (
    <div className="field nb" id="nb-field">
      <span className="vb-eyebrow" id="nb-title">{fr(box.server ? `${code} sert` : `La zone blanche de ${code}`)}</span>
      <ul className="faults" id="nb-list">
        {rows.map((r) => <li key={r.t} className={r.ok ? 'ok' : ''}>{fr(r.t + (r.ok ? '' : ' : faute'))}</li>)}
      </ul>
    </div>
  );
}

/** The libero and the setter keep their jersey colour everywhere they are named. */
const tint = (id: PlayerId) => (id === 'L' ? 'libero' : id === 'P' ? 'setter' : '');

/** A front-row setter may block and attack the second ball; a back-row setter may not. */
function SetterNote({ front }: { front: boolean }) {
  return (
    <div className="setter-note" id="setter-note">
      <span className="setter-tag">{front ? 'Passeur avant' : 'Passeur arrière'}</span>
      <p>{fr(front
        ? 'Il peut contrer et attaquer la deuxième balle. Devant, il ne reste que deux attaquants.'
        : "Il peut sauter pour faire la passe, mais pas contrer, ni attaquer une balle plus haute que le filet depuis la zone avant. Devant, trois attaquants.")}</p>
    </div>
  );
}

export function InfoPanel() {
  const s = useStore();
  if (s.mode === 'quiz') return null;
  const { rot, sit } = s, info = INFO[rot], zm = zonesOnCourt(rot, sit);
  const bad = new Set<PlayerId>();
  if (s.mode === 'libre' && !hideFaults(s)) for (const f of formationCheck(s).faults) f.ids.forEach((id) => bad.add(id));
  const bench = offCourt(rot, sit);
  const order: PlayerId[] = [...([4, 3, 2, 5, 6, 1] as Zone[]).map((z) => zm[z]), bench];
  const line = (label: string, zs: Zone[]) => (
    <div className="line">
      <span className="vb-eyebrow">{label}</span>
      <span className="line-codes">{zs.map((z) => <b key={z} className={tint(zm[z])}>{PLAYERS[zm[z]].code}</b>)}</span>
    </div>
  );
  return (
    <Panel id="panel-info">
      <h2 className="info-title" id="rot-title"><span className="vb-marker">{rot}</span> · {info.titre}</h2>
      <div className="lines" id="rot-front" aria-label="Placement des joueurs">
        {line('Avant', [4, 3, 2])}
        {line('Arrière', [5, 6, 1])}
      </div>
      <SetterNote front={isFront(zoneOf(zm, 'P'))} />
      <Neighbors s={s} />
      <ul className="plist" id="plist">
        {order.map((id) => {
          const p = PLAYERS[id];
          return (
            <li key={id}>
              <button type="button" className={`prow${id === bench ? ' off' : ''}${bad.has(id) ? ' bad' : ''}`} aria-pressed={s.sel === id} onClick={() => s.select(id)}>
                <span className={`jersey ${tint(id)}`}>{p.code}</span>
                <span className="pmain">
                  <span className="pname">{p.nom}</span>
                  <span className="pdest">{fr(destText(rot, sit, id))}</span>
                </span>
                {id === bench && <Sticker angle={stickerAngle(2)}>Banc</Sticker>}
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="toggle" htmlFor={id}>
      <span>{label}</span>
      <input type="checkbox" id={id} checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function DisplayPanel() {
  const rules = useStore((s) => s.rules), zones = useStore((s) => s.zones), arrows = useStore((s) => s.arrows);
  const basemap = useStore((s) => s.basemap);
  const setToggle = useStore((s) => s.setToggle);
  return (
    <Panel id="panel-display">
      <span className="vb-eyebrow">Affichage</span>
      <Toggle id="tg-rules" label="Règles de position (7 voisinages)" checked={rules} onChange={(on) => setToggle('rules', on)} />
      <Toggle id="tg-zones" label="Numéros de zone" checked={zones} onChange={(on) => setToggle('zones', on)} />
      <Toggle id="tg-arrows" label="Trajets après le service" checked={arrows} onChange={(on) => setToggle('arrows', on)} />
      <Toggle id="tg-basemap" label="Positions de base (mini-carte)" checked={basemap} onChange={(on) => setToggle('basemap', on)} />
      <div className="legend">
        <span><i className="sw sw-team" />Ton équipe</span>
        <span><i className="sw sw-libero" />Libéro</span>
        <span><i className="sw sw-setter" />Passeur</span>
        <span><i className="sw sw-opp" />Adversaires</span>
        <span><i className="sw sw-ok" />Règle respectée</span>
        <span><i className="sw sw-fault" />Faute</span>
        <span><i className="sw sw-box" />Zone autorisée</span>
      </div>
      <p className="kbd">{fr("Clavier : ← → positions · Espace jouer ou pause · 1 2 caméras")}</p>
    </Panel>
  );
}
