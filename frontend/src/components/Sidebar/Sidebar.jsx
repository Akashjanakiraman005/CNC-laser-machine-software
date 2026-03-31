import { NavLink } from "react-router-dom";
import {
  FiActivity,
  FiAlertOctagon,
  FiBarChart2,
  FiCode,
  FiCpu,
  FiHome,
  FiLayers,
  FiSettings,
  FiUpload,
  FiZap
} from "react-icons/fi";
import { LuScanLine } from "react-icons/lu";
import { TbTimelineEventText } from "react-icons/tb";
import "./Sidebar.css";

const links = [
  { label: "Dashboard", to: "/", icon: FiHome },
  { label: "Upload Design", to: "/upload", icon: FiUpload },
  { label: "Toolpath Preview", to: "/toolpath", icon: FiLayers },
  { label: "Simulation", to: "/simulation", icon: FiActivity },
  { label: "G-code Viewer", to: "/gcode", icon: FiCode },
  { label: "Machine", to: "/machine", icon: FiCpu },
  { label: "Job Monitor", to: "/monitor", icon: FiZap },
  { label: "Job History", to: "/history", icon: TbTimelineEventText },
  { label: "Analytics", to: "/analytics", icon: FiBarChart2 },
  { label: "Reports", to: "/reports", icon: LuScanLine },
  { label: "Settings", to: "/settings", icon: FiSettings }
];

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-shell">
        <div className="sidebar-brand">
          <span className="brand-mark">CL</span>
          <div>
            <strong>CNC Laser</strong>
            <p>Industrial Console</p>
          </div>
        </div>

        <nav>
          {links.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}>
              <Icon className="side-icon" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button type="button" className="btn-emergency sidebar-emergency">
          <FiAlertOctagon aria-hidden="true" />
          Emergency Stop
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
