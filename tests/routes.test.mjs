import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLegacyUrl } from '../src/routes.js';

test('normalizes legacy hash and encoded section links', () => {
  for (const [path, hash, expected] of [
    ['/', '#/%23about', '/about'], ['/', '#/learning', '/learning'],
    ['/', '#about', '/about'], ['/', '#/#projects', '/projects'],
    ['/', '#/services#contact-us', '/services/contact-us'],
    ['/learning/', '', '/learning'], ['/services/contact-us/', '', '/services/contact-us'],
  ]) assert.equal(normalizeLegacyUrl(path, hash), expected);
});
