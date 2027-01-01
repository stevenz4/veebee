// veebee design system, "Acide funk": the single source of truth for the interface (CSS variables) and the
// 3D scene (three.js colours, toon shading, outlines). Change a value here, never in a component.
// Living reference: design.html. Rules for agents: .claude/skills/veebee-design/SKILL.md.

/** Base colours. Every other colour in the site points at one of these. */
export const palette = {
  /** Court, primary button, selection. */
  lime: '#D4F03A',
  /** 3 m zone: front of the court, both sides of the net. */
  front: '#A8CF2B',
  /** Text, outlines, respected rules (dotted). */
  ink: '#16171B',
  /** The only alert colour: faults and nothing else. */
  fault: '#E3142B',
  /** Panels, our jerseys, the legal zone. */
  white: '#FFFFFF',
  /** Page and scene background. */
  paper: '#F6F8EA',
  /** Free zone around the court. */
  floor: '#E7ECCF',
  /** Dot pattern on the floor and in headers. */
  dots: '#CBD3A6',
  /** Libero jersey, nothing else. */
  libero: '#8B5CF6',
  /** Setter jersey, nothing else. */
  setter: '#FF9A1F',
  /** Opponents: jersey and shorts. */
  opp: '#BAC391',
  oppShorts: '#8D9662',
  skin: '#F1C7A2',
} as const;

export type PaletteName = keyof typeof palette;

/** What each colour is for, as shown on the design page. */
export const paletteRoles: Record<PaletteName, string> = {
  lime: 'Terrain, bouton principal, sélection',
  front: 'Zone des 3 m, des deux côtés',
  ink: 'Texte, contours, règles respectées',
  fault: "La seule couleur d'alerte",
  white: 'Panneaux, maillots, zone autorisée',
  paper: 'Fond des pages et de la scène',
  floor: 'Autour du terrain',
  dots: 'Motif du sol et des en-têtes',
  libero: "Son maillot, rien d'autre",
  setter: "Maillot du passeur, rien d'autre",
  opp: 'Maillot des adversaires',
  oppShorts: 'Short des adversaires',
  skin: 'Peau des joueurs',
};

/** Interface roles: text and background pairs that pass WCAG contrast (see tokens.test.ts). */
export const ui = {
  page: palette.paper,
  panel: palette.white,
  text: palette.ink,
  accent: palette.lime,
  onAccent: palette.ink,
  ok: palette.lime,
  onOk: palette.ink,
  fault: palette.fault,
  onFault: palette.white,
  hint: palette.ink,
  onHint: palette.lime,
  /** The libero's number on his violet jersey, in the player list: large bold text only (WCAG 3:1). */
  libero: palette.libero,
  onLibero: palette.white,
  /** The setter's code on his orange jersey. */
  setter: palette.setter,
  onSetter: palette.ink,
} as const;

/** Fredoka for titles, labels and buttons; Space Grotesk for running text. Both are bundled (fontsource). */
export const font = {
  display: '"Fredoka", system-ui, sans-serif',
  body: '"Space Grotesk", system-ui, sans-serif',
  weight: { display: 700, label: 600, body: 400, strong: 700 },
  /** Eyebrows and small labels: uppercase, spaced. */
  labelTracking: '0.1em',
  /** px */
  size: { xs: 13, sm: 15, md: 18, lg: 24, xl: 30, xxl: 56, hero: 104 },
} as const;

/** Thick ink borders and hard offset shadows (never blurred): the sticker look of every surface. */
export const shape = {
  /** px */
  border: { thick: 3, thin: 2 },
  radius: { panel: 20, card: 16, button: 12, pill: 999 },
  /** Offset of the hard ink shadow, px: x = y. */
  shadow: { panel: 6, button: 4, chip: 3, small: 2 },
} as const;

/**
 * Labels name things and stay straight. Stickers comment and are always tilted, each with its own angle.
 * Hand out angles in this order so two neighbours never share one.
 */
export const sticker = {
  maxAngle: 8,
  angles: [-3, 4, -2, -8, 6, 2, -5, 3],
} as const;

export function stickerAngle(index: number): number {
  const { angles } = sticker;
  return angles[((index % angles.length) + angles.length) % angles.length];
}

/** Named springs for Motion (motion/react). Interface only: the 3D scene animates in useFrame. */
export const spring = {
  /** A sticker slapping on: fast, overshoots, settles on its tilt. */
  claque: { type: 'spring', stiffness: 700, damping: 17, mass: 0.8 },
  /** A bubble popping out of a player: softer bounce. */
  pop: { type: 'spring', stiffness: 420, damping: 21 },
  /** Panels and toasts sliding in: no bounce. */
  glisse: { type: 'spring', stiffness: 260, damping: 32 },
} as const;

export type SpringName = keyof typeof spring;

/** Seconds. */
export const timing = {
  /** How long the "Rotation !" announcement stays on screen. */
  announceHold: 1,
  /** How long an onomatopoeia stays on the court. */
  burstHold: 0.6,
  /** Delay between items appearing one after the other. */
  stagger: 0.06,
} as const;

/** Colours of the 3D scene. */
export const scene = {
  background: palette.paper,
  floor: palette.floor,
  floorDots: palette.dots,
  court: palette.lime,
  front: palette.front,
  courtLine: palette.ink,
  zoneNumber: 'rgba(22, 23, 27, 0.13)',
  team: palette.white,
  teamShorts: palette.ink,
  skin: palette.skin,
  libero: palette.libero,
  liberoShorts: palette.ink,
  setter: palette.setter,
  setterShorts: palette.ink,
  opp: palette.opp,
  oppShorts: palette.oppShorts,
  ruleOk: palette.ink,
  ruleFault: palette.fault,
  legalZone: palette.white,
  legalZoneOpacity: 0.75,
  focusRing: palette.white,
  /** Run arrows after the serve and the way back into the legal zone. */
  arrow: palette.ink,
  /** Where the quiz answer was clicked: inside the legal zone, too far, or a fault. */
  marker: { ok: palette.white, far: palette.ink, fault: palette.fault },
  blobShadow: palette.ink,
  netBand: palette.white,
  netMesh: palette.ink,
  /** Antenna bands: ink and white, red is kept for faults. */
  antenna: [palette.ink, palette.white],
  post: palette.ink,
  outline: palette.ink,
  ball: [palette.lime, palette.libero],
  label: { bg: palette.ink, text: palette.white, selectedBg: palette.lime, selectedText: palette.ink },
  okTag: { bg: palette.white, text: palette.ink },
  faultTag: { bg: palette.fault, text: palette.white },
  hintTag: { bg: palette.ink, text: palette.lime },
} as const;

/** How the 3D scene is drawn. */
export const render3d = {
  /** MeshToonMaterial with a 2-step gradient map: the shadow side sits at about 70 %. */
  toonSteps: [84, 255],
  /** Light intensities, multiplied by π (physical lights): the lit side shows the exact token colour. */
  ambient: 0.55,
  directional: 0.45,
  /** Ink outline around players, net and ball (inverted hull), metres. */
  outline: 0.04,
  /** Ink disc under each player, no cast shadows. */
  blobShadowOpacity: 0.2,
  /** A respected rule is a line of ink dots: radius and spacing as a share of the line width. */
  ruleDots: { radius: 0.85, gap: 3.2 },
  /** A broken rule is a thick red line on a wider ink line, metres. */
  faultLine: { width: 0.18, outline: 0.32 },
} as const;

/** CSS custom properties for the whole interface, prefixed --vb-. */
export function cssVariables(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [name, value] of Object.entries(palette)) vars[`--vb-${kebab(name)}`] = value;
  vars['--vb-font-display'] = font.display;
  vars['--vb-font-body'] = font.body;
  vars['--vb-label-tracking'] = font.labelTracking;
  vars['--vb-border'] = `${shape.border.thick}px solid ${palette.ink}`;
  vars['--vb-border-thin'] = `${shape.border.thin}px solid ${palette.ink}`;
  for (const [name, r] of Object.entries(shape.radius)) vars[`--vb-radius-${name}`] = `${r}px`;
  for (const [name, d] of Object.entries(shape.shadow)) vars[`--vb-shadow-${name}`] = `${d}px ${d}px 0 ${palette.ink}`;
  return vars;
}

/** Writes the CSS variables on the page root. Call once, before the first render. */
export function applyTokens(root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(cssVariables())) root.style.setProperty(name, value);
}

function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}
