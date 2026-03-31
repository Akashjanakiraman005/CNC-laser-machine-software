import { useEffect, useMemo, useState } from "react";
import Layout from "../../components/Layout/Layout";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import JobTable from "../../components/JobTable/JobTable";
import { getJobs } from "../../services/cncService";
import "./Dashboard.css";

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const jobsRes = await getJobs();
        setJobs(jobsRes.data || []);
      } catch (error) {
        console.error(error);
      }
    };

    loadData();
  }, []);

  const sortedJobs = useMemo(
    () => [...jobs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [jobs]
  );

  const currentJob = sortedJobs.find((job) => ["running", "paused", "queued"].includes(job.status));
  const jobsToday = sortedJobs.filter((job) => {
    const created = new Date(job.createdAt);
    const now = new Date();
    return created.toDateString() === now.toDateString();
  }).length;

  const averageProgress = sortedJobs.length
    ? Math.round(sortedJobs.reduce((sum, job) => sum + (job.progress || 0), 0) / sortedJobs.length)
    : 0;

  const completedJobs = sortedJobs.filter((job) => job.status === "completed").length;
  const runningJobs = sortedJobs.filter((job) => job.status === "running").length;
  const failedJobs = sortedJobs.filter((job) => job.status === "failed").length;
  const totalRuntimeHours = Math.round((completedJobs * 38) / 10) / 10;

  return (
    <Layout title="Dashboard">
      <section className="dashboard-grid">
        <DashboardCard
          label="Machine Status"
          value={runningJobs > 0 ? "Running" : "Idle"}
          hint={runningJobs > 0 ? "Laser is currently active" : "Ready for next operation"}
          tone={runningJobs > 0 ? "success" : "warning"}
        />
        <DashboardCard
          label="Current Job"
          value={currentJob?.fileName || "No Active Job"}
          hint={currentJob ? `Material: ${currentJob.material || "-"}` : "Load a design to begin"}
          className="current-job-card"
        />
        <DashboardCard label="Job Progress" value={`${averageProgress}%`} hint="Average progress across jobs" />
        <DashboardCard label="Jobs Today" value={jobsToday} hint="Created in current shift" />
        <DashboardCard label="Total Runtime" value={`${totalRuntimeHours}h`} hint="Estimated laser runtime" />
        <DashboardCard label="Errors" value={failedJobs} hint="Failed jobs requiring review" tone="error" />
        <DashboardCard
          label="System Status"
          value={failedJobs === 0 ? "Stable" : "Attention"}
          hint={failedJobs === 0 ? "No critical events" : "Check report logs"}
          tone={failedJobs === 0 ? "success" : "warning"}
        />
      </section>

      <section className="dashboard-lower">
        <JobTable jobs={sortedJobs.slice(0, 8)} />
        <aside className="panel dashboard-side-panel">
          <h3>Operations Summary</h3>
          <div className="summary-row">
            <span>Completed Jobs</span>
            <strong>{completedJobs}</strong>
          </div>
          <div className="summary-row">
            <span>Queued Jobs</span>
            <strong>{sortedJobs.filter((job) => job.status === "queued").length}</strong>
          </div>
          <div className="summary-row">
            <span>Paused Jobs</span>
            <strong>{sortedJobs.filter((job) => job.status === "paused").length}</strong>
          </div>
          <div className="summary-row">
            <span>Critical Alerts</span>
            <strong>{failedJobs}</strong>
          </div>
        </aside>
      </section>
    </Layout>
  );
};

export default Dashboard;
