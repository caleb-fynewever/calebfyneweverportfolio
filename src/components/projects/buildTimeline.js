const monthYear = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function buildTimeline(entries) {
  if (!entries.length) return { projects: [], years: [] };

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const newest = Number(sorted[0].date.slice(0, 4));
  const oldest = Number(sorted.at(-1).date.slice(0, 4));
  const years = Array.from({ length: newest - oldest + 1 }, (_, index) => newest - index);

  // Each year runs December to January. Split a month evenly between its projects.
  const months = new Map();
  for (const project of sorted) {
    if (!months.has(project.date)) months.set(project.date, []);
    months.get(project.date).push(project);
  }

  const projects = [];
  for (const [date, group] of months) {
    const [year, month] = date.split("-").map(Number);
    const yearIndex = newest - year;
    const start = yearIndex * 12 + (12 - month);

    group.forEach((project, slot) => {
      const center = start + (slot + 0.5) / group.length;
      projects.push({
        ...project,
        year,
        dateLabel: monthYear.format(new Date(date)),
        position: center / (years.length * 12),
      });
    });
  }
  return { years, projects };
}
