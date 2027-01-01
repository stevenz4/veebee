---
name: veebee-design
description: veebee's design system "Acide funk" (colours, fonts, surfaces, stickers, speech bubbles, Motion springs, 3D scene rules). Read it before you create or change any interface, colour, font, animation, or anything drawn in the 3D scene.
---

# veebee design system: Acide funk

Retro cartoon, sunny, high contrast, few details. Lime court, paper background, black ink outlines, dots, tilted
stickers, and a court that talks. The 3D scene is part of the system, not an exception to it. Interface copy is in French.

## Where things live

| Path | What |
| --- | --- |
| `src/design/tokens.ts` | Every value: palette, interface roles, fonts, shapes, sticker angles, Motion springs, 3D colours (`scene`) and 3D rendering rules (`render3d`). The only place a colour, font, radius, shadow or spring is written. |
| `src/design/tokens.test.ts` | WCAG contrast of every text pair, sticker angle rules. Add any new text pair here. |
| `src/design/design.css` | The `vb-*` component classes, built on the `--vb-*` CSS variables that `applyTokens()` writes. |
| `src/design/ui/` | React components: `Button`, `Segmented`, `Chip`, `Label`, `Sticker`, `Bubble`, `Thought`, `Burst`, `RotationAnnouncement`, `Icon`. |
| `src/design/fonts.ts` | Fredoka and Space Grotesk, bundled with fontsource. Import it once per page. |
| `design.html` → `src/design/DesignPage.tsx` | The living reference. `npm run dev`, then open http://localhost:5173/design.html. |
| `public/design/court-target.png` | The target look of the 3D court. |
| `src/scene/toon.ts` | Toon material, ink outline shells (`hull`), dotted rule texture. Use them for anything new in the scene. |
| `src/scene/talk.ts`, `src/scene/CourtTalk.tsx` | How the court talks: call `talk.add(key, x, y, z, content)` in a `useFrame`; the HTML layer projects it, keeps it inside the stage and off the other items. |

## Rules

### Colour
- Lime = court, primary action, selection, success. Ink `#16171B` = text, outlines, respected rules. White = panels,
  our jerseys, the legal zone. Paper = background.
- Red `#E3142B` is the only alert colour: faults and nothing else. Never decorative, never for an onomatopoeia.
- Violet is the libero's jersey and nothing else.
- Orange `#FF9A1F` is the setter's jersey and nothing else: front-row and back-row setters follow different rules, so he must stand out.
- No blue, no gradients, no blurred shadows.
- Never write a hex value in a component: import from `tokens.ts` or use `var(--vb-…)`.

### Type
- Titles: Fredoka 700. Buttons, chips, labels, stickers, bubbles: Fredoka 600 or 700.
- Eyebrows and small labels: Fredoka 600, uppercase, 0.1em tracking (`vb-eyebrow`).
- Running text: Space Grotesk 400, 500 or 700.
- French punctuation: a no-break space (U+00A0) before `!`, `?` and `:`, so "Bien vu !" never wraps before its `!`.

### Surfaces
- 3 px ink border and a hard ink shadow offset by the same amount on x and y: panel 6 px, button 4 px, chip or
  sticker 3 px. Never blurred.
- Buttons, chips, labels and stickers are pills. Buttons sink into their shadow when pressed.
- Section titles get the slanted lime marker (`vb-marker`).

### Labels name, stickers comment
- Labels (player and zone names, hints such as "Recule de 1,2 m") always stay straight.
- Stickers (fault, "Bien vu !", "+1", "Nouveau", "Série ×3", the rotation announcement) are always tilted between −8° and
  +8°, each with its own angle: pass `stickerAngle(i)` so neighbours never share one.
- A fault sticker carries the alert icon (white disc, red "!"); a success sticker carries the check icon.

### The court talks
- `Bubble`: a player says where he must be. The red variant is a player at fault: "Oups ! Je suis devant R4·1."
- `Thought`: the quiz question above the player whose place is asked.
- `Burst`: onomatopoeia during "Jouer": "Pof !" at the serve, "Smash !" at the attack. Lime or white.
- `RotationAnnouncement`: slapped over the court after "Prochaine position", for `timing.announceHold` seconds.
- On the court, bubbles, stickers and bursts are HTML overlays above the canvas, anchored to a 3D point projected to the
  screen every frame. Text stays sharp and screen readers can read it. Labels drawn inside the scene stay straight.

### Motion
- Interface animation uses Motion (`motion/react`) with the springs in `tokens.spring`: `claque` for stickers and
  bursts, `pop` for bubbles, `glisse` for panels and toasts. Add a spring to the tokens rather than writing one inline.
- Wrap every page in `<MotionConfig reducedMotion="user">`.
- The 3D scene does not use Motion. Players, ball and camera move in `useFrame` (`src/state/sim.ts`, SimDriver):
  framer-motion-3d is deprecated and only supports React 18.

### 3D scene (`tokens.scene`, `tokens.render3d`)
- Cel-shading: `MeshToonMaterial` with the 2-step gradient map `toonSteps`, ambient 0.55π plus directional 0.45π, so
  the lit side shows the exact token colour and the shadow side sits at about 70 %. No textures.
- 4 cm ink outline (inverted hull) around players, net and ball. A 20 % ink disc under each player, no cast shadows.
- Lime court, darker lime (`front`) for the 3 m zones on both sides, ink court lines, floor with dots.
- Respected rule: a line of ink dots. Broken rule: a thick red line on a wider ink line, plus a fault sticker.
  Legal zone: white at 75 % with a dotted ink border.

## Before you finish
1. No colour, font, radius, shadow or spring outside `tokens.ts`.
2. Any new component or variant is shown on `design.html`.
3. `npm test` and `npm run build` pass.
