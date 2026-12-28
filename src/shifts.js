const isTimestamp = (value) =>
  Number.isFinite(value) && Number.isFinite(new Date(value).getTime());

const isValidRange = (start, end) =>
  isTimestamp(start) && isTimestamp(end) && start < end;

export const isValidShift = (shift) =>
  typeof shift?.id === 'string' &&
  typeof shift.member === 'string' &&
  typeof shift.role === 'string' &&
  isValidRange(shift.start, shift.end);

export const scheduleShift = (shifts, input) => {
  const member = input.member.trim();
  const role = input.role.trim();
  const start = Date.parse(input.start);
  const end = Date.parse(input.end);

  if (!member || !role) return { error: 'Enter a team member and role.' };
  if (!isValidRange(start, end))
    return { error: 'Choose an end time after the start time.' };

  const conflicts = shifts.some(
    (shift) =>
      shift.member.toLowerCase() === member.toLowerCase() &&
      start < shift.end &&
      end > shift.start,
  );
  if (conflicts)
    return { error: 'This team member already has a shift during that time.' };

  return {
    shifts: [...shifts, { id: crypto.randomUUID(), member, role, start, end }],
  };
};

export const formatShiftDuration = ({ start, end }) => {
  const minutes = Math.floor((end - start) / 60_000);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (!hours) return `${minutes}m`;
  return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
};

export const matchingShifts = (shifts, search) => {
  const term = search.trim().toLowerCase();

  return shifts
    .filter(({ member }) => member.toLowerCase().includes(term))
    .sort((left, right) => left.start - right.start);
};
