import { SERIES_STACK, seriesFor, seriesInOrder } from './series.js';

function assertEqual(actual: unknown, expected: unknown, message: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${message}: expected ${b}, got ${a}`);
}

function assertThrows(run: () => unknown, message: string): void {
  try {
    run();
  } catch {
    return;
  }
  throw new Error(`${message}: nothing thrown`);
}

const kinds = (...keys: string[]) => keys.map(key => ({ key, label: key }));
const colours = (series: { key: string; color: string }[]) => series.map(each => [each.key, each.color]);

assertEqual(
  colours(seriesFor(kinds('scripts', 'people'), 'scripts')),
  [['people', 'var(--series-1)'], ['scripts', 'var(--series-2)']],
  'Two kinds take navy and the grey, the grey last',
);
assertEqual(
  colours(seriesFor(kinds('a', 'b', 'c', 'd'))),
  [['a', 'var(--series-1)'], ['c', 'var(--series-4)'], ['b', 'var(--series-3)'], ['d', 'var(--series-5)']],
  'Without a rest the grey is skipped and the stack runs navy, light navy, olive, light olive',
);
const three = seriesFor(kinds('a', 'b', 'rest'), 'rest');
const four = seriesFor(kinds('a', 'b', 'c', 'rest'), 'rest');
for (const series of three) {
  assertEqual(four.find(each => each.key === series.key)?.color, series.color, `${series.key} keeps its colour when a kind is added`);
}
assertEqual(
  colours(seriesFor(kinds('a', 'b', 'c', 'd', 'rest'), 'rest')).slice(0, 4),
  colours(seriesFor(kinds('a', 'b', 'c', 'd'))),
  'A rest added to four kinds leaves them their colours and their order',
);
assertEqual([...SERIES_STACK].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'The stack holds every colour once');
assertThrows(() => seriesFor(kinds('a'), 'b'), 'A rest that is no kind');
assertThrows(() => seriesFor(kinds('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j')), 'More kinds than colours');

assertEqual(
  colours(seriesInOrder(kinds('a', 'b', 'c', 'd', 'rest'), 'rest')),
  [['a', 'var(--series-1)'], ['b', 'var(--series-4)'], ['c', 'var(--series-3)'], ['d', 'var(--series-5)'], ['rest', 'var(--series-2)']],
  'Kinds with their own order stack as listed, on the same colours along the stacking order',
);
assertThrows(() => seriesInOrder(kinds('rest', 'a'), 'rest'), 'A rest not listed last');

console.log('series tests passed');
