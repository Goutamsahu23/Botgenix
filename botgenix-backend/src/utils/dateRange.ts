export const getDateRange = (days: number) => {
  const to = new Date();
  const from = new Date();

  from.setUTCDate(from.getUTCDate() - days + 1);
  from.setUTCHours(0, 0, 0, 0);

  to.setUTCHours(23, 59, 59, 999);

  return { from, to, days };
};

export const toDateKey = (date: Date) =>
  date.toISOString().slice(0, 10);

export const startOfUtcDay = (date = new Date()) => {
  const day = new Date(date);
  day.setUTCHours(0, 0, 0, 0);
  return day;
};

export const buildDailySeries = <T extends Record<string, unknown>>(
  days: number,
  rows: { date: string; values: T }[]
) => {
  const map = new Map(rows.map((row) => [row.date, row.values]));
  const series = [];

  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - index);
    const key = toDateKey(date);

    series.push({
      date: key,
      ...(map.get(key) ?? {}),
    });
  }

  return series;
};
