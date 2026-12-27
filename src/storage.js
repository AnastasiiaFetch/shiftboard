import { isValidShift } from './shifts.js';

const key = 'shiftboard:schedule';

export const readShifts = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(saved) ? saved.filter(isValidShift) : [];
  } catch {
    return [];
  }
};

export const saveShifts = (shifts) => {
  try {
    localStorage.setItem(key, JSON.stringify(shifts));
    return true;
  } catch {
    return false;
  }
};
