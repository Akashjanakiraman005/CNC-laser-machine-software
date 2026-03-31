import { useState } from "react";
import Layout from "../../components/Layout/Layout";
import FileUpload from "../../components/FileUpload/FileUpload";
import { createJob, uploadSvg } from "../../services/cncService";
import "./UploadDesign.css";

const UploadDesign = () => {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const uploadHandler = async (file) => {
    try {
      setError("");
      const response = await uploadSvg(file);
      const uploadData = response.data;
      localStorage.setItem("toolpath", JSON.stringify(uploadData.toolpath || []));

      // Auto-create job immediately so G-code is generated from the uploaded SVG toolpath.
      const jobResponse = await createJob({
        fileName: uploadData.file || file.name,
        material: "Acrylic",
        laserPower: 55,
        speed: 1200,
        toolpath: uploadData.toolpath || []
      });

      const createdJob = jobResponse?.data?.job;
      if (createdJob?._id) {
        localStorage.setItem("latestJobId", createdJob._id);
      }

      setResult({
        ...uploadData,
        jobId: createdJob?._id,
        gcodeFile: createdJob?.gcodeFile
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Upload or job creation failed");
    }
  };

  return (
    <Layout title="Import SVG Design">
      <FileUpload onUpload={uploadHandler} />
      {error && (
        <div className="panel upload-result">
          <p className="upload-error">{error}</p>
        </div>
      )}
      {result && (
        <div className="panel upload-result">
          <h3>Upload Complete</h3>
          <p>File: {result.file}</p>
          <p>Detected Paths: {result.rawPaths}</p>
          <p>Toolpath Points: {result.toolpathPoints}</p>
          <p>Job ID: {result.jobId || "Not created"}</p>
          <p>G-code File: {result.gcodeFile || "Not generated"}</p>
        </div>
      )}
    </Layout>
  );
};

export default UploadDesign;
