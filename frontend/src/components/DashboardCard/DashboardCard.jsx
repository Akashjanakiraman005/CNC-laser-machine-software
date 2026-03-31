import "./DashboardCard.css";

const DashboardCard = ({ label, value, hint, tone = "default", className = "" }) => {
  return (
    <article className={`dashboard-card panel ${tone} ${className}`.trim()}>
      <p>{label}</p>
      <h3>{value}</h3>
      <small>{hint}</small>
    </article>
  );
};

export default DashboardCard;
