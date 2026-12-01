// All values in this module are SYNTHETIC and ILLUSTRATIVE. They are invented for a
// fictional scenario and are not measurements, life-cycle data, or real prices.

export type CriterionKey = "cost" | "functional" | "foodContact" | "staff" | "acceptance" | "envPriority";

export const CRITERIA: { key: CriterionKey; label: string; help: string }[] = [
  { key: "cost", label: "Cost compatibility", help: "5 = little or no added unit cost (synthetic)" },
  { key: "functional", label: "Functional fit", help: "5 = performs like the current pack (synthetic)" },
  { key: "foodContact", label: "Food-contact fit", help: "Invented planning prompt; 5 = fewer food-contact questions to check. Not a food safety or compliance assessment." },
  { key: "staff", label: "Low staff effort", help: "5 = minimal change to staff routines (synthetic)" },
  { key: "acceptance", label: "Customer acceptance", help: "5 = expected to be well received (synthetic)" },
  { key: "envPriority", label: "Environmental priority", help: "Invented planning priority; not a measured environmental outcome." },
];

export type Weights = Record<CriterionKey, number>;

export interface PackItem {
  id: string;
  use: string;
  current: string;
  alternative: string;
  volume: number; // synthetic units / year
  costDelta: number; // illustrative EUR per unit, + = alternative costs more
  functional: number; // 1-5
  foodContact: number; // 1-5 (5 = easy / no direct food contact)
  staff: number; // 1-5 (5 = low effort)
  acceptance: number; // 1-5
  envPriority: number; // 1-5 illustrative
}

export const ITEMS: PackItem[] = [
  { id: "bag", use: "Carry-out bag", current: "Plastic film bag", alternative: "Recycled-paper bag", volume: 38000, costDelta: 0.04, functional: 4, foodContact: 5, staff: 5, acceptance: 4, envPriority: 4 },
  { id: "cup", use: "Hot drink cup", current: "Plastic-lined paper cup", alternative: "Aqueous-coated cup", volume: 22000, costDelta: 0.03, functional: 4, foodContact: 3, staff: 5, acceptance: 4, envPriority: 3 },
  { id: "clam", use: "Sandwich container", current: "Foam clamshell", alternative: "Molded-fiber clamshell", volume: 26000, costDelta: 0.09, functional: 3, foodContact: 2, staff: 4, acceptance: 4, envPriority: 5 },
  { id: "wrap", use: "Deli meat wrap", current: "Plastic-coated sheet", alternative: "Uncoated butcher paper", volume: 15000, costDelta: 0.01, functional: 3, foodContact: 2, staff: 3, acceptance: 3, envPriority: 3 },
  { id: "cutlery", use: "Cutlery", current: "Plastic set", alternative: "Wooden set, on request", volume: 18000, costDelta: -0.01, functional: 3, foodContact: 3, staff: 3, acceptance: 3, envPriority: 4 },
  { id: "soup", use: "Soup tub", current: "Plastic tub + lid", alternative: "Fiber tub + plastic lid", volume: 9000, costDelta: 0.12, functional: 2, foodContact: 2, staff: 4, acceptance: 3, envPriority: 3 },
];

export interface Strategy {
  id: string;
  name: string;
  summary: string;
  scope: string;
  ratings: Record<CriterionKey, number>; // synthetic 1-5
  rationale: string;
}

export const STRATEGIES: Strategy[] = [
  {
    id: "volume",
    name: "Narrow pilot",
    summary: "Trial a few frequently used items that do not touch food, then review before expanding.",
    scope: "Carry-out bags, then cutlery on request",
    ratings: { cost: 4, functional: 4, foodContact: 5, staff: 4, acceptance: 4, envPriority: 3 },
    rationale: "Small, reviewable first step that customers can see; limited reach into higher-priority items. Any changed food-contact packaging would still need appropriate supplier and food-safety review.",
  },
  {
    id: "cost",
    name: "Operationally ready items",
    summary: "Change only items whose invented cost and handling differences look small enough to adopt now.",
    scope: "Cutlery, deli wrap, cups",
    ratings: { cost: 5, functional: 3, foodContact: 3, staff: 3, acceptance: 3, envPriority: 2 },
    rationale: "Protects margin; choices are driven by price rather than priority, so progress may be uneven.",
  },
  {
    id: "balanced",
    name: "Broad staged rollout",
    summary: "A multi-step plan covering most items, including food-contact packs, with trials and staff preparation between steps.",
    scope: "Bags and cups first, then clamshells and soup tubs after supplier trials",
    ratings: { cost: 2, functional: 3, foodContact: 3, staff: 2, acceptance: 4, envPriority: 5 },
    rationale: "Broadest reach; higher illustrative cost and staff effort; needs testing of food-contact packs.",
  },
];

export const PRESETS: { id: string; label: string; weights: Weights }[] = [
  { id: "equal", label: "Equal weights", weights: { cost: 1, functional: 1, foodContact: 1, staff: 1, acceptance: 1, envPriority: 1 } },
  { id: "budget", label: "Budget-conscious owner", weights: { cost: 3, functional: 2, foodContact: 2, staff: 2, acceptance: 1, envPriority: 1 } },
  { id: "ops", label: "Operations-first", weights: { cost: 1, functional: 3, foodContact: 3, staff: 3, acceptance: 1, envPriority: 1 } },
  { id: "green", label: "Sustainability-led", weights: { cost: 1, functional: 1, foodContact: 2, staff: 1, acceptance: 2, envPriority: 3 } },
];

/** Weighted average of 1-5 ratings, rescaled to 0-100. Returns 0 if all weights are zero. */
export function weightedScore(ratings: Record<CriterionKey, number>, weights: Weights): number {
  let total = 0;
  let wsum = 0;
  for (const c of CRITERIA) {
    const w = weights[c.key];
    total += w * ratings[c.key];
    wsum += w;
  }
  if (wsum === 0) return 0;
  const avg = total / wsum; // 1..5
  return Math.round(((avg - 1) / 4) * 100);
}

export function annualCostDelta(item: PackItem): number {
  return item.volume * item.costDelta;
}
