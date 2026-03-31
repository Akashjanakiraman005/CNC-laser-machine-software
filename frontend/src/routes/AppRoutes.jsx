import { Navigate, Route, Routes } from "react-router-dom";
import Login from "../pages/Login/Login";
import Dashboard from "../pages/Dashboard/Dashboard";
import UploadDesign from "../pages/UploadDesign/UploadDesign";
import ToolpathPreview from "../pages/ToolpathPreview/ToolpathPreview";
import Simulation from "../pages/Simulation/Simulation";
import GcodeViewer from "../pages/GcodeViewer/GcodeViewer";
import MachineConnection from "../pages/MachineConnection/MachineConnection";
import JobMonitor from "../pages/JobMonitor/JobMonitor";
import JobHistory from "../pages/JobHistory/JobHistory";
import Reports from "../pages/Reports/Reports";
import Settings from "../pages/Settings/Settings";
import Analytics from "../pages/Analytics/Analytics";
import { useAuth } from "../context/AuthContext";

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route path="/upload" element={<PrivateRoute><UploadDesign /></PrivateRoute>} />
      <Route path="/toolpath" element={<PrivateRoute><ToolpathPreview /></PrivateRoute>} />
      <Route path="/simulation" element={<PrivateRoute><Simulation /></PrivateRoute>} />
      <Route path="/gcode" element={<PrivateRoute><GcodeViewer /></PrivateRoute>} />
      <Route path="/machine" element={<PrivateRoute><MachineConnection /></PrivateRoute>} />
      <Route path="/monitor" element={<PrivateRoute><JobMonitor /></PrivateRoute>} />
      <Route path="/history" element={<PrivateRoute><JobHistory /></PrivateRoute>} />
      <Route path="/reports" element={<PrivateRoute><Reports /></PrivateRoute>} />
      <Route path="/analytics" element={<PrivateRoute><Analytics /></PrivateRoute>} />
      <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
