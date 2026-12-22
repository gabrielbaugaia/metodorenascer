import { expect, test } from "bun:test";

import { changeText, chartPoints, weightChange, weightSeries } from "./weight-trend";

const raw = [
  { date: "2026-12-18T10:00:00.000Z", weightKg: 81.2 },
  { date: "2026-11-20T10:00:00.000Z", weightKg: 82.0 },
  { date: "2026-11-20T08:00:00.000Z", weightKg: 82.4 },
  { date: "2026-10-20T10:00:00.000Z", weightKg: 82.6 },
];

test("a linha usa só check-ins reais, um ponto por dia, do mais antigo ao mais novo", () => {
  const series = weightSeries(raw);
  expect(series.map((p) => p.weightKg)).toEqual([82.6, 82.0, 81.2]);
  expect(weightChange(series)).toEqual({ deltaKg: -1.4, since: "2026-10-20T10:00:00.000Z" });
  expect(changeText(-1.4)).toBe("−1,4 kg");
  expect(changeText(0.8)).toBe("+0,8 kg");
  expect(changeText(0)).toBe("Mesmo peso");
});

test("sem dois pontos não há variação nem tendência inventada", () => {
  expect(weightChange(weightSeries([raw[0]!]))).toBeNull();
  expect(weightSeries([{ date: "x", weightKg: 80 }, { date: "2026-12-01", weightKg: Number.NaN }])).toEqual([]);
  expect(chartPoints([], 300, 120, 12)).toEqual([]);
});

test("os pontos cabem na área e o peso maior fica mais alto", () => {
  const points = chartPoints(weightSeries(raw), 300, 120, 12);
  expect(points[0]).toEqual({ x: 12, y: 12 });
  expect(points[2]).toEqual({ x: 288, y: 108 });
  expect(chartPoints([{ date: "2026-12-01", weightKg: 80 }], 300, 120, 12)).toEqual([{ x: 150, y: 60 }]);
});
