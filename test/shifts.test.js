import assert from 'node:assert/strict';
import { test } from 'node:test';

import { scheduleShift, matchingShifts, isValidShift } from '../src/shifts.js';

const input = {
  member: 'Morgan',
  role: 'Support',
  start: '2028-05-08T09:00',
  end: '2028-05-08T13:00',
};
const { shifts } = scheduleShift([], input);

test('rejects an empty member or role and invalid time ranges', () => {
  for (const changes of [
    { member: ' ' },
    { role: '' },
    { start: 'invalid' },
    { end: input.start },
    { end: '2028-05-08T08:00' },
  ]) {
    assert.ok(scheduleShift(shifts, { ...input, ...changes }).error);
  }
});

test('overlap is checked for the same person regardless of case or role', () => {
  const overlap = {
    ...input,
    member: ' mORGAN ',
    role: 'Sales',
    start: '2028-05-08T12:30',
    end: '2028-05-08T14:00',
  };
  assert.ok(scheduleShift(shifts, overlap).error);
  assert.equal(
    scheduleShift(shifts, { ...overlap, member: 'Alex' }).shifts.length,
    2,
  );
  assert.equal(shifts.length, 1);
});

test('adjacent and overnight shifts are allowed', () => {
  const next = scheduleShift(shifts, {
    ...input,
    start: input.end,
    end: '2028-05-09T01:00',
  });
  assert.equal(next.shifts.length, 2);
  assert.ok(next.shifts.every(isValidShift));
  assert.equal(isValidShift({ ...shifts[0], start: null }), false);
});

test('search keeps chronological order without modifying saved shifts', () => {
  const earlier = scheduleShift(shifts, {
    ...input,
    start: '2028-05-07T22:00',
    end: '2028-05-08T06:00',
  }).shifts;
  assert.deepEqual(matchingShifts(earlier, ' MOR '), [earlier[1], earlier[0]]);
  assert.deepEqual(matchingShifts(earlier, 'Alex'), []);
  assert.equal(earlier[0], shifts[0]);
});
