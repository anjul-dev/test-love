import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  PieLabelRenderProps,
} from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import type { TooltipProps } from "recharts";
import type {
  ValueType,
  NameType,
} from "recharts/types/component/DefaultTooltipContent";

const CustomTooltip = ({
  active,
  payload,
}: TooltipProps<ValueType, NameType>) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0];

    return (
      <div
        style={{
          backgroundColor: "white",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          fontSize: "12px",
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
          padding: "10px 14px",
        }}
      >
        {/* ✅ Name */}
        <p style={{ margin: 0, fontWeight: "bold", color: "#374151" }}>
          {name}
        </p>

        {/* ✅ Value */}
        <p style={{ margin: 0, color: "#E41D2D", fontWeight: 600 }}>{value}</p>
      </div>
    );
  }
  return null;
};

const COLORS = ["#E41D2D", "#ec5464", "#f48c9c", "#f9d4d7"];

export interface ChartDataItem {
  name: string;
  value: number;
}

interface DashboardPieProps {
  data?: ChartDataItem[];
  title?: string;
  totalText?: string;
}

// Store label positions to prevent overlaps
let labelPositions: Array<{ x: number; y: number; angle: number }> = [];

const renderSmartLabel = ({
  cx,
  cy,
  midAngle,
  outerRadius = 0,
  name,
  value,
  index,
}: PieLabelRenderProps & { name?: string; value?: number; index?: number }) => {
  const RADIAN = Math.PI / 180;
  const MIN_ANGLE_DIFF = 25; // Minimum angle difference between labels

  if (cx == null || cy == null || value == null || !name) return null;

  // Reset positions for first label
  if (index === 0) {
    labelPositions = [];
  }

  let adjustedAngle = midAngle;
  // Check for angle conflicts and adjust
  for (const pos of labelPositions) {
    const angleDiff = Math.abs(adjustedAngle - pos.angle);
    if (angleDiff < MIN_ANGLE_DIFF && angleDiff > 0) {
      // Adjust angle to avoid overlap
      adjustedAngle = pos.angle + MIN_ANGLE_DIFF;
      if (adjustedAngle > 360) adjustedAngle -= 360;
    }
  }

  // Calculate positions
  const labelRadius = outerRadius + 30;
  const startRadius = outerRadius + 2;
  const startX = cx + startRadius * Math.cos(-midAngle * RADIAN);
  const startY = cy + startRadius * Math.sin(-midAngle * RADIAN);
  const endX = cx + labelRadius * Math.cos(-adjustedAngle * RADIAN);
  const endY = cy + labelRadius * Math.sin(-adjustedAngle * RADIAN);

  // Store this label position
  labelPositions.push({ x: endX, y: endY, angle: adjustedAngle });

  const anchor: "start" | "end" = endX > cx ? "start" : "end";
  const textOffset = anchor === "start" ? 8 : -8;

  return (
    <g key={`label-${name}-${index}`}>
      {/* Connection line */}
      <path
        d={`M ${startX} ${startY} Q ${(startX + endX) / 2} ${(startY + endY) / 2 - 10} ${endX} ${endY}`}
        stroke="#F46C6C"
        strokeWidth={1.5}
        fill="none"
      />
      {/* End dot */}
      <circle cx={endX} cy={endY} r={2.5} fill="#F46C6C" />

      {/* Label text */}
      <text
        x={endX + textOffset}
        y={endY - 6}
        fill="#374151"
        textAnchor={anchor}
        dominantBaseline="central"
        fontSize={11}
        fontWeight="600"
        className="select-none"
      >
        {name}
      </text>
      {/* Value text */}
      <text
        x={endX + textOffset}
        y={endY + 8}
        fill="#F46C6C"
        textAnchor={anchor}
        dominantBaseline="central"
        fontSize={11}
        fontWeight="500"
        className="select-none"
      >
        {value}
      </text>
    </g>
  );
};

export default function DashboardPie({
  data: chartData = [],
  title = "",
  totalText
}: DashboardPieProps) {
  // Sort data by value descending
  const sortedData = [...chartData].sort((a, b) => b.value - a.value);
  const noData = !sortedData || sortedData.length === 0;
  const containerRef = useRef<HTMLDivElement>(null);
  const [outerRadius, setOuterRadius] = useState(80);

  // ✅ Calculate total
  const total = sortedData.reduce((sum, item) => sum + item.value, 0);

  const handleResize = (width: number) => {
    const radius = Math.min(70, width / 6);
    setOuterRadius(radius);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      const style = document.createElement("style");
      style.textContent = `
.chart-container svg,
.chart-container svg *,
.recharts-wrapper svg,
.recharts-wrapper svg * {
  outline: none !important;
  -webkit-tap-highlight-color: transparent !important;
}
.chart-container .select-none {
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}
`;
      document.head.appendChild(style);

      const svgElements = container.querySelectorAll("svg, svg *");
      svgElements.forEach((element) => {
        (element as HTMLElement).setAttribute("tabindex", "-1");
        (element as HTMLElement).style.outline = "none";
      });

      const handleMouseDown = (e: Event) => e.preventDefault();
      const handleClick = (e: Event) => {
        e.preventDefault();
        const target = e.target as HTMLElement;
        if (target && typeof target.blur === "function") target.blur();
      };

      container.addEventListener("mousedown", handleMouseDown);
      container.addEventListener("click", handleClick);

      return () => {
        container.removeEventListener("mousedown", handleMouseDown);
        container.removeEventListener("click", handleClick);
        if (document.head.contains(style)) {
          document.head.removeChild(style);
        }
      };
    }
  }, [sortedData]);

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center w-full chart-container"
      style={{ width: "100%", height: 380 }}
    >
      <p className="font-semibold text-lg mb-3 text-gray-800">{title}</p>

      {noData ? (
        <div className="flex flex-col items-center justify-center w-full h-[320px] rounded-xl border border-red-200 bg-red-50">
          <PieIcon className="w-12 h-12 text-red-400" />
          <p className="mt-3 text-red-600 font-medium">No Data Available</p>
        </div>
      ) : (
        <>
          <ResponsiveContainer
            width="100%"
            height="100%"
            onResize={({ width }) => handleResize(width || 400)}
          >
            <PieChart
              margin={{ top: 40, right: 80, bottom: 40, left: 80 }}
              tabIndex={-1}
            >
              <Pie
                data={sortedData}
                cx="50%"
                cy="50%"
                outerRadius={outerRadius}
                label={renderSmartLabel}
                labelLine={false}
                dataKey="value"
                nameKey="name"
                tabIndex={-1}
                startAngle={90}
                endAngle={450}
                paddingAngle={1}
              >
                {sortedData.map((_, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={COLORS[idx % COLORS.length]}
                    stroke="white"
                    strokeWidth={1}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} cursor={false} />
            </PieChart>
          </ResponsiveContainer>

          {/* ✅ Total below chart */}
          <p className="mt-4 text-gray-700 font-semibold">
            {totalText}: <span className="text-red-600">{total}</span>
          </p>
        </>
      )}
    </div>
  );
}
