import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function SalesChart({ data }) {
  return (
    <ResponsiveContainer
      width="100%"
      height={350}
    >
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />

        <XAxis dataKey="tanggal" />

        <YAxis />

        <Tooltip />

        <Line
          type="monotone"
          dataKey="total"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}