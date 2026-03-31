import { useEffect, useState } from "react";
import Layout from "../../components/Layout/Layout";
import api from "../../services/api";
import { generateReport, getJobs, getReports } from "../../services/cncService";
import "./Reports.css";

const Reports = () => {
  const [jobId, setJobId] = useState("");
  const [reports, setReports] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  const computedBaseUrl = api.defaults.baseURL || "http://localhost:5000/api";
  const backendOrigin = computedBaseUrl.startsWith("/")
    ? "http://localhost:5000"
    : computedBaseUrl.replace(/\/api\/?$/, "");

  const fetchJobs = async () => {
    const response = await getJobs();
    const list = response.data || [];
    setJobs(list);
    if (!jobId && list.length > 0) {
      setJobId(list[0]._id);
    }
  };

  const fetchReports = async () => {
    const response = await getReports();
    setReports(response.data || []);
  };

  useEffect(() => {
    fetchJobs();
    fetchReports();
  }, []);

  const generate = async () => {
    if (!jobId) {
      setError("Select a job first");
      return;
    }
    setError("");
    await generateReport(jobId);
    fetchReports();
  };

  return (
    <Layout title="Reports">
      <div className="panel reports-form">
        <select value={jobId} onChange={(e) => setJobId(e.target.value)}>
          <option value="">Select job</option>
          {jobs.map((job) => (
            <option key={job._id} value={job._id}>
              {job.fileName} | {job.status}
            </option>
          ))}
        </select>
        <button className="btn-primary" onClick={generate}>Generate PDF Report</button>
        <button className="btn-secondary" onClick={fetchReports}>Refresh Reports</button>
      </div>
      {error && (
        <div className="panel">
          <p className="reports-error">{error}</p>
        </div>
      )}
      <div className="panel">
        <h3>Generated Reports</h3>
        {reports.length === 0 ? (
          <p className="reports-empty">No reports generated yet.</p>
        ) : (
          <table className="reports-table">
            <thead>
              <tr>
                <th>Report</th>
                <th>Design File</th>
                <th>Material</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Power</th>
                <th>Speed</th>
                <th>Generated</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report._id}>
                  <td>
                    <a href={`${backendOrigin}${report.reportFile}`} target="_blank" rel="noreferrer">
                      Open PDF
                    </a>
                  </td>
                  <td>{report.jobId?.fileName || "-"}</td>
                  <td>{report.jobId?.material || "-"}</td>
                  <td>{report.jobId?.status || "-"}</td>
                  <td>{typeof report.jobId?.progress === "number" ? `${report.jobId.progress}%` : "-"}</td>
                  <td>{report.jobId?.laserPower ?? "-"}</td>
                  <td>{report.jobId?.speed ?? "-"}</td>
                  <td>{new Date(report.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
};

export default Reports;
