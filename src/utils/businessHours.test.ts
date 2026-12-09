import test from 'node:test';
import assert from 'node:assert/strict';
import { getLiveBusinessStatus } from './businessHours';

test('returns OPEN during Monday 2:00 PM IST (08:30 UTC)', () => {
  // Monday 2026-11-16 08:30:00 UTC = 14:00:00 IST (2:00 PM)
  const monAfternoon = new Date('2026-11-16T08:30:00.000Z');
  const status = getLiveBusinessStatus(monAfternoon);
  assert.equal(status.dayName, 'Monday');
  assert.equal(status.isOpen, true);
  assert.equal(status.statusLabel, 'OPEN');
});

test('returns CLOSED before 11:00 AM IST on Tuesday (04:00 UTC = 09:30 IST)', () => {
  const tueMorning = new Date('2026-11-17T04:00:00.000Z');
  const status = getLiveBusinessStatus(tueMorning);
  assert.equal(status.dayName, 'Tuesday');
  assert.equal(status.isOpen, false);
  assert.equal(status.statusLabel, 'CLOSED');
});

test('returns CLOSED after 7:00 PM IST on Saturday (14:00 UTC = 19:30 IST)', () => {
  const satEvening = new Date('2026-11-14T14:00:00.000Z');
  const status = getLiveBusinessStatus(satEvening);
  assert.equal(status.dayName, 'Saturday');
  assert.equal(status.isOpen, false);
  assert.equal(status.statusLabel, 'CLOSED');
});

test('returns CLOSED throughout Sunday even at midday IST (07:30 UTC = 13:00 IST)', () => {
  const sunMidday = new Date('2026-11-15T07:30:00.000Z');
  const status = getLiveBusinessStatus(sunMidday);
  assert.equal(status.dayName, 'Sunday');
  assert.equal(status.isOpen, false);
  assert.equal(status.statusLabel, 'CLOSED');
  assert.match(status.detailMessage, /Closed on Sunday/);
});
