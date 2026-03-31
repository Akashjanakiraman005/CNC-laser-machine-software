import "./ControlPanel.css";

const ControlPanel = ({ onStart, onPause, onStop, onEmergencyStop }) => {
  return (
    <div className="control-panel panel">
      <h3>Control Panel</h3>
      <div className="control-actions">
        <button className="btn-primary" onClick={onStart}>Start</button>
        <button className="btn-secondary" onClick={onPause}>Pause</button>
        <button className="btn-secondary" onClick={onStop}>Stop</button>
        <button className="btn-emergency" onClick={onEmergencyStop}>Emergency Stop</button>
      </div>
    </div>
  );
};

export default ControlPanel;
