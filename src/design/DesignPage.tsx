// design.html: the living reference of the design system. Every token and component shows here.
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { palette, paletteRoles, spring, stickerAngle, timing, type PaletteName, type SpringName } from './tokens';
import { Bubble, Burst, Button, Chip, Label, RotationAnnouncement, Segmented, Sticker, Thought } from './ui';

const COURT_TARGET = `${import.meta.env.BASE_URL}design/court-target.png`;
const ROTATIONS = ['P1', 'P6', 'P5', 'P4', 'P3', 'P2'] as const;
const SITUATIONS = [
  { value: 'recoit', label: 'Réception' },
  { value: 'sert', label: 'Service' },
] as const;
const SPRING_USES: Record<SpringName, string> = {
  claque: 'Stickers et onomatopées',
  pop: 'Bulles',
  glisse: 'Panneaux et messages',
};

export function DesignPage() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="vb dp">
        <Hero />
        <Palette />
        <Typography />
        <Components />
        <Stickers />
        <Bubbles />
        <Springs />
        <Announcement />
        <Scene />
        <footer className="vb-small">
          Source : <code className="dp-mono">src/design/tokens.ts</code> · composants : <code className="dp-mono">src/design/ui/</code> ·
          règles pour Claude : <code className="dp-mono">.claude/skills/veebee-design/SKILL.md</code>
        </footer>
      </main>
    </MotionConfig>
  );
}

function Hero() {
  return (
    <header className="vb-panel vb-dots dp-hero">
      <div className="dp-stack">
        <div className="dp-row dp-row--tight">
          <p className="vb-eyebrow">veebee · design system</p>
          <Sticker angle={-3}>Plein soleil × Acide</Sticker>
        </div>
        <h1 className="vb-hero">Acide funk</h1>
        <p className="vb-text dp-measure">
          L'esprit des jeux de glisse en cel-shading : citron vert, papier, encre noire, des pois et des stickers.
        </p>
      </div>
      <div className="dp-row dp-row--tight dp-tags">
        <Chip>Ensoleillé</Chip>
        <Chip>Contrasté</Chip>
        <Chip>Peu de détails</Chip>
        <Chip>Rétro cartoon</Chip>
      </div>
    </header>
  );
}

function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="dp-section">
      <div className="dp-row dp-row--between">
        <h2 className="vb-h2">
          <span className="vb-marker">{title}</span>
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Palette() {
  return (
    <Section title="Palette">
      <div className="dp-grid">
        {(Object.keys(palette) as PaletteName[]).map((name) => (
          <div key={name} className="dp-swatch">
            <div
              className={`dp-swatch__color${name === 'dots' ? ' dp-swatch__color--dots' : ''}`}
              style={{ backgroundColor: name === 'dots' ? palette.floor : palette[name] }}
            />
            <div className="dp-swatch__body">
              <p className="vb-h3">{name}</p>
              <p className="vb-small">{paletteRoles[name]}</p>
              <p className="vb-small dp-strong">{palette[name]}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Typography() {
  return (
    <Section title="Typo">
      <div className="vb-panel dp-card">
        <p className="vb-small dp-strong">Titres · Fredoka Bold</p>
        <p className="vb-h1">P1 · Réception</p>
        <p className="vb-small dp-strong">Texte · Space Grotesk</p>
        <p className="vb-text">Le passeur part du fond à droite, caché derrière le libéro, et file au filet dès la frappe du serveur.</p>
        <p className="vb-small dp-strong">Étiquettes · Fredoka SemiBold, capitales</p>
        <p className="vb-eyebrow">Rotation 1 sur 6 · Réception</p>
      </div>
    </Section>
  );
}

function Components() {
  const [situation, setSituation] = useState<(typeof SITUATIONS)[number]['value']>('recoit');
  const [rotation, setRotation] = useState(0);
  return (
    <Section title="Composants">
      <div className="dp-two">
        <div className="vb-panel dp-card">
          <p className="vb-eyebrow">Boutons</p>
          <div className="dp-row">
            <Button variant="primary" icon="play">
              Jouer
            </Button>
            <Button>Prochaine position</Button>
          </div>
          <p className="vb-eyebrow">Choix</p>
          <Segmented label="Situation" options={SITUATIONS} value={situation} onChange={setSituation} />
          <div className="dp-rotations" role="group" aria-label="Rotation">
            {ROTATIONS.map((r, i) => (
              <button key={r} type="button" className="dp-rot" aria-pressed={i === rotation} onClick={() => setRotation(i)}>
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="vb-panel dp-card">
          <p className="vb-eyebrow">États</p>
          <div className="dp-row dp-row--tight">
            <Chip tone="ok">Placement réglementaire</Chip>
            <Chip tone="fault">1 faute de position</Chip>
            <Chip>P1 · Réception · Au service</Chip>
          </div>
          <p className="vb-eyebrow">Étiquettes du terrain : toujours droites</p>
          <div className="dp-row dp-row--tight">
            <Label>{'R4·1  Z2'}</Label>
            <Label tone="selected">{'P  Z1'}</Label>
            <Label tone="hint">Recule de 1,2 m</Label>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Replay({ onClick }: { onClick: () => void }) {
  return (
    <Button size="small" icon="arrow" onClick={onClick}>
      Rejouer
    </Button>
  );
}

function Stickers() {
  const [run, setRun] = useState(0);
  const items = [
    { tone: 'fault', icon: 'alert', text: 'P devant R4·1' },
    { tone: 'ok', icon: 'check', text: 'Bien vu !' },
    { tone: 'neutral', icon: 'arrow', text: 'Vise la zone blanche' },
    { tone: 'ok', round: true, text: '+1' },
    { tone: 'new', text: 'Nouveau' },
    { tone: 'neutral', text: 'Série ×3' },
  ] as const;
  return (
    <Section title="Stickers" action={<Replay onClick={() => setRun((n) => n + 1)} />}>
      <div className="vb-panel dp-card">
        <div key={run} className="dp-row dp-row--stickers">
          {items.map((s, i) => (
            <Sticker
              key={s.text}
              tone={s.tone}
              icon={'icon' in s ? s.icon : undefined}
              round={'round' in s}
              angle={stickerAngle(i)}
              delay={i * timing.stagger}
            >
              {s.text}
            </Sticker>
          ))}
        </div>
        <p className="vb-small">
          Les étiquettes nomment : elles restent droites. Les stickers commentent : ils penchent, chacun avec son angle, entre −8° et +8°.
        </p>
      </div>
    </Section>
  );
}

function Bubbles() {
  const [run, setRun] = useState(0);
  return (
    <Section title="Bulles" action={<Replay onClick={() => setRun((n) => n + 1)} />}>
      <div key={run} className="vb-panel dp-card dp-bubbles">
        <figure className="dp-figure">
          <Bubble>Je reste derrière R4·1 !</Bubble>
          <figcaption className="vb-small">Bulle de joueur : il dit où il doit être.</figcaption>
        </figure>
        <figure className="dp-figure">
          <Bubble tone="fault" delay={0.08}>
            Oups ! Je suis devant R4·1.
          </Bubble>
          <figcaption className="vb-small">Bulle de faute : il avoue ce qui cloche.</figcaption>
        </figure>
        <figure className="dp-figure">
          <Thought delay={0.16}>Je me place où ?</Thought>
          <figcaption className="vb-small">Bulle de pensée : la question du quiz.</figcaption>
        </figure>
        <figure className="dp-figure">
          <Burst angle={8} tone="white" delay={0.24}>
            Pof !
          </Burst>
          <figcaption className="vb-small">Onomatopée blanche : le service.</figcaption>
        </figure>
        <figure className="dp-figure">
          <Burst angle={-6} delay={0.32}>
            Smash !
          </Burst>
          <figcaption className="vb-small">Onomatopée citron : l'attaque.</figcaption>
        </figure>
      </div>
    </Section>
  );
}

function Springs() {
  // Starts true so each puck crosses its track once when the page opens.
  const [flip, setFlip] = useState(true);
  return (
    <Section title="Ressorts" action={<Replay onClick={() => setFlip((f) => !f)} />}>
      <div className="vb-panel dp-card">
        {(Object.keys(spring) as SpringName[]).map((name) => (
          <div key={name} className="dp-spring">
            <div className="dp-spring__label">
              <p className="vb-h3">{name}</p>
              <p className="vb-small">{SPRING_USES[name]}</p>
            </div>
            <div className="dp-track">
              <div className="dp-lane">
                <motion.span
                  className="dp-puck"
                  initial={{ left: '0%' }}
                  animate={{ left: flip ? '100%' : '0%' }}
                  transition={spring[name]}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Announcement() {
  const [turn, setTurn] = useState(0);
  const [shown, setShown] = useState<string | null>(null);
  const hide = useRef<number | undefined>(undefined);
  function rotate() {
    const next = turn + 1;
    setTurn(next);
    setShown(ROTATIONS[next % ROTATIONS.length]);
    window.clearTimeout(hide.current);
    hide.current = window.setTimeout(() => setShown(null), (timing.announceHold + 0.3) * 1000);
  }
  return (
    <Section
      title="Annonce de rotation"
      action={
        <Button size="small" variant="primary" onClick={rotate}>
          Prochaine position
        </Button>
      }
    >
      <div className="dp-stage dp-stage--demo">
        <img src={COURT_TARGET} alt="Le terrain en 3D dans le style Acide funk" />
        <AnimatePresence>{shown && <RotationAnnouncement key={turn} rotation={shown} />}</AnimatePresence>
      </div>
    </Section>
  );
}

function Scene() {
  const rules = [
    ['Cel-shading, 2 tons', 'Couleur pleine côté soleil, une seule ombre à 70 %. Aucune texture, aucun dégradé.'],
    ['Contours noirs épais', "4 cm d'encre noire autour des joueurs, du filet et du ballon."],
    ['Le terrain', 'Citron vert, zone des 3 m plus foncée, des pois tout autour. Le terrain reste lisse pour que les règles se lisent.'],
    ['Pointillé ou rouge', 'Règle respectée : pointillés noirs. Faute : trait rouge épais cerné de noir, et un sticker. Zone autorisée en blanc.'],
  ] as const;
  return (
    <Section title="Règles de la 3D">
      <div className="dp-grid dp-grid--wide">
        {rules.map(([title, text]) => (
          <div key={title} className="vb-panel dp-card dp-card--flat">
            <h3 className="vb-h3">{title}</h3>
            <p className="vb-small">{text}</p>
          </div>
        ))}
      </div>
      <figure className="dp-figure">
        <div className="dp-stage">
          <img src={COURT_TARGET} alt="Rendu cible : terrain citron vert, zone des 3 m plus foncée, règles en pointillés, faute en rouge" />
        </div>
        <figcaption className="vb-small">Rendu cible de la 3D, appliqué sur le site : stickers, bulles et onomatopées sont du HTML ancré à un point du terrain.</figcaption>
      </figure>
    </Section>
  );
}
