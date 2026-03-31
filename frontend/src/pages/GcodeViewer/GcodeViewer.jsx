import { useEffect, useMemo, useState } from "react";
import Layout from "../../components/Layout/Layout";
import { getJobGcode, getJobs } from "../../services/cncService";
import { formatGcode } from "../../utils/gcodeFormatter";
import "./GcodeViewer.css";

const GcodeViewer = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [rawGcode, setRawGcode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadJobs = async (forceLatest = false) => {
    try {
      setError("");
      const response = await getJobs();
      const list = [...(response.data || [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setJobs(list);

      const latestWithGcode = list.find((job) => job.gcodeFile);
      if (latestWithGcode) {
        if (forceLatest) {
          setSelectedJobId(latestWithGcode._id);
          return;
        }

        if (selectedJobId && list.some((job) => job._id === selectedJobId)) {
          return;
        }

        setSelectedJobId(latestWithGcode._id);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load jobs");
    }
  };

  useEffect(() => {
    loadJobs(true);
  }, []);

  useEffect(() => {
    const loadGcode = async () => {
      if (!selectedJobId) {
        setRawGcode("");
        return;
      }

      try {
        setLoading(true);
        setError("");
        const response = await getJobGcode(selectedJobId);
        const text = response?.data?.gcode || "";
        setRawGcode(text);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to fetch G-code content");
        setRawGcode("");
      } finally {
        setLoading(false);
      }
    };

    loadGcode();
  }, [selectedJobId]);

  const formatted = useMemo(() => formatGcode(rawGcode), [rawGcode]);

  return (
    <Layout title="G-code Viewer">
      <div className="panel">
        <div className="gcode-toolbar">
          <label htmlFor="jobSelect">Select Job</label>
          <select
            id="jobSelect"
            value={selectedJobId}
            onChange={(event) => setSelectedJobId(event.target.value)}
          >
            <option value="">Choose a job</option>
            {jobs.map((job) => (
              <option key={job._id} value={job._id}>
                {job.fileName} | {job.status} | {new Date(job.createdAt).toLocaleString()}
              </option>
            ))}
          </select>
          <button className="btn-secondary" onClick={loadJobs}>
            Refresh
          </button>
          <button className="btn-primary" onClick={() => loadJobs(true)}>
            Latest Uploaded
          </button>
        </div>

        {loading && <p className="gcode-note">Loading G-code...</p>}
        {error && <p className="gcode-error">{error}</p>}
        {!loading && !error && !formatted && (
          <p className="gcode-note">No G-code found for this job yet.</p>
        )}
        {!!formatted && <pre className="gcode-block">{formatted}</pre>}
      </div>
    </Layout>
  );
};

export default GcodeViewer;
