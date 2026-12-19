import { expect, it } from "vitest";
import { pilot } from "../lib/pilot";
it("keeps whole units inside the budget", () => {
  expect(pilot(38000, 4, 500)).toEqual({
    quantity: 12500,
    total: 152000,
    spend: 50000,
    limit: 1,
    gap: 102000,
  });
  expect(pilot(120, 3, 1)?.quantity).toBe(33);
  expect(pilot(100, 3, 3)?.quantity).toBe(100);
});
it("allows savings and free substitutions", () => {
  expect(pilot(100, -2, 0)?.spend).toBe(-200);
  expect(pilot(100, 0, 0)?.quantity).toBe(100);
  expect(pilot(100, 3, 0)?.quantity).toBe(0);
});
it("rejects invalid quantities, fractions of a cent and negative budgets", () => {
  for (const value of [0, NaN, 1.3, Infinity]) expect(pilot(value, 1, 1)).toBeNull();
  expect(pilot(1, 1.5, 1)).toBeNull();
  expect(pilot(10, 4, -1)).toBeNull();
});
