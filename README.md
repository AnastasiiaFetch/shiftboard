# Shiftboard

A local shift planner for small teams. Schedule a person for a role, see their shifts in chronological order and catch conflicting assignments. Times use the browser's local time zone. The schedule stays in the same browser.

## Run locally

Serve this directory over HTTP using any static server. For example, with Python 3 installed, run `python -m http.server 4173 --bind 127.0.0.1` and open [Shiftboard](http://127.0.0.1:4173).

The application uses native JavaScript modules and Web Components. No dependencies or build step are required. Run `npm test` with Node.js 24 to check scheduling rules.

## Structure

- `<shift-planner>` coordinates the form, local storage and requests to remove shifts.
- `<shift-schedule>` renders a filtered list using the row template in `index.html`.
- `src/shifts.js` contains the scheduling and search rules. Keep these independent of the DOM and cover new behavior in `test/*.test.js`.
