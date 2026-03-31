import "./ProgressBar.css";

const ProgressBar = ({ value = 0 }) => {
  return (
    <div className="progress-wrap panel">
      <div className="progress-label">
        <span>Job Progress</span>
        <strong>{value}%</strong>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
};

export default ProgressBar;
