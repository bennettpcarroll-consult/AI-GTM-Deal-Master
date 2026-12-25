import Link from 'next/link';
import copy from '../../curriculum/front_door.json';
import './front-door.css';
import { BrandMark } from '@/components/logo';
import { Behaviours, type BehavioursProps } from '@/components/home/behaviours';
import { HeroRoom, type HeroRoomProps, type Seat } from '@/components/home/hero-room';
import { OneSentence } from '@/components/home/one-sentence';
import { PrimaryCta } from '@/components/home/resume-link';
import { StackBuilding } from '@/components/home/stack-building';
import type { RoomImage } from '@/components/home/stage';
import { YourSeat } from '@/components/home/your-seat';
import { PORTRAIT_MANIFEST } from '@/data/cast/cast-registry';
import { loadCompetition, seatsFor } from '@/lib/competition';
import { STORAGE_KEY } from '@/lib/constants';
import { CLUSTER_IDS } from '@/lib/curriculum/ids';
import { loadCurriculum } from '@/lib/curriculum/load';
import { publicAsset } from '@/lib/logos';
import { SOFT_ROOMS } from '@/lib/room-stages';

/** Runs as the page is read, before its first paint: a returner's button says "Resume" from the start (PrimaryCta). */
const RETURNING = `try{if(JSON.parse(localStorage.getItem('${STORAGE_KEY}')).trajectories.length)document.documentElement.setAttribute('data-returning','')}catch{}`;

/** Everyone is a member of the one cast, so a face keeps its name from the front door to the deal room. */
const nameOf = (person: number) => PORTRAIT_MANIFEST.find(({ id }) => id === `cast-${person}`)!.firstName;
const roomImage = (id: string): RoomImage => {
  const base = publicAsset(`/rooms/${id}/bg`);
  return { src: `${base}-960.webp`, srcSet: `${base}-960.webp 960w, ${base}-1920.webp 1920w` };
};

/**
 * Deal Master front door (`/`), rebuilt 2026-12-23 from Benney's workshop: a meeting you play, the AI stack as a
 * building, one sentence that turns a room, how you sell, then your seat. A server component: copy, names and
 * companies resolve at build time, and no deal ships to the browser.
 */
export default function FrontDoor() {
  const { clusters } = loadCurriculum();
  const competition = loadCompetition();
  const { room, stack, sentence, behaviours, close } = copy;

  const people = Object.fromEntries(
    Object.entries(room.people).map(([seat, member]) => [seat, { ...member, name: nameOf(member.person) }])
  ) as HeroRoomProps['people'] & Record<Seat, unknown>;
  // The building reads top down, so the stack's first layer is the ground floor.
  const floors = [...CLUSTER_IDS].reverse().map((id) => {
    const layer = stack.layers[id];
    return { ...layer, id, name: clusters[id].display_name, companies: seatsFor(competition, id).map((seat) => seat.name), room: roomImage(layer.room) };
  });
  const turned = nameOf(sentence.people[1]!);

  return (
    <div className="fd relative bg-paper text-ink">
      <script dangerouslySetInnerHTML={{ __html: RETURNING }} />
      <header className="fd-header">
        <Link href="/" aria-label="Deal Master home">
          <BrandMark />
        </Link>
        <p className="t-heading fd-category">{copy.category}</p>
        <PrimaryCta className="btn-primary min-h-tap w-auto px-5" start={copy.enter} />
      </header>
      <main>
        <HeroRoom headline={copy.headline} promise={copy.promise} enter={copy.enter} room={{ src: publicAsset(SOFT_ROOMS.meeting) }} people={people} script={room as unknown as HeroRoomProps['script']} />
        <StackBuilding {...stack} floors={floors} />
        <OneSentence
          {...sentence}
          ask={sentence.ask.replace('{name}', turned)}
          weak={{ ...sentence.weak, does: sentence.weak.does.replace('{name}', turned) }}
          strong={{ ...sentence.strong, does: sentence.strong.does.replace('{name}', turned) }}
          room={{ src: publicAsset(SOFT_ROOMS.clinic) }}
        />
        <Behaviours {...(behaviours as BehavioursProps)} />
        <YourSeat {...close} room={roomImage('csuite-deal-desk')} />
      </main>
    </div>
  );
}
