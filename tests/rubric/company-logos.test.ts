import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCompetition, seatsFor } from '@/lib/competition';
import { CLUSTER_IDS } from '@/lib/curriculum/schema';
import { isDarkSurface, logoForSeat, logos, logosById, tileIcon } from '@/lib/logos';
import { COLOR } from '@/lib/tokens';

/**
 * Company marks on "Who do you sell for?" come from public/logos, keyed by the seat's id and name.
 * A seat with no file keeps the initial tile. See public/logos/README.md (nominative use).
 */
const root = join(__dirname, '../..');
const competition = loadCompetition();
const seats = CLUSTER_IDS.flatMap((id) => seatsFor(competition, id));

describe('company logos', () => {
  it('maps every seat by player.id and player.name, and the file is in public/logos', () => {
    expect(seats).toHaveLength(23);
    const missing: string[] = [];
    for (const seat of seats) {
      const logo = logoForSeat(seat.id);
      if (!logo || logo.company !== seat.name || logos[seat.name] !== logo || logo.appId !== seat.id) {
        missing.push(`${seat.id} (${seat.name})`);
        continue;
      }
      const file = join(root, 'public', tileIcon(logo, false).replace(/^\//, ''));
      if (!existsSync(file)) missing.push(`${seat.name}: ${file}`);
    }
    expect(missing).toEqual([]);
    expect(Object.keys(logosById)).toHaveLength(23);
  });

  it('prefers the SVG symbol, and uses the padded PNG when the icon SVG is a lockup or there is no SVG', () => {
    expect(tileIcon(logosById.openai!, false)).toBe('/logos/svg/openai.svg');
    expect(tileIcon(logosById.azure!, false)).toBe('/logos/svg/azure.svg');
    expect(tileIcon(logosById.harvey!, false)).toBe('/logos/svg/harvey.svg');
    expect(tileIcon(logosById.nvidia!, false)).toBe('/logos/png/nvidia-128.png');
    expect(tileIcon(logosById.google_cloud!, false)).toBe('/logos/png/google-cloud-128.png');
    expect(tileIcon(logosById.arize!, false)).toBe('/logos/png/arize-128.png');
    expect(tileIcon(logosById.mulesoft!, false)).toBe('/logos/png/mulesoft-128.png');
    expect(logosById.anthropic!.iconSvg).toBeNull();
    expect(tileIcon(logosById.anthropic!, false)).toBe('/logos/png/anthropic-128.png');
    expect(logosById.wonderful!.iconSvg).toBeNull();
    expect(tileIcon(logosById.wonderful!, false)).toBe('/logos/png/wonderful-128.png');
    expect(logosById.braintrust!.iconSvg).toBeNull();
    expect(tileIcon(logosById.braintrust!, false)).toBe('/logos/png/braintrust-128.png');
  });

  it('uses the light mark on a layer tint and the on-dark mark only on a dark surface', () => {
    expect(isDarkSurface(COLOR.work.soft)).toBe(false);
    expect(isDarkSurface(COLOR.people.soft)).toBe(false);
    expect(isDarkSurface(COLOR.scale.soft)).toBe(false);
    expect(isDarkSurface(COLOR.value.soft)).toBe(false);
    expect(isDarkSurface(COLOR.profit.soft)).toBe(false);
    expect(isDarkSurface(COLOR.ink)).toBe(true);
    expect(tileIcon(logosById.openai!, false)).toBe('/logos/svg/openai.svg');
    expect(tileIcon(logosById.openai!, true)).toBe('/logos/svg/openai-on-dark.svg');
    expect(tileIcon(logosById.azure!, true)).toBe('/logos/svg/azure.svg');
    expect(tileIcon(logosById.cohere!, true)).toBe('/logos/svg/cohere-on-dark.svg');
    expect(tileIcon(logosById.sierra!, true)).toBe('/logos/png/sierra-on-dark-128.png');
    expect(tileIcon(logosById.anthropic!, true)).toBe('/logos/png/anthropic-on-dark-128.png');
    expect(tileIcon(logosById.nvidia!, true)).toBe('/logos/png/nvidia-128.png');
  });

  it('keeps the nominative-use note with the assets, and the seat step renders the mark with the company name as alt', () => {
    const readme = readFileSync(join(root, 'public/logos/README.md'), 'utf8');
    expect(readme.toLowerCase()).toContain('nominative use');
    const start = readFileSync(join(root, 'src/app/start/page.tsx'), 'utf8');
    expect(start).toContain('<CompanyMark id={player.id} name={player.name} tint={layer.tint} color={layer.ink} />');
    const mark = readFileSync(join(root, 'src/components/company-logo.tsx'), 'utf8');
    expect(mark).toContain('alt={name}');
    expect(mark).toContain('name.slice(0, 1)');
  });
});
