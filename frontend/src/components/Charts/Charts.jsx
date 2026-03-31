import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LineElement,
  Legend,
  LinearScale,
  PointElement,
  Tooltip
} from "chart.js";
import { Bar, Line, Pie } from "react-chartjs-2";
import "./Charts.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend);

const Charts = ({ analytics }) => {
  const statusLabels = analytics?.statusBreakdown?.map((item) => item.status) || [];
  const statusValues = analytics?.statusBreakdown?.map((item) => item.count) || [];

  const materialLabels = analytics?.materialUsage?.map((item) => item.material) || [];
  const materialValues = analytics?.materialUsage?.map((item) => item.count) || [];

  const dailyLabels = analytics?.dailyJobs?.map((item) => item.date) || [];
  const dailyValues = analytics?.dailyJobs?.map((item) => item.count) || [];

  const hasStatusData = statusValues.some((count) => count > 0);
  const hasMaterialData = materialValues.some((count) => count > 0);
  const hasDailyData = dailyValues.some((count) => count > 0);

  return (
    <div className="charts-grid">
      <div className="panel">
        <h3>Status Breakdown</h3>
        {hasStatusData ? (
          <Bar
            data={{
              labels: statusLabels,
              datasets: [
                {
                  label: "Jobs",
                  data: statusValues,
                  backgroundColor: "#9ca3af"
                }
              ]
            }}
            options={{ responsive: true, maintainAspectRatio: false }}
          />
        ) : (
          <p className="charts-empty">No status analytics yet. Run a few jobs first.</p>
        )}
      </div>
      <div className="panel">
        <h3>Material Usage</h3>
        {hasMaterialData ? (
          <Pie
            data={{
              labels: materialLabels,
              datasets: [
                {
                  label: "Usage",
                  data: materialValues,
                  backgroundColor: ["#e5e7eb", "#9ca3af", "#6b7280", "#4b5563", "#374151", "#1f2937"]
                }
              ]
            }}
            options={{ responsive: true, maintainAspectRatio: false }}
          />
        ) : (
          <p className="charts-empty">No material data yet.</p>
        )}
      </div>
      <div className="panel charts-full">
        <h3>Jobs Trend (Last 7 Days)</h3>
        {hasDailyData ? (
          <Line
            data={{
              labels: dailyLabels,
              datasets: [
                {
                  label: "Jobs per day",
                  data: dailyValues,
                  borderColor: "#e5e7eb",
                  backgroundColor: "rgba(229, 231, 235, 0.14)",
                  tension: 0.3,
                  fill: true
                }
              ]
            }}
            options={{ responsive: true, maintainAspectRatio: false }}
          />
        ) : (
          <p className="charts-empty">No trend data yet.</p>
        )}
      </div>
    </div>
  );
};

export default Charts;
