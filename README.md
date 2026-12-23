# Sustainable Packaging

**Packaging Strategy & Decision Analysis**

Logistics case analysis of a speciality food retailer, explored here as a weighted decision model for phasing in lower-impact packaging. An interactive learning prototype that compares three approaches a fictional small deli could take, using a transparent weighted-scoring model and fully synthetic data.

> **Synthetic data notice:** Every number, rating and score in this project is invented for illustration. Nothing here is a measured fact, a life-cycle result, a cost forecast, or a real recommendation. The demo scenario (Harbor Deli) is fictional and does not represent any real company.

## Context

- **Origin:** University Project, SRH University, course *Strategic Logistics Management*, on the Zingerman's Delicatessen case. The original coursework was a collaborative team project; I do not claim sole authorship of that analysis.
- **This rebuild:** An independent interactive learning rebuild made in 2026, informed by the course project. It was created with Lovable and AI assistance.
- **What is not included:** The original teaching case, course slides, case facts, quotations, the team's scores and the team's conclusions are not reproduced. The scenario ("Harbor Deli") and all data are fictional.

**Reconstructed project question (summary, not a quotation):** How can a small deli phase in lower-impact packaging while balancing cost, functional fit, food-contact needs, staff effort, and customer acceptance?

## Demo

Live demo: [sustainable-packaging-decisions.lovable.app](https://sustainable-packaging-decisions.lovable.app). Code: [github.com/harshpatil01/sustainable-packaging-decisions](https://github.com/harshpatil01/sustainable-packaging-decisions). This is a learning prototype; all data, ratings and scores are synthetic and illustrative.

## What it demonstrates

- Turning a vague sustainability goal into explicit, comparable criteria (multi-criteria decision analysis)
- Spreadsheet-style data modeling with visible, simple calculations
- Supply-chain sustainability concepts such as staged change and trade-offs between cost, operations and customers

## Pilot budget

**University Project (SRH University)** · Rebuilt as an interactive demo in 2026 with AI assistance.

Choose an item and enter annual units, a price change in whole euro cents and an additional budget in whole euros. Download the assumptions and result as a text brief. The inputs stay in the tab and leave the case rankings unchanged.

For positive price changes, divide the extra budget in cents by the unit increase, round down and cap at annual demand. With a flat or lower price, all units fit. For example, €500 covers 12,500 of 38,000 fictional bags at four extra cents each. This calculation excludes minimum orders, setup, shipping and suitability checks. It measures affordability only.

## Features

- Overview of the fictional scenario and the reconstructed question
- Table of six synthetic packaging items with current/alternative packs, invented volumes, illustrative unit-cost differences, and 1–5 ratings
- Three neutrally framed approaches: **Narrow pilot**, **Operationally ready items**, **Broad staged rollout**, each with synthetic ratings
- Three priority presets (**Cost-first**, **Balanced**, **Sustainability-first**) plus weight sliders (0–3) that re-rank approaches and items live, with ▲/▼ rank changes vs. Balanced
- "What wins under each lens": the top approach and top three items for each preset
- Cost vs. fit chart: each item's weighted score against its hypothetical annual cost difference
- Phased rollout: items ordered by current score into three phases (two items each), with per-phase and cumulative hypothetical annual cost difference
- A one-line key takeaway that updates with the current weights
- Formula, assumptions, limitations, provenance note and "What I learned" shown on the page
- Responsive, keyboard-accessible layout with a skip link, labelled controls and a live-updating ranking

## Stack

TanStack Start (React 19), TypeScript, Vite, Tailwind CSS v4. No backend, no database; all data lives in a single TypeScript module.

## Data and assumptions

- Annual volumes and unit-cost differences (EUR) are invented.
- Ratings are invented 1–5 judgments where 5 is more favorable.
- **Food-contact rating** is only a planning prompt (5 = fewer questions to check). It is not a food safety or compliance assessment. Any changed food-contact packaging would need supplier documentation and food-safety review.
- **Environmental priority** is an invented planning priority, not a measured environmental outcome or life-cycle assessment.
- **Hypothetical annual difference** = synthetic volume × illustrative unit-cost difference. This is arithmetic on invented inputs, not a cost forecast or savings estimate.

## Approach and scoring

Each approach has a synthetic 1–5 rating on six criteria: cost compatibility, functional fit, food-contact prompt, low staff effort, customer acceptance and environmental priority. The user sets a weight from 0 to 3 for each.

```
score = ( Σ(weight × rating) / Σ(weight) − 1 ) / 4 × 100
```

This is a weighted average rescaled to 0–100. Packaging items use the same formula; their cost rating is derived from the unit-cost difference (5 if it costs the same or less, falling to 1 above +€0.10 per unit). Differences of less than about 10 points are within the noise of invented ratings and should not be read as meaningful. Scores do not show actual environmental impact, cost savings, customer adoption or decision outcomes.

## How to run

```bash
bun install
bun run dev      # starts the dev server
bun run build    # production build
```

## Project structure

```
src/
  lib/scoring.ts      # synthetic items, approaches, presets, scoring formula
  routes/index.tsx    # the single-page dashboard
  routes/__root.tsx   # page shell, fonts, site metadata
  styles.css          # design tokens and Tailwind v4 setup
```

## Limitations

- All inputs are synthetic; no supplier quotes, sales data or measurements were used.
- A linear weighted sum hides interactions between criteria and assumes they are independent.
- The ratings reflect one person's illustrative judgment and are easy to challenge.
- Food-contact suitability and customer acceptance would need real documentation, review and observation.
- This is a learning prototype, not a deployed tool or real recommendation.

## What I learned

- Framing a sustainability goal as explicit, comparable criteria
- Breaking a change into stages so lower-risk items can be tested before harder ones
- Making assumptions visible so a decision can be challenged, not just accepted
- How sensitive rankings are to weights: the lens matters as much as the data
- Working collaboratively on structured analysis, then rebuilding it independently as an interactive tool

## Licence

Code released under the [MIT License](LICENSE) © 2026 Harsh Patil. The licence covers this rebuild's code and synthetic data only; it does not cover the original SRH University coursework or teaching case, which are not included.
