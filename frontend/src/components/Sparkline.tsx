interface SparklineProps {
  values: number[];
  positive: boolean;
  large?: boolean;
}

export default function Sparkline({ values, positive, large = false }: SparklineProps) {
  const width = large ? 560 : 112;
  const height = large ? 174 : 40;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => {
    const x = (index / Math.max(values.length - 1, 1)) * width;
    const y = height - ((value - min) / range) * (height - 10) - 5;
    return `${x},${y}`;
  }).join(" ");
  const color = positive ? "#22835f" : "#c56a65";

  return (
    <svg className={large ? "sparkline sparkline-large" : "sparkline"} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      {large && <defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".16" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>}
      {large && <polygon points={`0,${height} ${points} ${width},${height}`} fill="url(#chart-fill)" />}
      <polyline points={points} fill="none" stroke={color} strokeWidth={large ? "2.5" : "2"} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
