import { TIERS } from '@/lib/curriculum/ids';
import { ConceptPage } from './concept-page';

/** Pre-renders each pillar's concept card so the app also works as a static export. */
export function generateStaticParams() {
  return TIERS.map((tier) => ({ tier: String(tier) }));
}

export const dynamicParams = false;

export default function Page() {
  return <ConceptPage />;
}
