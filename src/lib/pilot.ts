// Unit prices use whole euro cents. Avoid rounding up past the available budget.
export function pilot(units: number, cents: number, budget: number) {
  if (
    ![units, cents, budget].every(Number.isSafeInteger) ||
    units < 1 ||
    units > 10000000 ||
    Math.abs(cents) > 100000 ||
    budget < 0 ||
    budget > 100000000
  )
    return null;
  const available = budget * 100;
  const quantity = cents <= 0 ? units : Math.min(units, Math.floor(available / cents));
  return {
    quantity,
    total: units * cents,
    spend: quantity * cents,
    limit: Math.floor(available / units),
    gap: Math.max(0, units * cents - available),
  };
}
