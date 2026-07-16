import assert from 'node:assert/strict';
import test from 'node:test';
import { createClockSample, estimateHostOffset, isValidSubmission, rankScores } from '../clock-sync-and-results.ts';

test('uses the lowest round-trip sample for the host offset', () => {
  const slow = createClockSample(1000, 1100, 1075);
  const fast = createClockSample(2000, 2020, 2035);
  assert.equal(estimateHostOffset([slow, fast]), 25);
});

test('validates player, score, round, and collection window', () => {
  const players = [{ id: 'one', displayName: 'One' }];
  const valid = { participantId: 'one', roundId: 'round-a', score: 12, submittedAtHostMs: 1500 };
  assert.equal(isValidSubmission(valid, 'round-a', players, 1000, 2000), true);
  assert.equal(isValidSubmission({ ...valid, score: -1 }, 'round-a', players, 1000, 2000), false);
  assert.equal(isValidSubmission({ ...valid, participantId: 'unknown' }, 'round-a', players, 1000, 2000), false);
  assert.equal(isValidSubmission({ ...valid, submittedAtHostMs: 2001 }, 'round-a', players, 1000, 2000), false);
});

test('ranks deterministically and marks every lowest-score tie', () => {
  const players = [{ id: 'one', displayName: 'One' }, { id: 'two', displayName: 'Two' }, { id: 'three', displayName: 'Three' }];
  const submissions = new Map([
    ['one', { participantId: 'one', roundId: 'r', score: 8, submittedAtHostMs: 1 }],
    ['two', { participantId: 'two', roundId: 'r', score: 3, submittedAtHostMs: 1 }],
    ['three', { participantId: 'three', roundId: 'r', score: 3, submittedAtHostMs: 1 }],
  ]);
  const ranked = rankScores(players, submissions);
  assert.deepEqual(ranked.map((row) => row.participantId), ['one', 'three', 'two']);
  assert.deepEqual(ranked.filter((row) => row.isLowest).map((row) => row.participantId), ['three', 'two']);
});
