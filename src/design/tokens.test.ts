import { describe, expect, it } from 'vitest';
import { cssVariables, palette, scene, sticker, stickerAngle, ui } from './tokens';

/** WCAG relative luminance of a #RRGGBB colour. */
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('design tokens', () => {
  it('uses #RRGGBB colours only', () => {
    for (const value of Object.values(palette)) expect(value).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('keeps every text pair readable (WCAG AA, 4.5:1)', () => {
    const pairs: [string, string][] = [
      [ui.text, ui.page],
      [ui.text, ui.panel],
      [ui.onAccent, ui.accent],
      [ui.onOk, ui.ok],
      [ui.onFault, ui.fault],
      [ui.onHint, ui.hint],
      [ui.onSetter, ui.setter],
      [scene.label.text, scene.label.bg],
      [scene.label.selectedText, scene.label.selectedBg],
      [scene.okTag.text, scene.okTag.bg],
      [scene.faultTag.text, scene.faultTag.bg],
      [scene.hintTag.text, scene.hintTag.bg],
    ];
    for (const [fg, bg] of pairs) expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps large bold text readable (WCAG AA large, 3:1)', () => {
    expect(contrast(ui.onLibero, ui.libero)).toBeGreaterThanOrEqual(3);
  });

  it('sets the 3 m zone apart from the court, and court lines apart from both', () => {
    expect(contrast(palette.lime, palette.front)).toBeGreaterThan(1.3);
    expect(contrast(scene.courtLine, scene.court)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(scene.courtLine, scene.front)).toBeGreaterThanOrEqual(4.5);
  });

  it('tilts stickers within the limit, never twice the same angle in a row', () => {
    for (const angle of sticker.angles) expect(Math.abs(angle)).toBeLessThanOrEqual(sticker.maxAngle);
    for (let i = 0; i < 20; i++) expect(stickerAngle(i)).not.toBe(stickerAngle(i + 1));
    expect(stickerAngle(-1)).toBe(sticker.angles[sticker.angles.length - 1]);
  });

  it('exposes the palette and shadows as CSS variables', () => {
    const vars = cssVariables();
    expect(vars['--vb-lime']).toBe(palette.lime);
    expect(vars['--vb-opp-shorts']).toBe(palette.oppShorts);
    expect(vars['--vb-shadow-panel']).toBe(`6px 6px 0 ${palette.ink}`);
  });
});
