import { useState, useRef } from "react";
import axios from "axios";
import { X, UploadCloud, File as FileIcon, Trash2 } from "lucide-react";
import { cn } from "../utils/cn";

export default function UploadModal({ isOpen, onClose, onTaskCreated }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [publish, setPublish] = useState(true);
  const [allowDownload, setAllowDownload] = useState(false);
  
  const inputRef = useRef(null);

  if (!isOpen) return null;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setError(null);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const uploadFile = async () => {
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setError("Please upload a valid CSV file for this pipeline.");
      return;
    }

    setUploading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
      const response = await axios.post(
        `${baseUrl}/api/tasks/submit`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      onTaskCreated(response.data, selectedFile.name);
      onClose(); // Close modal on success
      setSelectedFile(null); // Reset
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-[24px] w-full max-w-md shadow-2xl flex flex-col max-h-[90vh]">
<div className="p-6 pb-4 shrink-0 flex flex-col relative">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 hover:bg-slate-100 rounded-full p-1.5"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-bold text-slate-900 mb-1 pr-8">Upload Document</h2>
          <p className="text-sm text-slate-500">Select one or multiple documents</p>
        </div>
<div className="overflow-y-auto px-6 pb-2 flex-1">
<div
            className={cn(
              "w-full rounded-xl border border-dashed border-slate-300 p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer mb-6",
              dragActive ? "border-slate-800 bg-slate-50" : "hover:border-slate-400 hover:bg-slate-50/50"
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleChange}
            />
            <div className="w-10 h-10 bg-white shadow-sm border border-slate-200 rounded-lg flex items-center justify-center mb-4 text-slate-600">
              <UploadCloud className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-700 mb-1">
              <span className="font-semibold text-slate-900">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-500">
              PDF, DOC, CSV, XLSX
            </p>
          </div>
{selectedFile && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Documents</h3>
              
              <div className="border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex gap-3 overflow-hidden">
                    <FileIcon className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    <div className="overflow-hidden">
                      <p className="text-sm font-medium text-slate-900 truncate" title={selectedFile.name}>
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{formatSize(selectedFile.size)}</p>
                    </div>
                  </div>
                  <button onClick={removeFile} className="text-slate-400 hover:text-rose-500 transition-colors p-1 shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center gap-4 sm:gap-6">
<label className="flex items-center gap-2 cursor-pointer">
                    <div className="relative">
                      <input type="checkbox" className="sr-only" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
                      <div className={cn("block w-8 h-4 rounded-full transition-colors", publish ? "bg-slate-900" : "bg-slate-200")}></div>
                      <div className={cn("absolute left-0.5 top-0.5 bg-white w-3 h-3 rounded-full transition-transform duration-200 ease-in-out", publish ? "translate-x-4" : "translate-x-0")}></div>
                    </div>
                    <span className="text-xs font-medium text-slate-700">Publish</span>
                  </label>
<label className="flex items-center gap-2 cursor-pointer">
                    <div className="relative">
                      <input type="checkbox" className="sr-only" checked={allowDownload} onChange={(e) => setAllowDownload(e.target.checked)} />
                      <div className={cn("block w-8 h-4 rounded-full transition-colors", allowDownload ? "bg-slate-900" : "bg-slate-200")}></div>
                      <div className={cn("absolute left-0.5 top-0.5 bg-white w-3 h-3 rounded-full transition-transform duration-200 ease-in-out", allowDownload ? "translate-x-4" : "translate-x-0")}></div>
                    </div>
                    <span className="text-xs font-medium text-slate-700">Allow Download</span>
                  </label>
                </div>
              </div>

              {error && (
                <p className="text-xs text-rose-500 mt-3">{error}</p>
              )}
            </div>
          )}
        </div>
<div className="p-6 shrink-0 border-t border-slate-100 mt-2 bg-white rounded-b-[24px] flex flex-col gap-3">
          <button
            onClick={uploadFile}
            disabled={!selectedFile || uploading}
            className="w-full bg-slate-900 text-white rounded-full py-3.5 text-sm font-medium hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? "Uploading..." : "Confirm and Publish"}
          </button>
          <button
            onClick={onClose}
            className="w-full bg-white text-slate-900 border border-slate-200 rounded-full py-3.5 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
