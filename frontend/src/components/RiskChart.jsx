import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = {
  Low: "#38a169",
  Medium: "#dd6b20",
  High: "#e53e3e",
};

const RADIAN = Math.PI / 180;

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
  if (percent < 0.05) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={13}
      fontWeight="700"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0];
    return (
      <div
        style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          padding: "10px 16px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: "600",
            color: COLORS[name] || "#2d3748",
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: COLORS[name],
              display: "inline-block",
            }}
          />
          {name} Risk
        </div>
        <div style={{ color: "#4a5568", marginTop: 4, fontSize: 14 }}>
          {value} patient{value !== 1 ? "s" : ""}
        </div>
      </div>
    );
  }
  return null;
};

export default function RiskChart({ data }) {
  const chartData =
    data && data.length > 0
      ? data
      : [
          { name: "Low", value: 12 },
          { name: "Medium", value: 8 },
          { name: "High", value: 4 },
        ];

  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div
      style={{
        background: "white",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        border: "1px solid #e2e8f0",
        height: "100%",
      }}
    >
      <div style={{ marginBottom: "8px" }}>
        <h3
          style={{
            fontSize: "16px",
            fontWeight: "700",
            color: "#1a365d",
            marginBottom: "4px",
          }}
        >
          Risk Distribution
        </h3>
        <p style={{ fontSize: "13px", color: "#718096" }}>
          {total} total prediction{total !== 1 ? "s" : ""}
        </p>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            outerRadius={95}
            innerRadius={45}
            dataKey="value"
            labelLine={false}
            label={renderCustomLabel}
            strokeWidth={2}
            stroke="white"
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[entry.name] || "#718096"}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => (
              <span style={{ color: "#4a5568", fontWeight: "500", fontSize: 13 }}>
                {value} Risk
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
