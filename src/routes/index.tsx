import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  CRITERIA,
  ITEMS,
  PRESETS,
  STRATEGIES,
  annualCostDelta,
  weightedScore,
  type CriterionKey,
  type Weights,
} from "@/lib/scoring";

const TITLE = "Sustainable Packaging Decision Explorer — Learning Prototype";
const DESC =
  "Interactive weighted decision analysis for a fictional deli's packaging transition. Synthetic data; rebuilt in 2026 from an SRH Hamburg university project.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const eur = (n: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(n);
const eur0 = (n: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0, signDisplay: "always" }).format(n);

function Synthetic() {
  return <span className="synthetic-tag">synthetic</span>;
}

function Index() {
  const [presetId, setPresetId] = useState("equal");
  const [weights, setWeights] = useState<Weights>(PRESETS[0]!.weights);

  const results = useMemo(
    () =>
      STRATEGIES.map((s) => ({ s, score: weightedScore(s.ratings, weights) })).sort((a, b) => b.score - a.score),
    [weights],
  );
  const wsum = Object.values(weights).reduce((a, b) => a + b, 0);

  const setWeight = (k: CriterionKey, v: number) => {
    setPresetId("custom");
    setWeights((w) => ({ ...w, [k]: v }));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>

      <div className="border-b border-border bg-notice text-notice-foreground">
        <p className="mx-auto max-w-6xl px-6 py-2 text-sm">
          <strong>Learning prototype.</strong> Fictional scenario, synthetic data. Not a real recommendation, and no real company is represented.
        </p>
      </div>

      <header className="mx-auto max-w-6xl px-6 pb-10 pt-14">
        <p className="eyebrow">University Project · SRH Hamburg · Strategic Logistics Management</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl leading-tight md:text-6xl">
          Sustainable Packaging Decision Explorer
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          A 2026 interactive rebuild showing structured decision analysis: a synthetic data table, three transition
          approaches, and a transparent weighted-scoring model you can adjust.
        </p>
        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Demonstrates", "Multi-criteria decision analysis and trade-off reasoning"],
            ["Skills", "Spreadsheet-style data modeling, transparent calculations"],
            ["Concepts", "Packaging sustainability, phased supply-chain change"],
          ].map(([t, d]) => (
            <div key={t} className="rounded-lg border border-border bg-card p-4">
              <dt className="eyebrow">{t}</dt>
              <dd className="mt-1 text-sm">{d}</dd>
            </div>
          ))}
        </dl>
      </header>

      <main id="main" className="mx-auto max-w-6xl space-y-16 px-6 pb-20">
        <section aria-labelledby="scenario" className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 id="scenario" className="section-title">The fictional scenario</h2>
            <p className="mt-3 text-muted-foreground">
              <em>Harbor Deli</em> is an invented small neighborhood deli selling sandwiches, soups, sliced meats and
              hot drinks for take-away. It wants to move toward lower-impact packaging without disrupting service or
              margins. Every name and number here is made up for illustration.
            </p>
          </div>
          <blockquote className="rounded-lg border-l-4 border-primary bg-card p-6">
            <p className="eyebrow">Reconstructed project question (summary)</p>
            <p className="mt-2 font-display text-xl leading-snug">
              How can a small deli phase in lower-impact packaging while balancing cost, functional fit, food-contact
              needs, staff effort, and customer acceptance?
            </p>
          </blockquote>
        </section>

        <section aria-labelledby="items">
          <h2 id="items" className="section-title">Packaging items and alternatives <Synthetic /></h2>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            All volumes, unit-cost differences and 1–5 ratings below are invented for illustration (5 = more favorable). The
            food-contact rating is only a planning prompt, <strong>not</strong> a food safety or compliance assessment. The
            environmental-priority rating is <strong>not</strong> a measured environmental outcome or life-cycle result.
          </p>
          <div className="mt-5 overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[900px] text-left text-sm">
              <caption className="sr-only">Synthetic packaging items with illustrative ratings</caption>
              <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  {["Item / use", "Current → alternative", "Annual volume (synthetic)", "Unit-cost diff. (illustrative)", "Hypothetical annual diff.", "Functional (1–5)", "Food-contact prompt (1–5)", "Staff effort (1–5)", "Acceptance (1–5)", "Env. priority (1–5)"].map((h) => (
                    <th key={h} scope="col" className="px-3 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((i) => (
                  <tr key={i.id} className="border-t border-border">
                    <th scope="row" className="px-3 py-3 font-medium">{i.use}</th>
                    <td className="px-3 py-3">{i.current} <span className="text-muted-foreground">→</span> {i.alternative}</td>
                    <td className="px-3 py-3 tabular-nums">{i.volume.toLocaleString("en-US")}</td>
                    <td className="px-3 py-3 tabular-nums">{i.costDelta >= 0 ? "+" : ""}{eur(i.costDelta)}</td>
                    <td className="px-3 py-3 tabular-nums">{eur0(annualCostDelta(i))}</td>
                    {[i.functional, i.foodContact, i.staff, i.acceptance, i.envPriority].map((v, k) => (
                      <td key={k} className="px-3 py-3 tabular-nums">{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Hypothetical annual diff. = synthetic volume × illustrative unit-cost difference. This is arithmetic on invented inputs, not a cost forecast or savings estimate. Positive = alternative costs more.</p>
        </section>

        <section aria-labelledby="strategies">
          <h2 id="strategies" className="section-title">Three transition approaches <Synthetic /></h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {STRATEGIES.map((s) => (
              <article key={s.id} className="flex flex-col rounded-lg border border-border bg-card p-5">
                <h3 className="font-display text-xl">{s.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.summary}</p>
                <p className="mt-3 text-xs text-muted-foreground">Ratings below are synthetic (1–5).</p>
                <p className="mt-3 text-sm"><span className="eyebrow">Example scope</span><br />{s.scope}</p>
                <ul className="mt-4 space-y-1 text-sm">
                  {CRITERIA.map((c) => (
                    <li key={c.key} className="flex justify-between border-b border-dashed border-border py-1">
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

        <section aria-labelledby="compare" className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="compare" className="section-title">Adjust priorities</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Pick a stakeholder lens or set your own weights (0–3). The ranking updates instantly.
            </p>
            <fieldset className="mt-4">
              <legend className="eyebrow">Scenario lens</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={presetId === p.id}
                    onClick={() => { setPresetId(p.id); setWeights(p.weights); }}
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
                    <label htmlFor={`w-${c.key}`} className="font-medium">{c.label}</label>
                    <span className="tabular-nums text-muted-foreground">
                      weight {weights[c.key]}{wsum > 0 ? ` · ${Math.round((weights[c.key] / wsum) * 100)}%` : ""}
                    </span>
                  </div>
                  <input
                    id={`w-${c.key}`}
                    type="range" min={0} max={3} step={1}
                    value={weights[c.key]}
                    onChange={(e) => setWeight(c.key, Number(e.target.value))}
                    aria-describedby={`h-${c.key}`}
                    className="mt-1 w-full accent-primary"
                  />
                  <p id={`h-${c.key}`} className="text-xs text-muted-foreground">{c.help}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <h3 className="font-display text-2xl">Illustrative comparison <Synthetic /></h3>
            <ol className="mt-5 space-y-5" aria-live="polite">
              {results.map(({ s, score }, idx) => (
                <li key={s.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium">{idx + 1}. {s.name}</span>
                    <span className="font-display text-2xl tabular-nums" aria-label={`Illustrative score ${score} out of 100`}>{score}<span className="text-sm text-muted-foreground"> / 100</span></span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-muted" aria-hidden="true">
                    <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${score}%` }} />
                  </div>
                </li>
              ))}
            </ol>
            {wsum === 0 && <p className="mt-4 text-sm text-destructive">All weights are zero — set at least one weight above 0.</p>}
            <div className="mt-6 rounded-md bg-muted p-4 text-sm">
              <p className="eyebrow">How the score is calculated</p>
              <p className="mt-2 font-mono text-xs">score = (Σ weight × rating ÷ Σ weight − 1) ÷ 4 × 100</p>
              <p className="mt-2 text-muted-foreground">
                A weighted average of the six 1–5 ratings, rescaled to 0–100. Small differences (under ~10 points) are
                within the noise of invented ratings and should not be read as meaningful.
              </p>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Assumptions: ratings and weights are illustrative judgments. Scores do not establish actual environmental
              impact, cost savings, or customer adoption.
            </p>
          </div>
        </section>

        <section aria-labelledby="limits" className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 id="limits" className="section-title">Limitations</h2>
            <ul className="prose-list mt-3">
              <li>All inputs are synthetic; no supplier quotes, sales data or measurements were used.</li>
              <li>Environmental priority is an invented 1–5 judgment, not a measured environmental outcome or life-cycle assessment.</li>
              <li>A linear weighted sum hides trade-offs and assumes criteria are independent.</li>
              <li>The food-contact rating is an invented planning prompt; real suitability would need supplier documentation and food safety and regulatory checks.</li>
              <li>Customer acceptance would need real observation or surveys.</li>
            </ul>
          </div>
          <div>
            <h2 className="section-title">What I learned</h2>
            <ul className="prose-list mt-3">
              <li>Framing a vague sustainability goal as explicit, comparable criteria.</li>
              <li>Breaking a change into stages so lower-risk items can be tested before harder ones.</li>
              <li>Making assumptions visible so a decision can be challenged, not just accepted.</li>
              <li>How sensitive rankings are to weights — the lens matters as much as the data.</li>
              <li>Working collaboratively on structured analysis, then rebuilding it independently as a tool.</li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="prov" className="rounded-lg border border-border bg-card p-6">
          <h2 id="prov" className="section-title">Source and provenance</h2>
          <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
            This is an independent 2026 interactive learning rebuild, informed by a collaborative team project in the
            course Strategic Logistics Management at SRH Hamburg. The original coursework was completed as a team. This
            demo uses a fictional deli (Harbor Deli) and invented data, ratings and scoring. The original course case
            and its details, course materials, and the team's scores and conclusions are not reproduced.
          </p>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl space-y-1 px-6 py-8 text-sm text-muted-foreground">
          <p>University Project (SRH Hamburg) · Rebuilt as an interactive demo in 2026.</p>
          <p>Created with Lovable and AI assistance.</p>
          <p>All data is synthetic and illustrative. Fictional scenario; no real company is represented.</p>
        </div>
      </footer>
    </div>
  );
}
