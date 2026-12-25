import { missingDealFiles, registerDeal, type DealPack } from './load';
import type { Account, Arc, ClusterId, RoomRules, Scenario, SeatDeal, VerticalId } from './schema';

/** One deal's own files, fetched when it is opened. Each JSON file is its own download, cached by the browser. */
export interface DealKey {
  clusterId: ClusterId;
  verticalId: VerticalId;
  seatId?: string;
}

type Json = { default: unknown };

async function importFile(file: string): Promise<DealPack> {
  if (file === 'room_lines') {
    const { id: _id, ...roomLines } = ((await import('../../../curriculum/room_lines.json')) as Json).default as Partial<RoomRules>;
    return { roomLines };
  }
  if (file === 'accounts') return { accounts: (((await import('../../../curriculum/accounts.json')) as Json).default as { accounts: Account[] }).accounts };
  const [folder, id] = file.split('/') as [string, string];
  if (folder === 'scenarios') return { scenarios: [((await import(`../../../curriculum/scenarios/${id}.json`)) as Json).default as Scenario] };
  if (folder === 'arcs') return { arcs: [((await import(`../../../curriculum/arcs/${id}.json`)) as Json).default as Arc] };
  return { seatDeals: [((await import(`../../../curriculum/seat_deals/${id}.json`)) as Json).default as SeatDeal] };
}

/** Files on their way. A head start and the screen that follows it share one request. */
const underway = new Map<string, Promise<DealPack>>();
const RETRY_MS = 400;

/** One quiet second try, for a dropped connection. A file from an older deploy fails twice and goes to the error screen. */
export function fetchOnce(file: string, read: (file: string) => Promise<DealPack> = importFile): Promise<DealPack> {
  const waiting = underway.get(file);
  if (waiting) return waiting;
  const request = read(file)
    .catch(() => new Promise((resolve) => setTimeout(resolve, RETRY_MS)).then(() => read(file)))
    .finally(() => underway.delete(file));
  underway.set(file, request);
  return request;
}

/** True when every line of these deals is in, so a screen can read them now. */
export function dealsReady(deals: readonly DealKey[]): boolean {
  return deals.every((deal) => missingDealFiles(deal).length === 0);
}

/** Fetches what these deals still need and adds it in one step. */
export async function loadDeals(deals: readonly DealKey[]): Promise<void> {
  const files = [...new Set(deals.flatMap(missingDealFiles))];
  if (files.length === 0) return;
  const packs = await Promise.all(files.map((file) => fetchOnce(file)));
  // Asked for twice at once (a head start, then the screen itself): the first one in is enough.
  if (deals.every((deal) => missingDealFiles(deal).length === 0)) return;
  registerDeal({
    scenarios: packs.flatMap((pack) => pack.scenarios ?? []),
    arcs: packs.flatMap((pack) => pack.arcs ?? []),
    seatDeals: packs.flatMap((pack) => pack.seatDeals ?? []),
    accounts: packs.find((pack) => pack.accounts)?.accounts,
    roomLines: packs.find((pack) => pack.roomLines)?.roomLines
  });
}

/** A head start on a deal someone is about to open. A failure here is silent: opening the deal asks again. */
export function preloadDeal(deal: DealKey): void {
  loadDeals([deal]).catch(() => undefined);
}
