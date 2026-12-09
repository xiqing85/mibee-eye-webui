import test from 'node:test';
import assert from 'node:assert/strict';

import { installBrowserShims } from './setup.mjs';

installBrowserShims();
const { effectiveQuality } = await import('../static/js/live.js');

test('a persisted SD preference never selects a substream the device does not serve', () => {
  // The black-preview bug: localStorage kept "sub" from an earlier session,
  // the device stopped advertising substream, and the player kept fetching
  // /stream.sub.mse (404) forever behind the loading overlay.
  assert.equal(effectiveQuality('sub', false), 'main');
  assert.equal(effectiveQuality('sub', true), 'sub');
  assert.equal(effectiveQuality('main', true), 'main');
  assert.equal(effectiveQuality('main', false), 'main');
});
