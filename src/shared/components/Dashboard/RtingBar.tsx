import {
  BarChart,
  XAxis,
  YAxis,
  Bar,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
} from "recharts";
import React, { useRef, useEffect } from "react";
import type {
  ValueType,
  NameType,
} from "recharts/types/component/DefaultTooltipContent";

type RatingBarData = {
  name: string;
  Value: number;
};

type RatingBarProps = {
  data: RatingBarData[];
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
          borderRadius: "10px", // rounded corners
          padding: "8px 12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        }}
      >
        <p style={{ margin: 0, fontWeight: "bold" }}>{label}</p>
        <p style={{ margin: 0, color: "#E41D2D" }}>
          {payload[0].value?.toFixed(2)}%
        </p>
      </div>
    );
  }
  return null;
};

export default function RatingBar({ data }: RatingBarProps) {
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

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center w-full chart-container"
      style={{ width: "100%", height: 300 }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} tabIndex={-1}>
          <XAxis dataKey="name" />
          <YAxis domain={[0, 100]} tickFormatter={(n: number) => `${n}%`} />
          <Tooltip content={<CustomTooltip />} cursor={false} />
          {/* ✅ must match "value" in RatingBarData */}
          <Bar dataKey="Value" fill="#E41D2D" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
