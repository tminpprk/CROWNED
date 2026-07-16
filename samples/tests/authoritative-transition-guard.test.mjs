import assert from 'node:assert/strict';
import test from 'node:test';
import { transitionOwner } from '../authoritative-transition-guard.ts';

const round = {
  roomId: 'room-a', roundId: 'round-a', hostId: 'host', participantIds: ['host', 'guest'],
  currentOwnerId: 'host', sequence: 4, lockedUntilHostMs: 1000, closesAtHostMs: 5000,
};
const event = {
  roomId: 'room-a', roundId: 'round-a', senderId: 'host', previousOwnerId: 'host',
  nextOwnerId: 'guest', sequence: 5, changedAtHostMs: 1500, nextLockedUntilHostMs: 2500,
};

test('applies a valid host-authoritative owner transition', () => {
  const next = transitionOwner(event, round, 1000);
  assert.equal(next?.currentOwnerId, 'guest');
  assert.equal(next?.sequence, 5);
  assert.equal(next?.lockedUntilHostMs, 2500);
});

test('rejects wrong senders, stale sequences, and closed-round events', () => {
  assert.equal(transitionOwner({ ...event, senderId: 'guest' }, round, 1000), null);
  assert.equal(transitionOwner({ ...event, sequence: 4 }, round, 1000), null);
  assert.equal(transitionOwner({ ...event, changedAtHostMs: 5000, nextLockedUntilHostMs: 6000 }, round, 1000), null);
});
