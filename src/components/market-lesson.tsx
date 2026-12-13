import { Coins, Layers, Lightbulb, Receipt, Swords } from 'lucide-react';
import { LAYER_STYLE, categoryStyle } from '@/lib/brand';
import type { Curriculum } from '@/lib/curriculum/load';
import type { Cluster } from '@/lib/curriculum/schema';
import { familyOf } from '@/lib/skills';
import type { FieldSignal } from '@/lib/field-signals';
import { FieldSignalCard } from './field-signal';
import { Glyph, IconTile } from './glyph';
import { COLOR } from '@/lib/tokens';

const CARD_ICONS = [Layers, Receipt, Coins, Swords];

/**
 * One market-fundamentals card. Each card pairs its copy with a visual built from the
 * cluster JSON, so the lesson shows where the market sits, what is bought, how the money
 * works and what threatens the deal, instead of a single sentence on an empty screen.
 */
export function MarketLessonCard({ curriculum, cluster, index, eyebrow, proof = [] }: { curriculum: Curriculum; cluster: Cluster; index: number; eyebrow: string; proof?: FieldSignal[] }) {
  const card = cluster.lesson.cards[index];
  const style = categoryStyle(cluster.stack_order);
  const Icon = CARD_ICONS[index] ?? Lightbulb;
  if (!card) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <IconTile tint={style.tint} color={style.ink}>
          <Icon className="h-6 w-6" strokeWidth={1.75} />
        </IconTile>
        <div className="flex flex-col">
          <p className="t-small font-medium">{eyebrow}</p>
          <p className="t-body font-medium" style={{ color: style.ink }}>
            {cluster.display_name}
          </p>
        </div>
      </div>
      <h1 className="t-title">{card.title}</h1>

      {/* One idea per card: the value chain owns card 1, and the cited proof sits with the money on card 3. */}
      {index === 0 && <ValueChain curriculum={curriculum} cluster={cluster} body={card.body} />}

      {index === 1 && (
        <>
          <p className="t-body text-slate text-ink">{card.body}</p>
          <div>
            <p className="t-small font-medium mb-3">What shows up on the invoice</p>
            <ul className="cascade grid grid-cols-1 gap-2 sm:grid-cols-3">
              {cluster.pricing_unit.units.map((unit) => (
                // No icon per line: the same receipt glyph on every card added noise, not meaning (audit 2026-12-05).
                <li key={unit} className="flex items-center rounded-panel border border-hairline bg-paper p-4">
                  <span className="t-body font-medium leading-snug">{unit}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {/* Say it once: the card body is the model. The pricing summary already appeared when the learner picked this market. */}
      {index === 2 && (
        <>
          <div className="rounded-card p-6" style={{ background: style.tint }}>
            <p className="t-heading">{card.body}</p>
          </div>
          {proof.length > 0 && <InTheField signals={proof} />}
        </>
      )}

      {index === 3 && (
        <>
          <ul className="cascade flex flex-col gap-3">
            {cluster.core_competitive_threats.map((threat) => (
              <li key={threat} className="flex items-center gap-3 rounded-panel bg-leak-soft p-4">
                <IconTile tint={COLOR.paper} color={COLOR.leak.ink} size="sm">
                  <Swords className="h-4 w-4" strokeWidth={2} />
                </IconTile>
                <span className="t-body font-medium leading-snug">{threat}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3">
            <p className="t-small font-medium">Your edge: the skills that win here</p>
            <ul className="cascade flex flex-col gap-2">
              {cluster.priority_skills.map((id) => {
                const skill = curriculum.skills.find((candidate) => candidate.id === id);
                const familyId = familyOf(curriculum, id);
                const family = curriculum.families.find((candidate) => candidate.id === familyId);
                if (!skill || !family) return null;
                return (
                  <li key={id} className="flex items-center gap-3">
                    <IconTile tint={style.tint} color={style.ink} size="sm">
                      <Glyph name={family.glyph} className="h-4 w-4" />
                    </IconTile>
                    <span className="text-body font-medium">{skill.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

function ValueChain({ curriculum, cluster, body }: { curriculum: Curriculum; cluster: Cluster; body: string }) {
  const layers = Object.values(curriculum.clusters).sort((a, b) => b.stack_order - a.stack_order);
  return (
    <>
      <p className="t-body text-slate text-ink">{body}</p>
      <figure className="flex flex-col gap-2" aria-label="The AI value chain">
        <figcaption className="t-small font-medium flex justify-between">
          <span>Closer to the customer</span>
        </figcaption>
        <ol className="cascade flex flex-col gap-1.5">
          {layers.map((layer) => {
            const here = layer.id === cluster.id;
            const style = LAYER_STYLE[layer.stack_order] ?? LAYER_STYLE[1]!;
            return (
              <li
                key={layer.id}
                className={`flex items-center gap-3 rounded-panel border-2 px-3 py-3 transition ${here ? 'bg-paper shadow-card' : 'border-transparent bg-deep opacity-70'}`}
                style={here ? { borderColor: style.ink } : undefined}
                aria-current={here ? 'true' : undefined}
              >
                <IconTile tint={here ? style.tint : COLOR.paper} color={here ? style.ink : COLOR.slate} size="sm">
                  <Glyph name={layer.glyph} className="h-4 w-4" />
                </IconTile>
                <span className={`flex-1 t-body ${here ? 'font-medium' : 'font-medium text-slate'}`}>{layer.display_name}</span>
                {here && (
                  <span className="rounded-full px-3 py-1 text-small font-medium text-white" style={{ background: style.ink }}>
                    You sell here
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <p className="t-small font-medium">Closer to the silicon</p>
      </figure>
      <p className="t-small">
        <span className="font-medium text-ink">Who plays here:</span> {cluster.archetypal_vendors.join(', ')}
      </p>
    </>
  );
}

/** Real, cited customer proof for this layer and vertical. No link out: the full list lives on Skills, after onboarding. */
function InTheField({ signals }: { signals: FieldSignal[] }) {
  return (
    <section className="flex flex-col gap-2" aria-label="In the field">
      <p className="t-small font-medium">In the field</p>
      {signals.map((signal) => (
        <FieldSignalCard key={signal.id} signal={signal} />
      ))}
    </section>
  );
}
