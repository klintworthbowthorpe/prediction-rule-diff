import assert from 'node:assert/strict';
import test from 'node:test';
import { diff, fixtures } from './diff.mjs';

assert.equal(fixtures.length, 21);
assert.equal(new Set(fixtures.map(({ id }) => id)).size, 21);

for (const input of fixtures.slice(0, 20)) {
  test(input.id, () => {
    const result = diff(input);
    assert.equal(result.label, 'SYNTHETIC_DEMO_ONLY');
    assert.deepEqual(result, diff(input));
    const expectedReview = [...Object.values(input.left), ...Object.values(input.right)].includes(null);
    assert.equal(result.manualReview.length, expectedReview ? 1 : 0);
    if (input.id === 'identical') {
      assert.deepEqual(result.differences, []);
      return;
    }
    const field = Object.keys(input.left)[0];
    assert.equal(result.differences.length, 1);
    assert.equal(result.differences[0].field, field);
    assert.equal(result.differences[0].severity, field === 'disputeHours' ? 'medium' : 'high');
    assert.equal(result.differences[0].counterexample, input.counterexamples[field]);
  });
}

test('Fed Dec 2026: hypothetical 12.5 bps differs from exact 25 bps', () => {
  const input = fixtures.at(-1);
  assert.deepEqual(diff(input).differences, [{
    field: 'rateMapping',
    severity: 'high',
    left: 'ceil25',
    right: 'exact25',
    counterexample: { hypotheticalHikeBps: 12.5, leftMatches25Bps: true, rightMatches25Bps: false },
  }]);
  const exact = diff({ ...input, scenarioBps: 25 }).differences[0].counterexample;
  assert.equal(exact.leftMatches25Bps, true);
  assert.equal(exact.rightMatches25Bps, true);
});

test('unknown fields go to manual review', () => {
  const result = diff({ id: 'unknown', label: 'SYNTHETIC_DEMO_ONLY', left: { x: 1 }, right: {} });
  assert.deepEqual(result.differences, []);
  assert.equal(result.manualReview[0].field, 'x');
});
