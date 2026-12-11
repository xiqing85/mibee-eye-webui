import test from 'node:test';
import assert from 'node:assert/strict';

import { installBrowserShims } from './setup.mjs';

installBrowserShims();
const { substreamFallback, seekTarget } = await import('../static/js/live.js');

function buffered(ranges) {
  return { length: ranges.length, start: (i) => ranges[i][0] };
}

test('a substream 404 falls back to main exactly once', () => {
  assert.equal(substreamFallback('sub', 404, false), 'main');
  assert.equal(substreamFallback('sub', 404, true), null, 'no fallback loop');
  assert.equal(substreamFallback('main', 404, false), null, 'nothing to fall back to');
  assert.equal(substreamFallback('sub', 200, false), null, 'only 404 triggers it');
});

test('seekTarget bridges near gaps during playback', () => {
  const b = buffered([[100, 110]]);
  assert.equal(seekTarget(b, 95, false), 100.05, '5s gap is bridged');
  assert.equal(seekTarget(b, 88, false), null, '12s gap is not bridged during playback');
});

test('seekTarget takes the first range after a reconnect whatever the gap', () => {
  const b = buffered([[400, 410]]);
  assert.equal(seekTarget(b, 95, true), 400.05);
});

test('seekTarget ignores ranges behind the playhead', () => {
  const b = buffered([[10, 20], [30, 40]]);
  assert.equal(seekTarget(b, 25, true), 30.05);
  assert.equal(seekTarget(b, 50, true), null);
});
