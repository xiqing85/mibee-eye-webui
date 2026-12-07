import test from 'node:test';
import assert from 'node:assert/strict';

import { installBrowserShims } from './setup.mjs';

installBrowserShims();
const {
  store, setLang, setTheme, setCameraId, cameraId, hasCap, eventsHas, setCapsForTests,
} = await import('../static/js/store.js');

test('setLang / setTheme persist to localStorage', () => {
  setLang('en');
  assert.equal(store.lang, 'en');
  assert.equal(globalThis.localStorage.getItem('mibee_lang'), 'en');
  setTheme('light');
  assert.equal(store.theme, 'light');
  assert.equal(globalThis.localStorage.getItem('mibee_theme'), 'light');
  setLang('zh');
  setTheme('dark');
});

test('cameraId prefers the explicit id, then the first camera, then "0"', () => {
  setCameraId(null);
  store.cameras = [];
  assert.equal(cameraId(), '0');
  store.cameras = [{ id: 'cam-a' }];
  assert.equal(cameraId(), 'cam-a');
  setCameraId('cam-b');
  assert.equal(cameraId(), 'cam-b');
  setCameraId(null);
  store.cameras = [];
});

test('hasCap / eventsHas are false without a capabilities document', () => {
  setCapsForTests(null);
  assert.equal(hasCap('ai'), false);
  assert.equal(eventsHas('ai_detection'), false);
  setCapsForTests({ ai: true, events: ['ai_detection'] });
  assert.equal(hasCap('ai'), true);
  assert.equal(eventsHas('ai_detection'), true);
  setCapsForTests(null);
});
