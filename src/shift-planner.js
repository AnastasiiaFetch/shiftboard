import { scheduleShift } from './shifts.js';
import { readShifts, saveShifts } from './storage.js';

export class ShiftPlanner extends HTMLElement {
  #shifts = readShifts();

  connectedCallback() {
    this.schedule = this.querySelector('shift-schedule');
    this.schedule.shifts = this.#shifts;
    this.message = this.querySelector('[role="alert"]');
    this.addEventListener('submit', this.handleSubmit);
    this.addEventListener('remove-shift', this.handleRemove);
  }

  disconnectedCallback() {
    this.removeEventListener('submit', this.handleSubmit);
    this.removeEventListener('remove-shift', this.handleRemove);
  }

  handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const input = Object.fromEntries(new FormData(form));
    const result = scheduleShift(this.#shifts, input);

    if (result.error) {
      this.message.textContent = result.error;
      return;
    }
    if (this.commit(result.shifts)) {
      form.reset();
      form.elements.namedItem('member').focus();
    }
  }

  handleRemove(event) {
    const next = this.#shifts.filter(({ id }) => id !== event.detail);
    if (this.commit(next)) this.schedule.focusSearch();
  }

  commit(next) {
    if (!saveShifts(next)) {
      this.message.textContent = 'Unable to save the schedule in this browser.';
      return false;
    }

    this.#shifts = next;
    this.schedule.shifts = next;
    this.message.textContent = '';
    return true;
  }
}
