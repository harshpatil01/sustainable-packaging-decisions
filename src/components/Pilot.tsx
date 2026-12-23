import { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { ITEMS } from "@/lib/scoring";
import { pilot } from "@/lib/pilot";
const money = (n: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n / 100);
const count = (n: number) => n.toLocaleString("en-IE");
const parse = (s: string) => (s.trim() ? Number(s) : NaN);

export function Pilot() {
  const [item, setItem] = useState(ITEMS[0]!);
  const [volume, setVolume] = useState(String(item.volume));
  const [delta, setDelta] = useState(String(Math.round(item.costDelta * 100)));
  const [budget, setBudget] = useState("500");
  const units = parse(volume);
  const plan = pilot(units, parse(delta), parse(budget));
  function select(next: typeof item) {
    setItem(next);
    setVolume(String(next.volume));
    setDelta(String(Math.round(next.costDelta * 100)));
  }
  function save() {
    if (!plan) return;
    const brief = [
      "Harbor Deli | Packaging pilot",
      "University Project (SRH University) · Illustrative assumptions",
      item.use + " — " + item.current + " to " + item.alternative,
      "Annual units: " + units,
      "Change per unit: " + money(parse(delta)),
      "Extra budget: " + money(parse(budget) * 100),
      "Units within budget: " + plan.quantity,
      "Pilot cost change: " + money(plan.spend),
      "Full switch cost change: " + money(plan.total),
      "Full switch funding gap: " + money(plan.gap),
      "Maximum extra price for all units (whole cents): " + money(plan.limit),
      "Assumes constant prices and one-for-one replacement. Check minimum orders, handling and suitability separately.",
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([brief], { type: "text/plain;charset=utf-8" }));
    a.download = "pilot-" + item.id + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <section className="pilot" aria-labelledby="planner">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl" id="planner">
            Pilot budget
          </h2>
          <button
            className="flex items-center gap-1 text-sm"
            onClick={() => {
              select(ITEMS[0]!);
              setBudget("500");
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
        <label>
          Packaging switch
          <select
            value={item.id}
            onChange={(e) => select(ITEMS.find((i) => i.id === e.target.value)!)}
          >
            {ITEMS.map((i) => (
              <option key={i.id} value={i.id}>
                {i.use} → {i.alternative}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-x-4 sm:grid-cols-3">
          <label>
            Annual units
            <input
              type="number"
              min="1"
              max="10000000"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
            />
          </label>
          <label>
            Δ cents per unit
            <input
              type="number"
              min="-100000"
              max="100000"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
            />
          </label>
          <label>
            Extra budget (€)
            <input
              type="number"
              min="0"
              max="100000000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </label>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Enter the supplier’s price difference in whole cents. Use a negative value for savings.
          Switching items reloads example prices and volumes.
        </p>
      </div>
      <div className="ticket">
        <div aria-live="polite">
          {plan ? (
            <>
              <p className="uppercase text-xs tracking-widest font-bold">Within budget</p>
              <p className="my-2">
                <strong className="text-4xl font-display">{count(plan.quantity)}</strong> of{" "}
                {count(units)} units
              </p>
              <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full bg-amber-300"
                  style={{ width: (100 * plan.quantity) / units + "%" }}
                />
              </div>
              <p className="my-3 text-sm">
                Pilot cost change <b>{money(plan.spend)}</b> · Full switch{" "}
                <b>{money(plan.total)}</b>
              </p>
              <p className="text-sm">
                {plan.gap
                  ? "For all units, add " +
                    money(plan.gap) +
                    " or negotiate an increase of at most " +
                    money(plan.limit) +
                    " per unit (whole cents)."
                  : "The full switch fits at this price. Confirm order minimums and suitability before buying."}
              </p>
            </>
          ) : (
            <p>
              Use whole numbers within the input limits. Annual volume must be positive and budget
              at least zero.
            </p>
          )}
        </div>
        <button
          onClick={save}
          disabled={!plan}
          className="mt-5 flex items-center gap-2 rounded-full bg-amber-300 px-5 py-2 text-sm font-bold text-slate-950 disabled:opacity-50"
        >
          <Download size={16} />
          Download pilot brief
        </button>
      </div>
    </section>
  );
}
