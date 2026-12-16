import React, { useMemo, useState } from 'react';
import type { ForecastPoint } from '../../types/dashboard';

interface PredictionChartProps {
  historical: Array<{ date: string; pricePerKg: number }>;
  forecasts: ForecastPoint[];
}

export const PredictionChart: React.FC<PredictionChartProps> = ({
  historical,
  forecasts,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const points = useMemo(() => {
    const histPts = historical.map((h) => ({
      date: h.date,
      price: h.pricePerKg,
      low: h.pricePerKg,
      high: h.pricePerKg,
      isForecast: false,
    }));
    const forePts = forecasts.map((f) => ({
      date: f.date,
      price: f.predictedPricePerKg,
      low: f.lowerBoundPerKg,
      high: f.upperBoundPerKg,
      isForecast: true,
    }));
    return [...histPts, ...forePts];
  }, [historical, forecasts]);

  if (points.length === 0) {
    return null;
  }

  const width = 760;
  const height = 270;
  const pad = { top: 20, right: 24, bottom: 38, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const allValues = points.flatMap((p) => [p.price, p.low, p.high]);
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const margin = Math.max(2, (rawMax - rawMin) * 0.15);
  const yMin = Math.max(0, Math.floor(rawMin - margin));
  const yMax = Math.ceil(rawMax + margin);
  const ySpan = Math.max(1, yMax - yMin);

  const getX = (idx: number) =>
    pad.left + (points.length === 1 ? plotW / 2 : (idx / (points.length - 1)) * plotW);
  const getY = (val: number) => pad.top + ((yMax - val) / ySpan) * plotH;

  const histEndIdx = historical.length - 1;

  const histPath = points
    .slice(0, historical.length)
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.price).toFixed(1)}`)
    .join(' ');

  const forecastSlice = histEndIdx >= 0 ? points.slice(histEndIdx) : points;
  const forecastPath = forecastSlice
    .map((p, idx) => {
      const i = Math.max(0, histEndIdx) + idx;
      return `${idx === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.price).toFixed(1)}`;
    })
    .join(' ');

  // Confidence band polygon for forecast points
  let bandPolygon = '';
  if (forecasts.length > 0 && histEndIdx >= 0) {
    const startIdx = histEndIdx;
    const upperCoords = forecastSlice.map((p, idx) => {
      const i = startIdx + idx;
      return `${getX(i).toFixed(1)},${getY(p.high).toFixed(1)}`;
    });
    const lowerCoords = [...forecastSlice].reverse().map((p, revIdx) => {
      const idx = forecastSlice.length - 1 - revIdx;
      const i = startIdx + idx;
      return `${getX(i).toFixed(1)},${getY(p.low).toFixed(1)}`;
    });
    bandPolygon = [...upperCoords, ...lowerCoords].join(' ');
  }

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMin + t * ySpan));
  const hoveredPoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4a6154]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-[#123724] inline-block" />
            <span>Historical Mandi Price</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-[#2d7d50] inline-block" />
            <span>Forecast Estimate &amp; Interval</span>
          </span>
        </div>

        {hoveredPoint && (
          <div className="font-mono text-xs text-[#123724] font-semibold tabular-nums">
            {hoveredPoint.date}: ₹{hoveredPoint.price.toFixed(2)}/kg
            {hoveredPoint.isForecast
              ? ` (Interval: ₹${hoveredPoint.low.toFixed(2)}–₹${hoveredPoint.high.toFixed(2)})`
              : ''}
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[520px] h-auto select-none"
          role="img"
          aria-label="Historical and predicted vegetable price chart"
        >
          {/* Horizontal Grid Lines & Y-Axis Labels */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#e5e2d5"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#52685b] text-[11px] font-mono"
                >
                  ₹{tick}
                </text>
              </g>
            );
          })}

          {/* Forecast Interval Shading */}
          {bandPolygon && (
            <polygon points={bandPolygon} fill="#3a9660" fillOpacity="0.16" />
          )}

          {/* Historical Path */}
          {histPath && (
            <path
              d={histPath}
              fill="none"
              stroke="#123724"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Forecast Path */}
          {forecastPath && (
            <path
              d={forecastPath}
              fill="none"
              stroke="#2d7d50"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Interactive Data Points */}
          {points.map((p, i) => {
            const cx = getX(i);
            const cy = getY(p.price);
            const isHovered = hoveredIndex === i;
            return (
              <g key={`${p.date}-${i}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 5.5 : p.isForecast ? 4 : 3}
                  fill={p.isForecast ? '#2d7d50' : '#123724'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <rect
                  x={cx - 10}
                  y={pad.top}
                  width="20"
                  height={plotH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              </g>
            );
          })}

          {/* X-Axis Key Dates */}
          {[0, Math.floor(points.length / 2), points.length - 1]
            .filter((idx, arrIdx, arr) => arr.indexOf(idx) === arrIdx && points[idx])
            .map((idx) => (
              <text
                key={idx}
                x={getX(idx)}
                y={height - 10}
                textAnchor={
                  idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle'
                }
                className="fill-[#52685b] text-[11px] font-mono"
              >
                {points[idx].date}
              </text>
            ))}
        </svg>
      </div>
    </div>
  );
};
