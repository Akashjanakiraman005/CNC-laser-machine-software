import { useMemo } from "react";
import Layout from "../../components/Layout/Layout";
import ToolpathViewer from "../../components/ToolpathViewer/ToolpathViewer";
import "./ToolpathPreview.css";

const ToolpathPreview = () => {
  const toolpath = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("toolpath") || "[]");
    } catch {
      return [];
    }
  }, []);

  return (
    <Layout title="Toolpath Preview">
      <ToolpathViewer toolpath={toolpath} />
    </Layout>
  );
};

export default ToolpathPreview;
