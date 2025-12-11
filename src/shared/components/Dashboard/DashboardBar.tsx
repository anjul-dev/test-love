import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
} from "recharts";
import React, { useRef, useEffect } from "react";
import type {
  ValueType,
  NameType,
} from "recharts/types/component/DefaultTooltipContent";

const COLORS = ["#E41D2D", "#ec5464", "#f48c9c", "#f9d4d7"];

export type BarChartData = {
  date: string;
  "1"?: number;
  "2"?: number;
  "3"?: number;
  "4"?: number;
};

type DashboardBarProps = {
  data: BarChartData[];
  title: string;
};

const LABELS: Record<string, string> = {
  "1": "Customers",
  "2": "Dealers",
  "3": "Retailers",
  "4": "Employees",
};

// ✅ Custom Tooltip with rounded corners
const CustomTooltip = ({
  active,
  payload,
  label,
}: TooltipProps<ValueType, NameType>) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          backgroundColor: "white",
          border: "1px solid #ddd",
          borderRadius: "12px", // <-- Rounded corners
          padding: "10px 14px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        }}
      >
        <p style={{ margin: 0, fontWeight: "bold" }}>{label}</p>
        {payload.map((entry, idx) => (
          <p
            key={`tooltip-${idx}`}
            style={{ margin: 0, color: entry.color, fontSize: 13 }}
          >
            {LABELS[entry.name as string] || entry.name}:{" "}
            <strong>{entry.value}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function DashboardBar({ data, title }: DashboardBarProps) {
  const containerRef = useRef<HTMLDivElement>(null);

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
        document.head.removeChild(style);
      };
    }
  }, [data]);

  const sample: BarChartData[] = new Array(6).fill(0).map((_, i) => ({
    date: `${i}-09-${2025 + i}`,
    "1": Math.floor(Math.random() * 10),
    "2": Math.floor(Math.random() * 10),
    "3": Math.floor(Math.random() * 10),
    "4": Math.floor(Math.random() * 10),
  }));

  const maxVisibleBars = 20;

  // Determine if scroll is needed
  const isScrollable = data.length > maxVisibleBars;

  // Bar size and chart width
  const minBarWidth = 20;
  const maxBarWidth = 60;
  const gapBetweenBars = 10;

  let chartWidth: number;
  let barSize: number;

  if (isScrollable) {
    // Scrollable: width grows with data
    chartWidth = data.length * (maxBarWidth + gapBetweenBars);
    barSize = Math.floor(chartWidth / data.length) - gapBetweenBars;
    barSize = Math.max(minBarWidth, Math.min(maxBarWidth, barSize));
  } else {
    // Fill container: width = 100%, barSize adjusts automatically
    chartWidth = undefined; // ResponsiveContainer will fill parent
    barSize = Math.floor(100 / Math.max(data.length, 1)); // relatve size
  }
  return (
    <div style={{ width: "100%" }}>
      <p className="font-semibold text-lg mb-1">{title}</p>
      <div
        style={{
          width: "100%",
          overflowX: isScrollable ? "auto" : "hidden",
          paddingBottom: 10,
        }}
      >
        <div style={{ width: isScrollable ? chartWidth : "100%" }}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={data}
              barSize={20}
              margin={{ top: 20, right: 20, bottom: 60, left: 10 }}
            >
              <XAxis dataKey="date" interval={0} angle={-45} textAnchor="end" />
              <YAxis allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} cursor={false} />
              <Bar dataKey="1" fill={COLORS[0]} />
              <Bar dataKey="2" fill={COLORS[1]} />
              <Bar dataKey="3" fill={COLORS[2]} />
              <Bar dataKey="4" fill={COLORS[3]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
