const DAY_MS = 86400000;
const COLS = 7;
const ROWS = 4;

export function renderContributionGraph(submissionDates = []) {
  const dateSet = new Set(
    submissionDates.map(d => {
      const date = new Date(d);
      return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    })
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today.getTime() - (COLS * ROWS - 1) * DAY_MS);

  const cells = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const day = new Date(start.getTime() + (row * COLS + col) * DAY_MS);
      const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
      const active = dateSet.has(key);
      cells.push(
        `<div class="w-2.5 h-2.5 rounded-sm ${active ? 'bg-success' : 'bg-zinc-800'}" title="${day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}${active ? ' — submitted' : ''}"></div>`
      );
    }
  }

  return `
    <div class="flex flex-col gap-0.5">
      ${Array.from({ length: ROWS }, (_, row) =>
        `<div class="flex gap-0.5">${cells.slice(row * COLS, (row + 1) * COLS).join('')}</div>`
      ).join('')}
    </div>
  `;
}

export function getDefaultDates() {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < 28; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (Math.random() > 0.5) {
      dates.push(d.toISOString());
    }
  }
  return dates;
}
