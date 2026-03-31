import "./Navbar.css";

const Navbar = ({ title = "CNC Laser Cutting Software System", userName = "Operator" }) => {
  return (
    <header className="navbar panel">
      <div>
        <h1 className="page-title">{title}</h1>
        <p className="page-subtitle">Live machine telemetry and production workflow</p>
      </div>
      <div className="navbar-status-wrap">
        <span className="status-badge success">System Online</span>
        <div className="navbar-user">
          <span className="status-dot" />
          <span>{userName}</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
