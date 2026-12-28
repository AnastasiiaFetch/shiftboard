import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatShiftDuration, scheduleShift } from '../src/shifts.js';

for (const [start, end, expected] of [
  ['2028-05-08T09:00Z', '2028-05-08T10:30Z', '1h 30m'],
  ['2028-05-08T09:00Z', '2028-05-08T11:00Z', '2h'],
  ['2028-05-08T09:00Z', '2028-05-08T09:45Z', '45m'],
  ['2028-05-08T23:00Z', '2028-05-09T01:00Z', '2h'],
]) {
  test(`formats ${start} to ${end} as ${expected} without changing the shift`, () => {
    const { shifts: [shift] } = scheduleShift([], {
      member: 'Morgan',
      role: 'Support',
      start,
      end,
    });
    const saved = JSON.stringify(shift);

    assert.equal(formatShiftDuration(shift), expected);
    assert.equal(JSON.stringify(shift), saved);
    assert.equal(Object.hasOwn(shift, 'duration'), false);
  });
}
