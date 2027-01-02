import buildTimeline from "./buildTimeline";

test("cards, year labels and featured markers share the same newest-first order", () => {
  const { projects, years } = buildTimeline([
    { date: "2023-10", featured: true },
    { date: "2026-07", featured: true },
    { date: "2026-12" },
    { date: "2024-08" },
  ]);

  expect(projects.map(project => project.date)).toEqual(["2026-12", "2026-07", "2024-08", "2023-10"]);
  expect(years).toEqual([2026, 2025, 2024, 2023]);
  const featured = projects.filter(project => project.featured);
  expect(featured.map(project => project.position)).toEqual([5.5 / 48, 38.5 / 48]);
});

test("projects sharing a month have distinct stops within that month", () => {
  const { projects } = buildTimeline([{ date: "2026-01" }, { date: "2026-01" }]);
  expect(projects[0].position).toBeGreaterThan(11 / 12);
  expect(projects[0].position).toBeLessThan(projects[1].position);
  expect(projects[1].position).toBeLessThan(1);
});
