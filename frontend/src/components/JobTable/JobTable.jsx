import "./JobTable.css";

const statusClass = (status) => {
  if (status === "completed" || status === "running") {
    return "success";
  }
  if (status === "failed") {
    return "error";
  }
  return "warning";
};

const JobTable = ({ jobs = [] }) => {
  return (
    <div className="job-table panel">
      <div className="job-table-head">
        <h3>Job History</h3>
        <span className="job-table-count">{jobs.length} records</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>File</th>
            <th>Material</th>
            <th>Status</th>
            <th>Progress</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job._id || `${job.fileName}-${job.createdAt}`}>
              <td>{job.fileName}</td>
              <td>{job.material}</td>
              <td>
                <span className={`status-badge ${statusClass(job.status)}`}>{job.status}</span>
              </td>
              <td>{job.progress}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default JobTable;
