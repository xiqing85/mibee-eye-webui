import test from 'node:test';
import assert from 'node:assert/strict';

import { installBrowserShims } from './setup.mjs';

installBrowserShims();
const { store } = await import('../static/js/store.js');
const { t, cfgLabel, soundText } = await import('../static/js/i18n.js');

test('t resolves the zh dictionary and falls back to the raw key', () => {
  store.lang = 'zh';
  assert.equal(t('loginBtn'), '登录');
  assert.equal(t('definitely-not-a-key'), 'definitely-not-a-key');
});

test('t interpolates {vars}', () => {
  store.lang = 'zh';
  assert.equal(t('aiModelSwitched', { model: 'm1' }), '已切换到 m1');
});

test('t follows the active language', () => {
  store.lang = 'en';
  assert.equal(t('loginBtn'), 'Sign In');
  store.lang = 'zh';
});

test('cfgLabel tries the full path, the last two segments, then the leaf', () => {
  store.lang = 'zh';
  assert.equal(
    cfgLabel('protocols.resources.reserve_mib', 'reserve_mib'),
    '预留内存（MiB）',
  );
});

test('soundText translates known AudioSet classes only in zh', () => {
  store.lang = 'zh';
  assert.equal(soundText('Dog'), '狗叫');
  assert.equal(soundText('Not-a-real-class'), 'Not-a-real-class');
  store.lang = 'en';
  assert.equal(soundText('Dog'), 'Dog');
  store.lang = 'zh';
  assert.equal(soundText(''), '');
});
