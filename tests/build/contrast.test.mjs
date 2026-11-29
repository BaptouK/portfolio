import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ensureContrast, contrast } from '../../src/lib/contrast.ts';

test('a pale colour on mid grey still reaches 3:1', () => {
  const out = ensureContrast('#F2C200', '#9A9A9A');
  assert.ok(contrast(out, '#9A9A9A') >= 3, `${out} is ${contrast(out, '#9A9A9A').toFixed(2)}:1`);
});

test('an unreachable ratio fails loudly instead of returning a colour under it', () => {
  assert.throws(() => ensureContrast('#777777', '#777777', 22));
});

test('a dark colour on the dark page is lightened towards white to 3:1', () => {
  const out = ensureContrast('#1E3A8A', '#111111');
  assert.ok(contrast(out, '#111111') >= 3, `${out} is ${contrast(out, '#111111').toFixed(2)}:1`);
  assert.ok(contrast(out, '#FFFFFF') < contrast('#1E3A8A', '#FFFFFF'), `${out} was not lightened`);
});
