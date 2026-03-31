import { useState } from "react";
import "./FileUpload.css";

const FileUpload = ({ onUpload }) => {
  const [file, setFile] = useState(null);

  const submitHandler = (event) => {
    event.preventDefault();
    if (file && onUpload) {
      onUpload(file);
    }
  };

  return (
    <form className="file-upload panel" onSubmit={submitHandler}>
      <label htmlFor="svgFile">Import SVG Design</label>
      <input id="svgFile" type="file" accept=".svg" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button type="submit" className="btn-primary btn-sm">Upload</button>
    </form>
  );
};

export default FileUpload;
