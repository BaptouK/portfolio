import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildWithFixture } from './fixture-build.mjs';

// A pro page may open on its name and phrase alone when there is neither a public capture nor a
// figure to show (Netir, regles/06 §3, 2026-12-01).
test('schema accepts a published client project without visual', () => {
  const r = buildWithFixture('valid-pro-no-visual.md');
  assert.equal(r.status, 0, r.output.slice(-800));
});

test('schema rejects a DA mark on a pro project', () => {
  const r = buildWithFixture('invalid-pro-mark.md');
  assert.notEqual(r.status, 0, 'build should fail');
  assert.match(r.output, /invalid-pro-mark/);
  assert.match(r.output, /couleur/);
});

test('schema rejects a published project without phrase', () => {
  const r = buildWithFixture('invalid-no-phrase.md');
  assert.notEqual(r.status, 0, 'build should fail');
  assert.match(r.output, /invalid-no-phrase/);
  assert.match(r.output, /phrase/);
});

test('schema rejects a published pro project without role', () => {
  const r = buildWithFixture('invalid-pro-no-role.md');
  assert.notEqual(r.status, 0, 'build should fail');
  assert.match(r.output, /invalid-pro-no-role/);
  assert.match(r.output, /role/);
});

test('schema refuses a pro project that is only cited', () => {
  // The home page has no place for a cited client project: refuse it rather than drop it silently.
  const r = buildWithFixture('invalid-pro-cite.md');
  assert.notEqual(r.status, 0, 'build should fail');
  assert.match(r.output, /invalid-pro-cite/);
  assert.match(r.output, /statut/);
});

test('schema refuses a pro project announced as coming soon', () => {
  const r = buildWithFixture('invalid-pro-bientot.md');
  assert.notEqual(r.status, 0, 'build should fail');
  assert.match(r.output, /invalid-pro-bientot/);
  assert.match(r.output, /statut/);
});

test('schema reserves the personal colour', () => {
  const r = buildWithFixture('invalid-perso-cobalt.md');
  assert.notEqual(r.status, 0, 'build should fail');
  assert.match(r.output, /invalid-perso-cobalt/);
  assert.match(r.output, /couleur/);
});

test('schema rejects a published perso project without colour', () => {
  const r = buildWithFixture('invalid-perso-no-color.md');
  assert.notEqual(r.status, 0, 'build should fail');
  assert.match(r.output, /invalid-perso-no-color/);
  assert.match(r.output, /couleur/);
});
