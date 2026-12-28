import { formatShiftDuration, matchingShifts } from './shifts.js';

const calendar = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export class ShiftSchedule extends HTMLElement {
  #shifts = [];

  connectedCallback() {
    this.search = this.querySelector('input[type="search"]');
    this.template = this.querySelector('template');
    this.addEventListener('input', this.render);
    this.render();
  }

  disconnectedCallback() {
    this.removeEventListener('input', this.render);
  }

  set shifts(value) {
    this.#shifts = value;
    if (this.search) this.render();
  }

  focusSearch() {
    this.search.focus();
  }

  render() {
    const visible = matchingShifts(this.#shifts, this.search.value);
    const empty = this.search.value.trim()
      ? 'No shifts match this team member.'
      : 'Schedule a shift to get started.';

    this.querySelector('ol').replaceChildren(
      ...visible.map((shift) => this.createRow(shift)),
    );
    this.querySelector('[role="status"]').textContent = visible.length
      ? ''
      : empty;
  }

  createRow(shift) {
    const row = this.template.content.cloneNode(true);
    row.querySelector('strong').textContent = shift.member;
    row.querySelector('span').textContent = shift.role;
    const [from, to] = row.querySelectorAll('time');
    for (const [time, value] of [
      [from, shift.start],
      [to, shift.end],
    ]) {
      time.dateTime = new Date(value).toISOString();
      time.textContent = calendar.format(value);
    }

    row.querySelector('.duration').textContent = formatShiftDuration(shift);

    const button = row.querySelector('button');
    button.setAttribute(
      'aria-label',
      'Remove shift for ' + shift.member + ' at ' + from.textContent,
    );
    button.addEventListener('click', () => {
      this.dispatchEvent(
        new CustomEvent('remove-shift', { bubbles: true, detail: shift.id }),
      );
    });
    return row;
  }
}
