import Navbar from "../Navbar/Navbar";
import Sidebar from "../Sidebar/Sidebar";
import Footer from "../Footer/Footer";

const Layout = ({ title, children }) => {
  return (
    <div className="page-shell">
      <Sidebar />
      <div className="main-content">
        <Navbar title={title} />
        {children}
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
