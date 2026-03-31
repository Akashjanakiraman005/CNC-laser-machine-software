import { useEffect, useState } from "react";
import Layout from "../../components/Layout/Layout";
import Charts from "../../components/Charts/Charts";
import { getAnalytics } from "../../services/cncService";
import "./Analytics.css";

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = async () => {
    try {
      setError("");
      const response = await getAnalytics();
      setAnalytics(response.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load analytics");
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Layout title="Analytics Dashboard">
      <div className="panel analytics-summary">
        <button className="btn-primary" onClick={load}>Refresh Analytics</button>
        <p className="analytics-updated">
          Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : "-"}
        </p>
      </div>
      {error && <div className="panel analytics-error">{error}</div>}
      <div className="panel analytics-kpis">
        <p>Total Jobs: {analytics?.totalJobs ?? 0}</p>
        <p>Jobs Today: {analytics?.jobsToday ?? 0}</p>
        <p>Completion Rate: {analytics?.completionRate ?? 0}%</p>
        <p>Average Progress: {analytics?.averageProgress ?? 0}%</p>
        <p>Running: {analytics?.runningJobs ?? 0}</p>
        <p>Queued: {analytics?.queuedJobs ?? 0}</p>
        <p>Paused: {analytics?.pausedJobs ?? 0}</p>
        <p>Failed: {analytics?.failedJobs ?? 0}</p>
      </div>
      <Charts analytics={analytics} />

      <div className="panel analytics-recent">
        <h3>Recent Jobs</h3>
        {!analytics?.recentJobs?.length ? (
          <p className="analytics-empty">No jobs yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>File</th>
                <th>Status</th>
                <th>Material</th>
                <th>Progress</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {analytics.recentJobs.map((job) => (
                <tr key={job._id}>
                  <td>{job.fileName}</td>
                  <td>{job.status}</td>
                  <td>{job.material}</td>
                  <td>{job.progress}%</td>
                  <td>{new Date(job.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
};

export default Analytics;
