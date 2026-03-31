import Layout from "../../components/Layout/Layout";
import "./Settings.css";

const Settings = () => {
  return (
    <Layout title="Settings">
      <section className="settings-grid">
        <div className="panel">
          <h3>Machine Defaults</h3>
          <p>Default Port: COM3</p>
          <p>Default Baud Rate: 115200</p>
          <p>Acceleration: 800 mm/s2</p>
        </div>
        <div className="panel">
          <h3>Material Library</h3>
          <p>Acrylic: Power 55, Speed 1200, Passes 1</p>
          <p>Plywood: Power 65, Speed 900, Passes 2</p>
          <p>Stainless Marking: Power 40, Speed 1500, Passes 1</p>
        </div>
        <div className="panel">
          <h3>Safety Rules</h3>
          <p>Door interlock check enabled</p>
          <p>Emergency stop latch enabled</p>
          <p>Exhaust monitoring active</p>
        </div>
        <div className="panel">
          <h3>Notifications</h3>
          <p>Shift summary email: enabled</p>
          <p>Fault alerts: immediate</p>
          <p>Maintenance reminder: every 40 hours</p>
        </div>
      </section>
    </Layout>
  );
};

export default Settings;
