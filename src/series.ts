/** The charts' series colours (tokens.css, `--series-*`): which a chart takes, and the order it stacks them in. */

/** Stacking order: one sweep from navy to grey. Each entry is a `--series-<n>` number. */
export const SERIES_STACK = [1, 4, 7, 9, 3, 5, 6, 8, 10, 2] as const;

export function seriesColor(slot: number): string {
  if (!Number.isInteger(slot) || slot < 1 || slot > 10) throw new Error(`No series colour ${slot}: there are ten.`);
  return `var(--series-${slot})`;
}

export interface SeriesKind<K extends string = string> { key: K; label: string }
export interface Series<K extends string = string> extends SeriesKind<K> { color: string }

/** A chart's kinds with their colours, in stacking order. The kinds take the first colours of the series order as they
 *  are listed, except the grey: `rest` names the kind that is the remainder (scripts, not finished, a tie) and takes
 *  it, and a chart without one skips it. */
export function seriesFor<K extends string>(kinds: SeriesKind<K>[], rest?: K): Series<K>[] {
  if (rest !== undefined && !kinds.some(kind => kind.key === rest)) throw new Error(`No kind ${rest} to take the grey.`);
  const coloured = kinds.filter(kind => kind.key !== rest);
  const slots = [1, 3, 4, 5, 6, 7, 8, 9, 10];
  if (coloured.length > slots.length) throw new Error(`A chart holds at most ${slots.length} kinds beside the rest.`);
  const taken = new Map<K, number>(coloured.map((kind, index) => [kind.key, slots[index]]));
  if (rest !== undefined) taken.set(rest, 2);
  const place = (key: K): number => SERIES_STACK.indexOf(taken.get(key) as (typeof SERIES_STACK)[number]);
  return [...kinds].sort((a, b) => place(a.key) - place(b.key)).map(kind => ({ ...kind, color: seriesColor(taken.get(kind.key)!) }));
}

/** A chart whose kinds already have an order, the page's own (games as the page lists them): the same colours as
 *  `seriesFor` gives those kinds, laid along the stacking order, so the kinds stack and are named as listed. The rest,
 *  if any, is listed last. */
export function seriesInOrder<K extends string>(kinds: SeriesKind<K>[], rest?: K): Series<K>[] {
  if (rest !== undefined && kinds[kinds.length - 1]?.key !== rest) throw new Error(`The rest ${rest} is listed last.`);
  const colours = seriesFor(kinds, rest).map(series => series.color);
  return kinds.map((kind, index) => ({ ...kind, color: colours[index] }));
}
