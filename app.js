const form = document.querySelector('#shift-form');
const shiftsBody = document.querySelector('#shifts');
const search = document.querySelector('#search');
const empty = document.querySelector('#empty');
const message = document.querySelector('#message');
const storageKey = 'shiftboard:schedule';
const calendar = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const readShifts = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

let shifts = readShifts();

const saveShifts = (next) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
    shifts = next;
    message.textContent = '';
    return true;
  } catch {
    message.textContent = 'Unable to save the schedule in this browser.';
    return false;
  }
};

const render = () => {
  const term = search.value.trim().toLowerCase();
  const matching = shifts
    .filter(({ member }) => member.toLowerCase().includes(term))
    .sort((left, right) => left.start - right.start);

  shiftsBody.replaceChildren();
  for (const shift of matching) {
    const row = shiftsBody.insertRow();
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = shift.member;
    row.append(name);
    row.insertCell().textContent = shift.role;
    for (const timestamp of [shift.start, shift.end]) {
      const time = document.createElement('time');
      time.dateTime = new Date(timestamp).toISOString();
      time.textContent = calendar.format(timestamp);
      row.insertCell().append(time);
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Remove';
    button.setAttribute('aria-label', 'Remove shift for ' + shift.member + ' at ' + calendar.format(shift.start));
    button.addEventListener('click', () => {
      if (saveShifts(shifts.filter(({ id }) => id !== shift.id))) {
        render();
        search.focus();
      }
    });
    row.insertCell().append(button);
  }

  empty.hidden = matching.length > 0;
  empty.textContent = term ? 'No shifts match this team member.' : 'Schedule a shift to get started.';
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const member = String(data.get('member')).trim();
  const role = String(data.get('role')).trim();
  const start = Date.parse(String(data.get('start')));
  const end = Date.parse(String(data.get('end')));
  if (!member || !role) {
    message.textContent = 'Enter a team member and role.';
    return;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) {
    message.textContent = 'Choose an end time after the start time.';
    return;
  }

  const overlaps = shifts.some(
    (shift) =>
      shift.member.toLowerCase() === member.toLowerCase() &&
      start < shift.end &&
      end > shift.start,
  );
  if (overlaps) {
    message.textContent = 'This team member already has a shift during that time.';
    return;
  }

  if (saveShifts([...shifts, { id: crypto.randomUUID(), member, role, start, end }])) {
    form.reset();
    render();
  }
});

search.addEventListener('input', render);
render();
