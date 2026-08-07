function formatHour(h) {
  const period = h >= 12 ? "PM" : "AM";
  const displayHour = h % 12 === 0 ? 12 : h % 12;
  return `${displayHour} ${period}`;
}

export default function Sparkline({ points, width = 480, height = 160 }) {
  if (!points || points.length === 0) return null;

  const max = 100;
  const min = 0;
  const stepX = width / (points.length - 1);

  const coords = points.map((p, i) => {
    const x = i * stepX;
    const y = height - ((p.predicted_density - min) / (max - min)) * height;
    return [x, y];
  });

  const linePath = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height }}>
      <path d={areaPath} fill="rgba(232,163,61,0.14)" stroke="none" />
      <path d={linePath} fill="none" stroke="#E8A33D" strokeWidth="2.5" />
      {[0, 6, 12, 18].map((hourIdx) => {
        const p = points[hourIdx];
        if (!p) return null;
        const x = hourIdx * stepX;
        return (
          <text key={hourIdx} x={x} y={height - 4} fontSize="10" fill="#9AA0BE">
            {formatHour(p.hour)}
          </text>
        );
      })}
    </svg>
  );
}
