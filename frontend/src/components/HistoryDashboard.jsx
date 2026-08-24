import { useEffect, useState } from "react";
import axios from "axios";
import { History, FileText, CheckCircle2, XCircle, Clock } from "lucide-react";
import { cn } from "../utils/cn";

export default function HistoryDashboard() {
  const [history, setHistory] = useState([]);
  
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
        const response = await axios.get(`${baseUrl}/api/tasks/history`);
        setHistory(response.data);
      } catch (e) {
        console.error("Failed to fetch history", e);
      }
    };
    
    fetchHistory();
    const interval = setInterval(fetchHistory, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white border border-slate-200 rounded-[24px] p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-2.5 mb-6">
        <History className="text-sky-500 w-5 h-5" />
        <h2 className="text-lg font-bold text-slate-900">Recent Uploads</h2>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-100">
            <tr>
              <th className="px-2 py-4">File Name</th>
              <th className="px-2 py-4">Status</th>
              <th className="px-2 py-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan="3" className="px-4 py-12 text-center text-slate-400 text-sm">
                  No uploads yet.
                </td>
              </tr>
            ) : (
              history.slice(0, 5).map((task) => (
                <tr key={task.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors group">
                  <td className="px-2 py-4 font-medium text-slate-700 flex items-center gap-3 max-w-[150px]">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0 group-hover:text-sky-500 transition-colors" />
                    <span className="truncate" title={task.filename}>{task.filename}</span>
                  </td>
                  <td className="px-2 py-4">
                    <div className={cn(
                      "inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider",
                      task.status === "SUCCESS" && "text-emerald-500",
                      task.status === "FAILURE" && "text-rose-500",
                      ["PENDING", "PROCESSING"].includes(task.status) && "text-amber-500"
                    )}>
                      {task.status === "SUCCESS" && <CheckCircle2 className="w-4 h-4" />}
                      {task.status === "FAILURE" && <XCircle className="w-4 h-4" />}
                      {["PENDING", "PROCESSING"].includes(task.status) && <Clock className="w-4 h-4 animate-pulse" />}
                      <span>{task.status === "PROCESSING" ? "ANALYZING" : task.status}</span>
                    </div>
                  </td>
                  <td className="px-2 py-4 text-right">
                    <span className="text-[11px] font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded-md" title={task.id}>
                      {task.id.substring(0, 6)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
