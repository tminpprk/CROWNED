import assert from 'node:assert/strict';
import test from 'node:test';
import { SerializedMediaSession } from '../serialized-media-session.ts';

function createHarness() {
  const events = [];
  const session = new SerializedMediaSession({
    async enterPlaybackMode() { events.push('playback'); },
    async enterRecordingMode() { events.push('recording'); },
  });
  return { events, session };
}

test('serializes recording and playback restoration', async () => {
  const { events, session } = createHarness();
  session.begin('turn-a');
  assert.equal(await session.preparePlayback('turn-a'), true);
  assert.equal(await session.startCapture('turn-a', async () => { events.push('start'); }, async () => { events.push('stop'); }), true);
  assert.equal(await session.stopCapture('turn-a'), true);
  assert.deepEqual(events, ['playback', 'recording', 'start', 'stop', 'playback']);
});

test('rejects stale work and disposes idempotently', async () => {
  const { events, session } = createHarness();
  session.begin('turn-a');
  session.begin('turn-b');
  assert.equal(await session.preparePlayback('turn-a'), false);
  assert.equal(await session.preparePlayback('turn-b'), true);
  await session.dispose();
  await session.dispose();
  assert.deepEqual(events, ['playback', 'playback']);
  assert.equal(session.begin('turn-c'), null);
});
