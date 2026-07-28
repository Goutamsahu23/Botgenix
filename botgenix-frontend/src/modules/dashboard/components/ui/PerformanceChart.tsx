type PerformanceChartProps = {
  days: readonly string[];
  convosData: readonly number[];
  resolvedData: readonly number[];
  convosColor: string;
  resolvedColor: string;
};

function buildAreaPath(
  data: readonly number[],
  width: number,
  height: number,
  padding: number,
): string {
  const max = Math.max(...data);
  const step = (width - padding * 2) / (data.length - 1);

  const points = data.map((value, index) => {
    const x = padding + index * step;
    const y = height - padding - (value / max) * (height - padding * 2);
    return { x, y };
  });

  const topLine = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  return `${topLine} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;
}

function buildLinePath(
  data: readonly number[],
  width: number,
  height: number,
  padding: number,
): string {
  const max = Math.max(...data);
  const step = (width - padding * 2) / (data.length - 1);

  return data
    .map((value, index) => {
      const x = padding + index * step;
      const y = height - padding - (value / max) * (height - padding * 2);
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

export function PerformanceChart({
  days,
  convosData,
  resolvedData,
  convosColor,
  resolvedColor,
}: PerformanceChartProps) {
  const width = 560;
  const height = 200;
  const padding = 16;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height + 24}`}
        className="h-auto w-full"
        role="img"
        aria-label="Performance chart showing conversations and resolutions per day"
      >
        <defs>
          <linearGradient id="convosGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={convosColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={convosColor} stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="resolvedGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={resolvedColor} stopOpacity="0.2" />
            <stop offset="100%" stopColor={resolvedColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1={padding}
            y1={padding + ratio * (height - padding * 2)}
            x2={width - padding}
            y2={padding + ratio * (height - padding * 2)}
            stroke="#E2E8F0"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        ))}

        <path
          d={buildAreaPath(resolvedData, width, height, padding)}
          fill="url(#resolvedGradient)"
        />
        <path
          d={buildAreaPath(convosData, width, height, padding)}
          fill="url(#convosGradient)"
        />
        <path
          d={buildLinePath(resolvedData, width, height, padding)}
          fill="none"
          stroke={resolvedColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={buildLinePath(convosData, width, height, padding)}
          fill="none"
          stroke={convosColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {days.map((day, index) => {
          const step = (width - padding * 2) / (days.length - 1);
          const x = padding + index * step;

          return (
            <text
              key={day}
              x={x}
              y={height + 18}
              textAnchor="middle"
              className="fill-neutral-400 text-[10px] font-medium"
            >
              {day}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
