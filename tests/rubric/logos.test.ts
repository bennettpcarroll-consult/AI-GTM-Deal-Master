import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CompanyLogo, CompanyMark } from '@/components/company-logo';
import { LAYER_STYLE } from '@/lib/brand';
import { loadCompetition, seatsFor } from '@/lib/competition';
import { CLUSTER_IDS } from '@/lib/curriculum/schema';
import {
  companyInitial,
  isDarkSurface,
  logoFor,
  logos,
  logosById,
  publicAsset,
  tileMark,
  tileUsesPng
} from '@/lib/logos';
import { COLOR } from '@/lib/tokens';

const root = join(__dirname, '../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

/** Icon SVGs that are wide lockups. The tile uses the padded square PNG for these. */
const LOCKUP = ['aws', 'arize', 'cohere', 'coreweave', 'google-cloud', 'mulesoft', 'nvidia', 'sierra'];
/** No icon SVG in the pack. */
const RASTER_ONLY = ['anthropic', 'braintrust', 'wonderful'];

const seats = CLUSTER_IDS.flatMap((clusterId) => seatsFor(loadCompetition(), clusterId));
/**
 * Companies whose official mark is not in the pack yet: they show the neutral initial tile until it is added
 * (Hilbert, 2026-12-07: hilberts.ai blocked in the build environment; Grok Build, 2026-12-09: cursor.com blocked, it keeps the Cursor mark).
 */
const AWAITING_MARK = ['hilbert', 'grok_build'];

describe('company logos', () => {
  it('maps every company on "Who do you sell for?" by seat id and by display name', () => {
    expect(seats).toHaveLength(25);
    expect(Object.keys(logos)).toHaveLength(seats.length - AWAITING_MARK.length);
    const unmapped: string[] = [];
    for (const seat of seats) {
      const byId = logoFor(seat.id);
      const byName = logoFor('missing', seat.name);
      if (!byId || !byName) unmapped.push(`${seat.id} ${seat.name}`);
      else {
        expect(byId.appId, seat.name).toBe(seat.id);
        expect(byId.company, seat.id).toBe(seat.name);
        expect(byName).toBe(byId);
        expect(logosById[seat.id]).toBe(byId);
      }
    }
    expect(unmapped).toEqual(seats.filter((seat) => AWAITING_MARK.includes(seat.id)).map((seat) => `${seat.id} ${seat.name}`));
  });

  it('prefers the symbol SVG and uses the padded PNG for lockups and raster-only marks', () => {
    for (const logo of Object.values(logos)) {
      const mark = tileMark(logo, false);
      expect(existsSync(join(root, 'public', mark.src)), mark.src).toBe(true);
      if (RASTER_ONLY.includes(logo.slug) || LOCKUP.includes(logo.slug)) {
        expect(tileUsesPng(logo), logo.slug).toBe(true);
        expect(mark.format, logo.slug).toBe('png');
        expect(mark.src, logo.slug).toBe(`/logos/png/${logo.slug}-128.png`);
      } else {
        expect(tileUsesPng(logo), logo.slug).toBe(false);
        expect(mark.format, logo.slug).toBe('svg');
        expect(mark.src, logo.slug).toBe(`/logos/svg/${logo.slug}.svg`);
      }
    }
  });

  it('uses the dark variant on a dark surface when the pack has one, and leaves the mark alone when it does not', () => {
    expect(isDarkSurface(COLOR.ink)).toBe(true);
    expect(isDarkSurface(COLOR.paper)).toBe(false);
    for (const style of Object.values(LAYER_STYLE)) expect(isDarkSurface(style.tint)).toBe(false);

    expect(tileMark(logos.OpenAI!, true).src).toBe('/logos/svg/openai-on-dark.svg');
    expect(tileMark(logos.Anthropic!, true)).toEqual({ src: '/logos/png/anthropic-on-dark-128.png', format: 'png' });
    expect(tileMark(logos.AWS!, true).src).toBe('/logos/png/aws-on-dark-128.png');
    // Azure publishes no on-dark file. Do not recolour the mark.
    expect(tileMark(logos['Microsoft Azure']!, true).src).toBe('/logos/svg/azure.svg');
    expect(tileMark(logos.Wonderful!, true).src).toBe('/logos/png/wonderful-128.png');
    expect(existsSync(join(root, 'public/logos/svg/openai-on-dark.svg'))).toBe(true);
  });

  it('prefixes the GitHub Pages base path and leaves local paths alone', () => {
    expect(publicAsset('/logos/svg/openai.svg', '')).toBe('/logos/svg/openai.svg');
    expect(publicAsset('/logos/svg/openai.svg', '/AI-GTM-Deal-Master')).toBe('/AI-GTM-Deal-Master/logos/svg/openai.svg');
    expect(publicAsset('/logos/png/anthropic-128.png', '/AI-GTM-Deal-Master/')).toBe('/AI-GTM-Deal-Master/logos/png/anthropic-128.png');
  });

  it('falls back to a neutral tile when a logo is missing', () => {
    expect(logoFor('not_a_company')).toBeUndefined();
    expect(companyInitial('Microsoft Azure')).toBe('M');
    expect(companyInitial('NVIDIA')).toBe('N');
    const fallback = renderToStaticMarkup(createElement(CompanyMark, { name: 'Zoom' }));
    expect(fallback).toContain('>Z<');
    expect(fallback).not.toContain('<img');
    expect(fallback).toContain('bg-deep');
    expect(fallback).toContain('text-ink');
    expect(fallback).not.toMatch(/background:/);
    const mark = renderToStaticMarkup(createElement(CompanyMark, { name: 'OpenAI', src: '/logos/svg/openai.svg' }));
    expect(mark).toContain('alt="OpenAI"');
    expect(mark).toContain('src="/logos/svg/openai.svg"');
    expect(mark).toContain('object-contain');
    expect(mark).toContain('h-12 w-12');
    expect(mark).not.toContain('>O<');
    expect(mark).not.toMatch(/background:/);
    expect(mark).not.toContain('rounded-');
  });

  it('renders the mark with no background style', () => {
    const html = renderToStaticMarkup(createElement(CompanyLogo, { id: 'openai', name: 'OpenAI' }));
    expect(html).toContain('alt="OpenAI"');
    expect(html).toContain('src="/logos/svg/openai.svg"');
    expect(html).toContain('object-contain');
    expect(html).toContain('width="48"');
    expect(html).toContain('height="48"');
    expect(html).not.toMatch(/background:/);
    expect(html).not.toContain('bg-');
    const png = renderToStaticMarkup(createElement(CompanyLogo, { id: 'anthropic', name: 'Anthropic' }));
    expect(png).toContain('alt="Anthropic"');
    expect(png).toContain('src="/logos/png/anthropic-128.png"');
    expect(png).not.toMatch(/background:/);
    const missing = renderToStaticMarkup(createElement(CompanyLogo, { id: 'not_a_company', name: 'Zoom' }));
    expect(missing).toContain('>Z<');
    expect(missing).toContain('bg-deep');
    expect(missing).toContain('text-ink');
    expect(missing).not.toContain('<img');
  });

  it('keeps the trademark note with the assets and only swaps the company icon', () => {
    expect(read('public/logos/README.md')).toMatch(/nominative use/);
    const start = read('src/app/start/page.tsx');
    expect(start).toContain('<CompanyLogo');
    expect(start).not.toContain('player.name.slice(0, 1)');
    expect(start).toContain('bg-deep');
    expect(start).toContain('Who do you sell for?');
  });
});
