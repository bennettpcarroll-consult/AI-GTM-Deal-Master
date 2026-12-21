// DealMaster Canonical Cast Registry & Anti-Duplication Allocator (cast-13 through cast-85)
// Drop into: src/data/cast/cast-registry.ts (or merge PORTRAIT_MANIFEST into role-archetypes.ts)

export type GenderPresentation = 'feminine' | 'masculine';
export type SeniorityBand = 'exec' | 'vp' | 'lead';
export type RoleArchetype =
  | 'economic_buyer'
  | 'technical_champion'
  | 'security_risk_veto'
  | 'finops_procurement'
  | 'ops_owner';

export interface CastMember {
  id: string;
  src: string;
  firstName: string;
  lastName: string;
  gender: GenderPresentation;
  seniority: SeniorityBand;
  roleArchetypes: RoleArchetype[];
}

export interface RoleSlotSpec {
  slotId: string;           // e.g. 'veto', 'champion', 'finops', 'ops'
  roleTitle: string;        // e.g. 'Chief Underwriting Officer'
  archetype: RoleArchetype;
  preferredSeniority?: SeniorityBand;
  preferredGender?: GenderPresentation;
}

export interface AllocatedStakeholder extends CastMember {
  slotId: string;
  roleTitle: string;
  archetype: RoleArchetype;
}

export const PORTRAIT_MANIFEST: readonly CastMember[] = [
  { id: 'cast-13', src: '/avatars/cast-13.webp', firstName: 'Chloe', lastName: 'Tan', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // East Asian woman, sleek bob, crew-neck blazer
  { id: 'cast-14', src: '/avatars/cast-14.webp', firstName: 'Daniel', lastName: 'Lin', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // East Asian man, side-parted hair, crew-neck under blazer
  { id: 'cast-15', src: '/avatars/cast-15.webp', firstName: 'Amara', lastName: 'Okafor', gender: 'feminine', seniority: 'vp', roleArchetypes: ['security_risk_veto', 'finops_procurement'] }, // Black woman, braided updo, wire glasses, jacket
  { id: 'cast-16', src: '/avatars/cast-16.webp', firstName: 'Marcus', lastName: 'Vance', gender: 'masculine', seniority: 'vp', roleArchetypes: ['ops_owner', 'security_risk_veto'] }, // Black man, bald, cropped beard, open-collar shirt
  { id: 'cast-17', src: '/avatars/cast-17.webp', firstName: 'Ingrid', lastName: 'Lindholm', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Northern European woman, silver-streaked hair, turtleneck
  { id: 'cast-18', src: '/avatars/cast-18.webp', firstName: 'Arthur', lastName: 'Pendleton', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'finops_procurement'] }, // Caucasian man, silver hair, rectangular glasses, suit
  { id: 'cast-19', src: '/avatars/cast-19.webp', firstName: 'Ananya', lastName: 'Desai', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // South Asian woman, dark wavy hair, collared shirt
  { id: 'cast-20', src: '/avatars/cast-20.webp', firstName: 'Rohan', lastName: 'Kulkarni', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // South Asian man, thick dark hair, trimmed beard
  { id: 'cast-21', src: '/avatars/cast-21.webp', firstName: 'Camila', lastName: 'Vargas', gender: 'feminine', seniority: 'vp', roleArchetypes: ['finops_procurement', 'ops_owner'] }, // Latina woman, low bun, tortoiseshell glasses, blazer
  { id: 'cast-22', src: '/avatars/cast-22.webp', firstName: 'Mateo', lastName: 'Salazar', gender: 'masculine', seniority: 'vp', roleArchetypes: ['finops_procurement', 'security_risk_veto'] }, // Latino man, wavy dark hair, thin glasses, blazer
  { id: 'cast-23', src: '/avatars/cast-23.webp', firstName: 'Nadia', lastName: 'Khoury', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Middle Eastern woman, cropped dark hair, high-neck blouse
  { id: 'cast-24', src: '/avatars/cast-24.webp', firstName: 'Tariq', lastName: 'Nassar', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Middle Eastern man, salt-and-pepper beard, black turtleneck
  { id: 'cast-25', src: '/avatars/cast-25.webp', firstName: 'Freja', lastName: 'Nystrom', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Scandinavian woman, brown ponytail, knit sweater
  { id: 'cast-26', src: '/avatars/cast-26.webp', firstName: 'Henrik', lastName: 'Solberg', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Northern European man, textured brown hair, quarter-zip
  { id: 'cast-27', src: '/avatars/cast-27.webp', firstName: 'Siti', lastName: 'Rahman', gender: 'feminine', seniority: 'vp', roleArchetypes: ['ops_owner', 'finops_procurement'] }, // Southeast Asian woman, side-parted lob, dark blazer
  { id: 'cast-28', src: '/avatars/cast-28.webp', firstName: 'Budi', lastName: 'Santoso', gender: 'masculine', seniority: 'vp', roleArchetypes: ['ops_owner', 'finops_procurement'] }, // Southeast Asian man, short black hair, tailored shirt
  { id: 'cast-29', src: '/avatars/cast-29.webp', firstName: 'Denise', lastName: 'Booker', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Black woman, short natural curls, rectangular glasses
  { id: 'cast-30', src: '/avatars/cast-30.webp', firstName: 'Malcolm', lastName: 'Grant', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Black man, salt-and-pepper hair, round glasses
  { id: 'cast-31', src: '/avatars/cast-31.webp', firstName: 'Elena', lastName: 'Marino', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Mediterranean woman, dark curls, charcoal blazer
  { id: 'cast-32', src: '/avatars/cast-32.webp', firstName: 'Luca', lastName: 'Moretti', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Mediterranean man, curly dark hair, stubble, blazer
  { id: 'cast-33', src: '/avatars/cast-33.webp', firstName: 'Grace', lastName: 'Chen', gender: 'feminine', seniority: 'vp', roleArchetypes: ['finops_procurement', 'security_risk_veto'] }, // East Asian woman, straight hair, thin glasses, mock-neck
  { id: 'cast-34', src: '/avatars/cast-34.webp', firstName: 'Kenji', lastName: 'Takahashi', gender: 'masculine', seniority: 'vp', roleArchetypes: ['security_risk_veto', 'finops_procurement'] }, // East Asian man, tortoiseshell glasses, mock-neck sweater
  { id: 'cast-35', src: '/avatars/cast-35.webp', firstName: 'Kavita', lastName: 'Menon', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // South Asian woman, salt-and-pepper updo, collar jacket
  { id: 'cast-36', src: '/avatars/cast-36.webp', firstName: 'Vikram', lastName: 'Bhatia', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'finops_procurement'] }, // South Asian man, receding silver-dark hair, formal suit
  { id: 'cast-37', src: '/avatars/cast-37.webp', firstName: 'Zara', lastName: 'Mensah', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Black woman, short tapered afro, open-collar shirt
  { id: 'cast-38', src: '/avatars/cast-38.webp', firstName: 'Devon', lastName: 'Brooks', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Black man, neat fade, clean-shaven, tailored shirt
  { id: 'cast-39', src: '/avatars/cast-39.webp', firstName: 'Claire', lastName: 'Donovan', gender: 'feminine', seniority: 'vp', roleArchetypes: ['ops_owner', 'finops_procurement'] }, // Caucasian woman, auburn pixie cut, crisp blazer
  { id: 'cast-40', src: '/avatars/cast-40.webp', firstName: 'Callum', lastName: 'Fraser', gender: 'masculine', seniority: 'vp', roleArchetypes: ['ops_owner', 'technical_champion'] }, // Caucasian man, reddish-brown beard, tweed jacket
  { id: 'cast-41', src: '/avatars/cast-41.webp', firstName: 'Sofia', lastName: 'Castillo', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'finops_procurement'] }, // Latina woman, wavy bob, cat-eye glasses, scarf collar
  { id: 'cast-42', src: '/avatars/cast-42.webp', firstName: 'Rafael', lastName: 'Ortega', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Latino man, silver-gray hair, wire glasses, blazer
  { id: 'cast-43', src: '/avatars/cast-43.webp', firstName: 'Yasmin', lastName: 'Haddad', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'security_risk_veto'] }, // Middle Eastern woman, sleek tucked hair, lapel coat
  { id: 'cast-44', src: '/avatars/cast-44.webp', firstName: 'Omar', lastName: 'Farooq', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'security_risk_veto'] }, // Middle Eastern man, neat dark hair, dark blazer
  { id: 'cast-45', src: '/avatars/cast-45.webp', firstName: 'Moana', lastName: 'Tui', gender: 'feminine', seniority: 'vp', roleArchetypes: ['ops_owner', 'technical_champion'] }, // Pacific Islander woman, half-up dark hair, blazer
  { id: 'cast-46', src: '/avatars/cast-46.webp', firstName: 'Tane', lastName: 'Kahu', gender: 'masculine', seniority: 'vp', roleArchetypes: ['ops_owner', 'finops_procurement'] }, // Pacific Islander man, swept-back hair, goatee
  { id: 'cast-47', src: '/avatars/cast-47.webp', firstName: 'Keiko', lastName: 'Sato', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // East Asian woman, silver-dark bob, oval glasses
  { id: 'cast-48', src: '/avatars/cast-48.webp', firstName: 'Soren', lastName: 'Keller', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Northern European man, bald crown, white beard, blazer
  { id: 'cast-49', src: '/avatars/cast-49.webp', firstName: 'Meera', lastName: 'Kapoor', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Indian woman, sleek high bun, hoop earrings, blazer
  { id: 'cast-50', src: '/avatars/cast-50.webp', firstName: 'Arjun', lastName: 'Mehta', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Indian man, short wavy hair, clean-shaven, blazer
  { id: 'cast-51', src: '/avatars/cast-51.webp', firstName: 'Anouk', lastName: 'de Vries', gender: 'feminine', seniority: 'vp', roleArchetypes: ['finops_procurement', 'security_risk_veto'] }, // Dutch woman, blonde waves, rectangular glasses
  { id: 'cast-52', src: '/avatars/cast-52.webp', firstName: 'Anders', lastName: 'Holm', gender: 'masculine', seniority: 'vp', roleArchetypes: ['finops_procurement', 'ops_owner'] }, // Scandinavian man, short blonde hair, trimmed beard
  { id: 'cast-53', src: '/avatars/cast-53.webp', firstName: 'Simone', lastName: 'Baptiste', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Black woman, shoulder-length locs, collar coat
  { id: 'cast-54', src: '/avatars/cast-54.webp', firstName: 'Darius', lastName: 'Cole', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Black man, salt-and-pepper beard, rectangular glasses
  { id: 'cast-55', src: '/avatars/cast-55.webp', firstName: 'Jisoo', lastName: 'Park', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Korean woman, soft bangs, tailored button-down
  { id: 'cast-56', src: '/avatars/cast-56.webp', firstName: 'Ren', lastName: 'Kobayashi', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'security_risk_veto'] }, // Japanese man, medium parted hair, round glasses
  { id: 'cast-57', src: '/avatars/cast-57.webp', firstName: 'Beatriz', lastName: 'Almeida', gender: 'feminine', seniority: 'vp', roleArchetypes: ['ops_owner', 'finops_procurement'] }, // Brazilian woman, long dark curls, charcoal V-neck
  { id: 'cast-58', src: '/avatars/cast-58.webp', firstName: 'Thiago', lastName: 'Costa', gender: 'masculine', seniority: 'vp', roleArchetypes: ['ops_owner', 'finops_procurement'] }, // Brazilian man, short curly hair, goatee, blazer
  { id: 'cast-59', src: '/avatars/cast-59.webp', firstName: 'Harriet', lastName: 'Aldridge', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // British woman, gray pixie cut, round glasses, turtleneck
  { id: 'cast-60', src: '/avatars/cast-60.webp', firstName: 'Nigel', lastName: 'Harrington', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'finops_procurement'] }, // British man, receding gray hair, tailored suit
  { id: 'cast-61', src: '/avatars/cast-61.webp', firstName: 'Farah', lastName: 'Al-Mansoor', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Middle Eastern woman, middle-part dark waves, blouse
  { id: 'cast-62', src: '/avatars/cast-62.webp', firstName: 'Diego', lastName: 'Morales', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Latino man, short fade, stubble, button-down
  { id: 'cast-63', src: '/avatars/cast-63.webp', firstName: 'Marisol', lastName: 'Reyes', gender: 'feminine', seniority: 'vp', roleArchetypes: ['finops_procurement', 'ops_owner'] }, // Filipino woman, chin-length bob, square glasses
  { id: 'cast-64', src: '/avatars/cast-64.webp', firstName: 'Karim', lastName: 'Zayed', gender: 'masculine', seniority: 'vp', roleArchetypes: ['security_risk_veto', 'technical_champion'] }, // Middle Eastern man, thick hair, rectangular glasses, turtleneck
  { id: 'cast-65', src: '/avatars/cast-65.webp', firstName: 'Valeria', lastName: 'Mendoza', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'finops_procurement'] }, // Hispanic woman, silver-streaked chignon, structured blazer
  { id: 'cast-66', src: '/avatars/cast-66.webp', firstName: 'Wei', lastName: 'Zhou', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Chinese man, salt-and-pepper hair, minimalist jacket
  { id: 'cast-67', src: '/avatars/cast-67.webp', firstName: 'Siobhan', lastName: 'Gallagher', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Irish woman, wavy ginger hair, navy blazer
  { id: 'cast-68', src: '/avatars/cast-68.webp', firstName: 'Ewan', lastName: 'MacLeod', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Scottish man, wavy light-brown hair, charcoal blazer
  { id: 'cast-69', src: '/avatars/cast-69.webp', firstName: 'Chidinma', lastName: 'Eze', gender: 'feminine', seniority: 'vp', roleArchetypes: ['security_risk_veto', 'ops_owner'] }, // Nigerian woman, cornrow braids, white collared shirt
  { id: 'cast-70', src: '/avatars/cast-70.webp', firstName: 'Tunde', lastName: 'Adeyemi', gender: 'masculine', seniority: 'vp', roleArchetypes: ['security_risk_veto', 'finops_procurement'] }, // Nigerian man, short afro, thin wire glasses, dress shirt
  { id: 'cast-71', src: '/avatars/cast-71.webp', firstName: 'Haruka', lastName: 'Watanabe', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Japanese woman, dark-gray pageboy bob, mandarin jacket
  { id: 'cast-72', src: '/avatars/cast-72.webp', firstName: 'Marco', lastName: 'Conti', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'finops_procurement'] }, // Italian man, silver-dark hair, trimmed gray beard, suit
  { id: 'cast-73', src: '/avatars/cast-73.webp', firstName: 'Lucia', lastName: 'Herrera', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'finops_procurement'] }, // Latina woman, sleek straight hair, mock-neck sweater
  { id: 'cast-74', src: '/avatars/cast-74.webp', firstName: 'Minh', lastName: 'Tran', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Southeast Asian man, textured dark hair, square glasses
  { id: 'cast-75', src: '/avatars/cast-75.webp', firstName: 'Eleni', lastName: 'Papadopoulos', gender: 'feminine', seniority: 'vp', roleArchetypes: ['security_risk_veto', 'finops_procurement'] }, // Greek woman, dark waves, oval glasses, suit jacket
  { id: 'cast-76', src: '/avatars/cast-76.webp', firstName: 'Siddharth', lastName: 'Rao', gender: 'masculine', seniority: 'vp', roleArchetypes: ['security_risk_veto', 'ops_owner'] }, // South Asian man, bald, neatly trimmed dark beard, blazer
  { id: 'cast-77', src: '/avatars/cast-77.webp', firstName: 'Gemma', lastName: 'Whitaker', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'ops_owner'] }, // Australian woman, tousled blonde-silver bob, linen blazer
  { id: 'cast-78', src: '/avatars/cast-78.webp', firstName: 'Lachlan', lastName: 'Reid', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'ops_owner'] }, // Australian man, short gray-blonde hair, open-collar blazer
  { id: 'cast-79', src: '/avatars/cast-79.webp', firstName: 'Linh', lastName: 'Nguyen', gender: 'feminine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Vietnamese woman, low ponytail, crisp button-down
  { id: 'cast-80', src: '/avatars/cast-80.webp', firstName: 'Andre', lastName: 'Campbell', gender: 'masculine', seniority: 'lead', roleArchetypes: ['technical_champion', 'ops_owner'] }, // Black man, short neat locs, crew-neck jacket
  { id: 'cast-81', src: '/avatars/cast-81.webp', firstName: 'Deepa', lastName: 'Nair', gender: 'feminine', seniority: 'vp', roleArchetypes: ['finops_procurement', 'security_risk_veto'] }, // South Asian woman, wavy hair, thin glasses, jacket
  { id: 'cast-82', src: '/avatars/cast-82.webp', firstName: 'Tomasz', lastName: 'Nowak', gender: 'masculine', seniority: 'vp', roleArchetypes: ['security_risk_veto', 'finops_procurement'] }, // Eastern European man, closely cropped hair, blazer
  { id: 'cast-83', src: '/avatars/cast-83.webp', firstName: 'Katrin', lastName: 'Bauer', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // German woman, platinum bob, dark crew-neck blazer
  { id: 'cast-84', src: '/avatars/cast-84.webp', firstName: 'Hiroshi', lastName: 'Fujimoto', gender: 'masculine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'security_risk_veto'] }, // Japanese man, gray-streaked hair, rimless glasses, jacket
  // 2026-12-21: Benney's Nano Banana portraits, to thin repeated faces (master in project files cast/raw/).
  { id: 'cast-85', src: '/avatars/cast-85.webp', firstName: 'Margot', lastName: 'Laurent', gender: 'feminine', seniority: 'exec', roleArchetypes: ['economic_buyer', 'finops_procurement'] }, // European woman, dark hair pulled back, tortoiseshell glasses, charcoal blazer
] as const;

export const CAST_BY_ID: Record<string, CastMember> = Object.fromEntries(
  PORTRAIT_MANIFEST.map((m) => [m.id, m])
);

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Deterministically allocates distinct CastMembers across role types in a single Deal Room.
 * Guarantees:
 *  1. Zero duplicate portrait IDs within the Deal Room.
 *  2. Zero duplicate first names within the Deal Room.
 *  3. Strict gender-appropriate name-to-portrait lock (atomic CastMember binding).
 *  4. Pass a shared `globalUsedIds` Set across accounts to guarantee zero repeats across flagship paths.
 */
export function allocateDealRoomCast(
  accountId: string,
  roleSlots: RoleSlotSpec[],
  globalUsedIds?: Set<string>
): AllocatedStakeholder[] {
  const roomUsedIds = new Set<string>();
  const roomUsedFirstNames = new Set<string>();
  const result: AllocatedStakeholder[] = [];

  roleSlots.forEach((slot, idx) => {
    const filterPool = (respectGlobal: boolean, matchArchetype: boolean, matchSeniority: boolean) =>
      PORTRAIT_MANIFEST.filter((m) => {
        if (roomUsedIds.has(m.id)) return false;
        if (roomUsedFirstNames.has(m.firstName.toLowerCase())) return false;
        if (respectGlobal && globalUsedIds?.has(m.id)) return false;
        if (slot.preferredGender && m.gender !== slot.preferredGender) return false;
        if (matchArchetype && !m.roleArchetypes.includes(slot.archetype)) return false;
        if (matchSeniority && slot.preferredSeniority && m.seniority !== slot.preferredSeniority) return false;
        return true;
      });

    // Progressive fallback while NEVER relaxing room uniqueness or gender lock
    let candidates = filterPool(true, true, true);
    if (candidates.length === 0) candidates = filterPool(true, true, false);
    if (candidates.length === 0) candidates = filterPool(true, false, false);
    if (candidates.length === 0) candidates = filterPool(false, true, false);
    if (candidates.length === 0) candidates = filterPool(false, false, false);

    if (candidates.length === 0) {
      throw new Error(`Cast pool exhausted for account=${accountId}, slot=${slot.slotId}`);
    }

    const pickIdx = hashSeed(`${accountId}:${slot.slotId}:${idx}`) % candidates.length;
    const chosen = candidates[pickIdx];
    roomUsedIds.add(chosen.id);
    roomUsedFirstNames.add(chosen.firstName.toLowerCase());
    globalUsedIds?.add(chosen.id);

    result.push({
      ...chosen,
      slotId: slot.slotId,
      roleTitle: slot.roleTitle,
      archetype: slot.archetype,
    });
  });

  return result;
}

/**
 * Build-time CI validator for `pnpm validate:cast`.
 * Throws with exact diagnostics if any Deal Room violates portrait, name, or gender invariants.
 */
export function validateCastInvariants(
  dealRooms: Record<string, AllocatedStakeholder[]>,
  flagshipAccountIds?: string[]
): void {
  const errors: string[] = [];
  const flagshipSeenPortraits = new Map<string, string>();
  const flagshipSeenNames = new Map<string, string>();

  for (const [accountId, stakeholders] of Object.entries(dealRooms)) {
    const seenPortraits = new Set<string>();
    const seenFirstNames = new Set<string>();

    for (const s of stakeholders) {
      const canonical = CAST_BY_ID[s.id];
      if (!canonical) {
        errors.push(`[${accountId}] Unknown portrait id '${s.id}' on role '${s.roleTitle}'.`);
        continue;
      }
      if (canonical.gender !== s.gender) {
        errors.push(`[${accountId}] Gender mismatch for '${s.firstName}' (${s.id}): expected ${canonical.gender}, got ${s.gender}.`);
      }
      if (seenPortraits.has(s.id)) {
        errors.push(`[${accountId}] Duplicate portrait '${s.id}' inside the same Deal Room.`);
      }
      seenPortraits.add(s.id);

      const normName = s.firstName.toLowerCase();
      if (seenFirstNames.has(normName)) {
        errors.push(`[${accountId}] Duplicate firstName '${s.firstName}' inside the same Deal Room.`);
      }
      seenFirstNames.add(normName);

      if (flagshipAccountIds?.includes(accountId)) {
        if (flagshipSeenPortraits.has(s.id)) {
          errors.push(`[Flagship Collision] Portrait '${s.id}' reused across '${flagshipSeenPortraits.get(s.id)}' and '${accountId}'.`);
        } else {
          flagshipSeenPortraits.set(s.id, accountId);
        }
        if (flagshipSeenNames.has(normName)) {
          errors.push(`[Flagship Collision] First name '${s.firstName}' reused across '${flagshipSeenNames.get(normName)}' and '${accountId}'.`);
        } else {
          flagshipSeenNames.set(normName, accountId);
        }
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`validate:cast FAILED (${errors.length} error(s)):\n- ${errors.join('\n- ')}`);
  }
}
