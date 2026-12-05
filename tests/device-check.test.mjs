import assert from 'node:assert/strict';
import test from 'node:test';
import { checkInputs } from '../src/features/interview/device-check.ts';

function capture() {
  const track = { stopped: false, stop() { this.stopped = true; } };
  return {track, getTracks: () => [track]};
}

test('checks both devices and attaches their tracks to the local preview', async () => {
  const tracks = [], stages = [];
  const mic = capture(), cam = capture();
  const devices = { getUserMedia: async constraints => constraints.audio ? mic : cam };
  assert.equal(await checkInputs(devices, {addTrack: t => tracks.push(t)}, () => true, s => stages.push(s)), true);
  assert.deepEqual(stages, ['microphone', 'camera']);
  assert.deepEqual(tracks, [mic.track, cam.track]);
});

test('reports a missing camera after a working mic, and preserves the permission error for a blocked mic', async () => {
  const stream = {addTrack() {}};
  const missingCamera = {getUserMedia: async c => {
    if (c.audio) return capture();
    throw new DOMException('', 'NotFoundError');
  }};
  await assert.rejects(checkInputs(missingCamera, stream, () => true, () => {}), /find a usable camera/);
  const denied = {getUserMedia: async () => {throw new DOMException('', 'NotAllowedError');}};
  await assert.rejects(checkInputs(denied, stream, () => true, () => {}), /Microphone access is blocked/);
});

test('stops a late permission grant after cancellation', async () => {
  const mic = capture();
  const devices = {getUserMedia: async () => mic};
  assert.equal(await checkInputs(devices, {addTrack: assert.fail}, () => false, () => {}), false);
  assert.equal(mic.track.stopped, true);
});
