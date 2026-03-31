import { useEffect, useState } from "react";
import Layout from "../../components/Layout/Layout";
import JobTable from "../../components/JobTable/JobTable";
import { getJobs, getUploadedFiles } from "../../services/cncService";
import "./JobHistory.css";

const JobHistory = () => {
  const [jobs, setJobs] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        const [jobsResponse, filesResponse] = await Promise.all([getJobs(), getUploadedFiles()]);
        setJobs(jobsResponse.data || []);
        setUploadedFiles(filesResponse?.data?.files || []);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load history");
      }
    };

    load();
  }, []);

  return (
    <Layout title="Job History">
      {error && <div className="panel history-error">{error}</div>}
      <section className="panel upload-history-panel">
        <h3>Uploaded SVG Files</h3>
        {uploadedFiles.length === 0 ? (
          <p className="job-history-note">No uploaded SVG files yet.</p>
        ) : (
          <ul className="upload-history-list">
            {uploadedFiles.map((file) => (
              <li key={file}>{file}</li>
            ))}
          </ul>
        )}
      </section>
      <JobTable jobs={jobs} />
    </Layout>
  );
};

export default JobHistory;
