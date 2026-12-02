/**
 * The value that `percent` percent of the numbers are at or below ("nearest rank").
 * percentile([10, 20, 30, 40], 75) is 30: three of the four are at or below it.
 * Returns undefined for an empty list, because there is no honest number to give.
 *
 * Web Vitals are judged at the 75th percentile (p75): the slowest quarter of visits
 * is where the trouble is, so the average would hide it, and one terrible phone
 * (the maximum) would exaggerate it.
 */
export function percentile(values: number[], percent: number) {
  if (!(percent >= 0 && percent <= 100)) {
    throw new RangeError(`percent must be from 0 to 100, got ${percent}`);
  }
  if (values.length === 0) return undefined;

  const sorted = [...values].sort((first, second) => first - second);
  const rank = Math.max(1, Math.ceil((percent / 100) * sorted.length));
  return sorted[rank - 1];
}
