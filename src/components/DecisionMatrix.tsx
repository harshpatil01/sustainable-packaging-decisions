import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { CRITERIA, PRESETS, itemRatings, rankItems } from "@/lib/scoring";

const SHORT: Record<string, string> = {
  cost: "Cost",
  functional: "Fit",
  foodContact: "Food",
  staff: "Staff",
  acceptance: "Customer",
  envPriority: "Env.",
};
const CYCLE_MS = 3600;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(q.matches);
    const on = () => setReduced(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return reduced;
}

/**
 * Hero decision matrix: six packaging switches rated on six synthetic
 * criteria, ranked by a weighted score from scoring.ts. It previews the three
 * priority lenses on its own (cycling until the visitor picks one or pauses)
 * and never changes the page's weights below. No cycling under reduced motion.
 */
export function DecisionMatrix() {
  const reduced = useReducedMotion();
  const [lens, setLens] = useState(1);
  const [auto, setAuto] = useState(true);
  const cycling = auto && !reduced;
  const preset = PRESETS[lens]!;
  const ranked = rankItems(preset.weights);
  const wmax = Math.max(...CRITERIA.map((c) => preset.weights[c.key]));

  useEffect(() => {
    if (!cycling) return;
    const id = window.setInterval(() => setLens((l) => (l + 1) % PRESETS.length), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [cycling]);

  // FLIP: rows slide from their previous position when the order changes.
  const rows = useRef(new Map<string, HTMLElement>());
  const tops = useRef(new Map<string, number>());
  const order = ranked.map((r) => r.item.id).join();
  useLayoutEffect(() => {
    rows.current.forEach((el, id) => {
      const top = el.offsetTop;
      const was = tops.current.get(id);
      tops.current.set(id, top);
      if (reduced || was === undefined || was === top) return;
      el.animate([{ transform: `translateY(${was - top}px)` }, { transform: "none" }], {
        duration: 560,
        easing: "cubic-bezier(.2,.8,.2,1)",
      });
    });
  }, [order, reduced]);

  return (
    <section className="pk-matrix" aria-labelledby="matrix-title">
      <div className="pk-matrix-head">
        <div>
          <p>Decision matrix · synthetic ratings</p>
          <h2 id="matrix-title">Which switch first?</h2>
        </div>
        <div className="pk-lenses" role="group" aria-label="Priority lens">
          {PRESETS.map((p, i) => (
            <button
              key={p.id}
              aria-pressed={i === lens}
              onClick={() => {
                setLens(i);
                setAuto(false);
              }}
            >
              {p.label.replace("-first", "")}
              {i === lens && cycling && (
                <i aria-hidden="true" style={{ animationDuration: CYCLE_MS + "ms" }} key={lens} />
              )}
            </button>
          ))}
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Switch</th>
            {CRITERIA.map((c) => (
              <th scope="col" key={c.key} title={c.label}>
                {SHORT[c.key]}
                <small>×{preset.weights[c.key]}</small>
              </th>
            ))}
            <th scope="col">Score</th>
          </tr>
        </thead>
        <tbody>
          {ranked.map(({ item, score }, i) => {
            const r = itemRatings(item);
            return (
              <tr
                key={item.id}
                ref={(el) => {
                  if (el) rows.current.set(item.id, el);
                  else rows.current.delete(item.id);
                }}
                className={i === 0 ? "lead" : ""}
              >
                <th scope="row">
                  <span>{i + 1}</span>
                  {item.use}
                </th>
                {CRITERIA.map((c) => (
                  <td key={c.key}>
                    <span
                      className="pk-cell"
                      data-r={r[c.key]}
                      style={{ opacity: wmax ? 0.35 + (0.65 * preset.weights[c.key]) / wmax : 1 }}
                    >
                      {r[c.key]}
                    </span>
                  </td>
                ))}
                <td className="pk-score">
                  <b>{score}</b>
                  <span aria-hidden="true">
                    <i style={{ width: score + "%" }} />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="pk-matrix-foot">
        <span>Ratings 1–5 · faded columns carry less weight · fictional deli</span>
        {!reduced && (
          <button type="button" aria-pressed={!auto} onClick={() => setAuto((a) => !a)}>
            {auto ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {auto ? "Pause lens preview" : "Cycle lenses"}
          </button>
        )}
      </div>
    </section>
  );
}
