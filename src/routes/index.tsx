import { Pilot } from "@/components/Pilot";
import { DecisionMatrix } from "@/components/DecisionMatrix";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  CRITERIA,
  ITEMS,
  PRESETS,
  STRATEGIES,
  annualCostDelta,
  buildPhases,
  rankItems,
  rankStrategies,
  type CriterionKey,
  type Weights,
} from "@/lib/scoring";

const TITLE = "Sustainable Packaging · Packaging Strategy & Decision Analysis";
const DESC =
  "Logistics case analysis of a speciality food retailer, explored as a weighted decision model for phasing in lower-impact packaging. Learning prototype with synthetic data; independent 2026 rebuild of SRH University Strategic Logistics Management coursework.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "twitter:title", content: "Sustainable Packaging" },
      { property: "og:title", content: "Sustainable Packaging" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const eur = (n: number) =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(n);
const eur0 = (n: number) =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    signDisplay: "always",
  }).format(n);

const BASE_WEIGHTS = PRESETS.find((p) => p.id === "balanced")!.weights;

function RankDelta({ delta }: { delta: number }) {
  if (delta === 0) return <span className="text-xs text-muted-foreground">=</span>;
  return (
    <span
      className={`text-xs font-semibold ${delta > 0 ? "text-primary" : "text-destructive"}`}
      aria-label={`${delta > 0 ? "up" : "down"} ${Math.abs(delta)} vs Balanced`}
    >
      {delta > 0 ? "▲" : "▼"}
      {Math.abs(delta)}
    </span>
  );
}

function TradeoffChart({
  data,
}: {
  data: { id: string; label: string; score: number; annual: number }[];
}) {
  const W = 560,
    H = 300,
    L = 56,
    R = 16,
    T = 28,
    B = 44;
  const maxA = Math.max(...data.map((d) => Math.abs(d.annual)), 100);
  const x = (s: number) => L + (s / 100) * (W - L - R);
  const y = (a: number) => T + ((maxA - a) / (2 * maxA)) * (H - T - B);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Scatter chart of weighted score versus hypothetical annual cost difference per item"
    >
      <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} className="stroke-border" strokeDasharray="4 4" />
      <line x1={L} x2={L} y1={T} y2={H - B} className="stroke-border" />
      <line x1={L} x2={W - R} y1={H - B} y2={H - B} className="stroke-border" />
      {[0, 25, 50, 75, 100].map((t) => (
        <text
          key={t}
          x={x(t)}
          y={H - B + 16}
          textAnchor="middle"
          className="fill-muted-foreground text-[10px]"
        >
          {t}
        </text>
      ))}
      {[maxA, 0, -maxA].map((t) => (
        <text
          key={t}
          x={L - 6}
          y={y(t) + 3}
          textAnchor="end"
          className="fill-muted-foreground text-[10px]"
        >
          {eur0(t)}
        </text>
      ))}
      <text
        x={(L + W - R) / 2}
        y={H - 6}
        textAnchor="middle"
        className="fill-muted-foreground text-[11px]"
      >
        Weighted score (higher = better fit) →
      </text>
      <text x={W - R} y={T + 10} textAnchor="end" className="fill-muted-foreground text-[10px]">
        costs more ↑
      </text>
      <text x={W - R} y={H - B - 6} textAnchor="end" className="fill-muted-foreground text-[10px]">
        costs less ↓
      </text>
      {data.map((d) => (
        <g key={d.id}>
          <circle
            cx={x(d.score)}
            cy={y(d.annual)}
            r={7}
            className="fill-primary stroke-card transition-all"
            strokeWidth={2}
          />
          <text
            x={x(d.score)}
            y={y(d.annual) - 11}
            textAnchor="middle"
            className="fill-foreground text-[11px] font-medium"
          >
            {d.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Index() {
  const [presetId, setPresetId] = useState("balanced");
  const [weights, setWeights] = useState<Weights>(BASE_WEIGHTS);

  const results = useMemo(() => rankStrategies(weights), [weights]);
  const itemRank = useMemo(() => rankItems(weights), [weights]);
  const phases = useMemo(() => buildPhases(weights), [weights]);
  const baseStratRank = useMemo(() => rankStrategies(BASE_WEIGHTS).map((r) => r.s.id), []);
  const baseItemRank = useMemo(() => rankItems(BASE_WEIGHTS).map((r) => r.item.id), []);
  const presetSummary = useMemo(
    () =>
      PRESETS.map((p) => ({
        p,
        strat: rankStrategies(p.weights)[0]!,
        items: rankItems(p.weights).slice(0, 3),
      })),
    [],
  );
  const lensLabel = PRESETS.find((p) => p.id === presetId)?.label ?? "Custom";
  const top = results[0]!;
  const topItem = itemRank[0]!;
  const takeaway = Object.values(weights).every((v) => v === 0)
    ? "Set at least one weight above 0 to see a takeaway."
    : `Under ${lensLabel} weights, “${top.s.name}” leads (${top.score}/100), “${topItem.item.use}” is the strongest first item, and phase 1 changes the hypothetical annual cost by ${eur0(phases[0]!.cumulative)}.`;
  const wsum = Object.values(weights).reduce((a, b) => a + b, 0);

  const setWeight = (k: CriterionKey, v: number) => {
    setPresetId("custom");
    setWeights((w) => ({ ...w, [k]: v }));
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header className="mx-auto max-w-6xl px-5">
        <nav className="flex flex-wrap items-center justify-between gap-3 py-5 text-sm">
          <strong className="font-display text-lg leading-tight sm:text-xl">Sustainable Packaging</strong>
          <div className="flex gap-4">
            <a href="#compare">Priorities</a>
            <a href="#phases">Rollout</a>
            <a href="#prov">Source</a>
          </div>
        </nav>
        <div className="deli">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest">
              Packaging decisions · Synthetic data
            </p>
            <h1 className="font-display">
              How far can your <em>budget</em> go?
            </h1>
            <p className="max-w-lg">
              Try a supplier quote and see how many packs you can switch this year. Then compare six
              alternatives by cost, fit and staff effort.
            </p>
          </div>
          <DecisionMatrix />
        </div>
        <p className="my-4 text-xs text-muted-foreground">
          University Project (SRH University) · Rebuilt as an interactive demo in 2026 with Lovable and
          AI assistance · Fictional deli
        </p>
      </header>
      <main id="main" className="mx-auto max-w-6xl space-y-12 px-5 pb-20">
        <div>
          <Pilot />
          <p className="mt-3 text-xs text-muted-foreground">
            Assumes one-for-one replacement at a fixed price. Excludes freight, minimum orders and
            setup costs. The rankings below use the original synthetic inputs.
          </p>
        </div>
        <div className="rounded-2xl bg-primary p-6 text-primary-foreground" aria-live="polite">
          <h2 className="mb-2 font-display text-2xl">Case comparison · {lensLabel}</h2>
          {takeaway}
        </div>
        <section aria-labelledby="scenario" className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 id="scenario" className="section-title">
              The fictional scenario
            </h2>
            <p className="mt-3 text-muted-foreground">
              <em>Harbor Deli</em> is an invented small neighborhood deli selling sandwiches, soups,
              sliced meats and hot drinks for take-away. It wants to move toward lower-impact
              packaging without disrupting service or margins.
            </p>
          </div>
          <blockquote className="rounded-lg border-l-4 border-primary bg-card p-6">
            <p className="eyebrow">Reconstructed project question (summary)</p>
            <p className="mt-2 font-display text-xl leading-snug">
              How can a small deli phase in lower-impact packaging while balancing cost, functional
              fit, food-contact needs, staff effort, and customer acceptance?
            </p>
          </blockquote>
        </section>

        <section aria-labelledby="items">
          <h2 id="items" className="section-title">
            Packaging items and alternatives
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            Ratings are 1–5 (5 = more favorable). The food-contact rating is only a planning prompt,{" "}
            <strong>not</strong> a food safety or compliance assessment.
          </p>
          <div className="mt-5 overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[900px] text-left text-sm">
              <caption className="sr-only">
                Synthetic packaging items with illustrative ratings
              </caption>
              <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  {[
                    "Item / use",
                    "Current → alternative",
                    "Annual volume",
                    "Unit-cost diff.",
                    "Hypothetical annual diff.",
                    "Functional (1–5)",
                    "Food-contact prompt (1–5)",
                    "Staff effort (1–5)",
                    "Acceptance (1–5)",
                    "Env. priority (1–5)",
                  ].map((h) => (
                    <th key={h} scope="col" className="px-3 py-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((i) => (
                  <tr key={i.id} className="border-t border-border">
                    <th scope="row" className="px-3 py-3 font-medium">
                      {i.use}
                    </th>
                    <td className="px-3 py-3">
                      {i.current} <span className="text-muted-foreground">→</span> {i.alternative}
                    </td>
                    <td className="px-3 py-3 tabular-nums">{i.volume.toLocaleString("en-US")}</td>
                    <td className="px-3 py-3 tabular-nums">
                      {i.costDelta >= 0 ? "+" : ""}
                      {eur(i.costDelta)}
                    </td>
                    <td className="px-3 py-3 tabular-nums">{eur0(annualCostDelta(i))}</td>
                    {[i.functional, i.foodContact, i.staff, i.acceptance, i.envPriority].map(
                      (v, k) => (
                        <td key={k} className="px-3 py-3 tabular-nums">
                          {v}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Hypothetical annual diff. = volume × unit-cost difference (positive = alternative costs
            more).
          </p>
        </section>

        <section aria-labelledby="strategies">
          <h2 id="strategies" className="section-title">
            Three transition approaches
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {STRATEGIES.map((s) => (
              <article
                key={s.id}
                className="flex flex-col rounded-lg border border-border bg-card p-5"
              >
                <h3 className="font-display text-xl">{s.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.summary}</p>
                <p className="mt-3 text-sm">
                  <span className="eyebrow">Example scope</span>
                  <br />
                  {s.scope}
                </p>
                <ul className="mt-4 space-y-1 text-sm">
                  {CRITERIA.map((c) => (
                    <li
                      key={c.key}
                      className="flex justify-between border-b border-dashed border-border py-1"
                    >
                      <span>{c.label}</span>
                      <span className="tabular-nums font-medium">{s.ratings[c.key]} / 5</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted-foreground">{s.rationale}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="compare"
          className="grid gap-8 lg:grid-cols-[1fr_1.2fr] [&>*]:min-w-0"
        >
          <div>
            <h2 id="compare" className="section-title">
              Adjust priorities
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Pick a lens or set your own weights (0–3). Everything on the page updates instantly;
              arrows show rank changes vs. Balanced.
            </p>
            <fieldset className="mt-4">
              <legend className="eyebrow">Scenario lens</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={presetId === p.id}
                    onClick={() => {
                      setPresetId(p.id);
                      setWeights(p.weights);
                    }}
                    className="chip"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="mt-6 space-y-4">
              {CRITERIA.map((c) => (
                <div key={c.key}>
                  <div className="flex justify-between text-sm">
                    <label htmlFor={`w-${c.key}`} className="font-medium">
                      {c.label}
                    </label>
                    <span className="tabular-nums text-muted-foreground">
                      weight {weights[c.key]}
                      {wsum > 0 ? ` · ${Math.round((weights[c.key] / wsum) * 100)}%` : ""}
                    </span>
                  </div>
                  <input
                    id={`w-${c.key}`}
                    type="range"
                    min={0}
                    max={3}
                    step={1}
                    value={weights[c.key]}
                    onChange={(e) => setWeight(c.key, Number(e.target.value))}
                    aria-describedby={`h-${c.key}`}
                    className="mt-1 w-full accent-primary"
                  />
                  <p id={`h-${c.key}`} className="text-xs text-muted-foreground">
                    {c.help}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <h3 className="font-display text-2xl">Illustrative comparison</h3>
            <ol className="mt-5 space-y-5" aria-live="polite">
              {results.map(({ s, score }, idx) => (
                <li key={s.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium">
                      {idx + 1}. {s.name} <RankDelta delta={baseStratRank.indexOf(s.id) - idx} />
                    </span>
                    <span
                      className="font-display text-2xl tabular-nums"
                      aria-label={`Illustrative score ${score} out of 100`}
                    >
                      {score}
                      <span className="text-sm text-muted-foreground"> / 100</span>
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-muted" aria-hidden="true">
                    <div
                      className="h-2 rounded-full bg-primary transition-all"
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
            {wsum === 0 && (
              <p className="mt-4 text-sm text-destructive">
                All weights are zero — set at least one weight above 0.
              </p>
            )}
            <div className="mt-6 rounded-md bg-muted p-4 text-sm">
              <p className="eyebrow">How the score is calculated</p>
              <p className="mt-2 font-mono text-xs">
                score = (Σ weight × rating ÷ Σ weight − 1) ÷ 4 × 100
              </p>
              <p className="mt-2 text-muted-foreground">
                A weighted average of the six 1–5 ratings, rescaled to 0–100. Items use the same
                formula; their cost rating is derived from the unit-cost difference.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="lenses">
          <h2 id="lenses" className="section-title">
            What wins under each lens
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Arrows show rank changes vs. the Balanced lens.
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {presetSummary.map(({ p, strat, items }) => (
              <article
                key={p.id}
                className={`rounded-lg border bg-card p-5 ${presetId === p.id ? "border-primary ring-1 ring-primary" : "border-border"}`}
              >
                <h3 className="font-display text-xl">{p.label}</h3>
                <p className="mt-3 text-sm">
                  <span className="eyebrow">Top approach</span>
                  <br />
                  {strat.s.name} · {strat.score}/100
                </p>
                <p className="mt-3 eyebrow">Top items</p>
                <ol className="mt-1 space-y-1 text-sm">
                  {items.map((r, i) => (
                    <li key={r.item.id} className="flex justify-between gap-2">
                      <span>
                        {i + 1}. {r.item.use}{" "}
                        <RankDelta delta={baseItemRank.indexOf(r.item.id) - i} />
                      </span>
                      <span className="tabular-nums text-muted-foreground">{r.score}</span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="tradeoff"
          className="grid gap-8 lg:grid-cols-[1.4fr_1fr] [&>*]:min-w-0"
        >
          <div className="rounded-lg border border-border bg-card p-4">
            <h2 id="tradeoff" className="section-title">
              Cost vs. fit, per item
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Lens: {lensLabel}. Best trade-offs sit bottom-right.
            </p>
            <div className="mt-3">
              <TradeoffChart
                data={itemRank.map((r) => ({
                  id: r.item.id,
                  label: r.item.use.split(" ")[0]!.replace("Carry-out", "Bag"),
                  score: r.score,
                  annual: r.annual,
                }))}
              />
            </div>
          </div>
          <div>
            <h3 className="font-display text-xl">Item ranking</h3>
            <ol className="mt-3 space-y-2 text-sm">
              {itemRank.map((r, i) => (
                <li
                  key={r.item.id}
                  className="flex items-baseline justify-between gap-3 border-b border-dashed border-border py-1"
                >
                  <span className="min-w-0">
                    {i + 1}. {r.item.use} <RankDelta delta={baseItemRank.indexOf(r.item.id) - i} />
                  </span>
                  <span className="shrink-0 tabular-nums">
                    <strong>{r.score}</strong> ·{" "}
                    <span className="text-muted-foreground">{eur0(r.annual)}/yr</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="phases">
          <h2 id="phases" className="section-title">
            Phased rollout
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Items are ordered by current weighted score (ties: lower cost first), two per phase.
          </p>
          <ol className="mt-5 grid gap-5 md:grid-cols-3">
            {phases.map((ph) => (
              <li key={ph.phase} className="relative rounded-lg border border-border bg-card p-5">
                <p className="eyebrow">Phase {ph.phase}</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {ph.items.map((r) => (
                    <li key={r.item.id}>
                      {r.item.alternative}{" "}
                      <span className="text-muted-foreground">({r.score})</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-4 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">This phase</dt>
                    <dd className="tabular-nums">{eur0(ph.phaseDelta)}/yr</dd>
                  </div>
                  <div className="flex justify-between font-medium">
                    <dt>Cumulative</dt>
                    <dd className="tabular-nums">{eur0(ph.cumulative)}/yr</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="limits" className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 id="limits" className="section-title">
              Limitations
            </h2>
            <ul className="prose-list mt-3">
              <li>
                All inputs are synthetic; no supplier quotes, sales data or measurements were used.
                Costs are hypothetical arithmetic, not forecasts or savings.
              </li>
              <li>
                Scores and phases are illustrative; differences under ~10 points are within the
                noise of invented ratings.
              </li>
              <li>
                Environmental priority is an invented 1–5 judgment, not a measured environmental
                outcome or life-cycle assessment.
              </li>
              <li>A linear weighted sum hides trade-offs and assumes criteria are independent.</li>
              <li>
                The food-contact rating is an invented planning prompt; real suitability would need
                supplier documentation and food safety and regulatory checks.
              </li>
              <li>Customer acceptance would need real observation or surveys.</li>
            </ul>
          </div>
          <div>
            <h2 className="section-title">What I learned</h2>
            <ul className="prose-list mt-3">
              <li>Framing a vague sustainability goal as explicit, comparable criteria.</li>
              <li>
                Breaking a change into stages so lower-risk items can be tested before harder ones.
              </li>
              <li>
                Making assumptions visible so a decision can be challenged, not just accepted.
              </li>
              <li>How sensitive rankings are to weights — the lens matters as much as the data.</li>
              <li>
                Working collaboratively on structured analysis, then rebuilding it independently as
                a tool.
              </li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="prov" className="rounded-lg border border-border bg-card p-6">
          <h2 id="prov" className="section-title">
            Source and provenance
          </h2>
          <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
            This is an independent 2026 interactive learning rebuild, informed by a collaborative
            team project in the course Strategic Logistics Management at SRH University on the
            Zingerman's Delicatessen case. The original coursework was completed as a team. This
            demo uses a fictional deli (Harbor Deli) and invented data, ratings and scoring. No case
            data, figures or conclusions from the original teaching case are reproduced.
          </p>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl space-y-1 px-6 py-8 text-sm text-muted-foreground">
          <p>
            Built by Harsh Patil ·{" "}
            <a
              className="underline hover:text-foreground"
              href="https://linkedin.com/in/harshpatil05"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>{" "}
            ·{" "}
            <a
              className="underline hover:text-foreground"
              href="https://github.com/harshpatil01"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
