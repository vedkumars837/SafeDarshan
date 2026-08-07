function colorFor(pct) {
  if (pct >= 80) return "#D14F4F";
  if (pct >= 60) return "#E8A33D";
  return "#4F9D69";
}

export default function Gauge({ value, size = 140 }) {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const color = colorFor(value);

  return (
    <div className="gauge" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle className="gauge-track" cx={size / 2} cy={size / 2} r={r} strokeWidth="12" fill="none" />
        <circle
          className="gauge-arc"
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth="12"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
        />
      </svg>
      <div className="gauge-center">
        <div className="num">{Math.round(value)}%</div>
        <div className="lbl">of capacity</div>
      </div>
    </div>
  );
}

export { colorFor };
