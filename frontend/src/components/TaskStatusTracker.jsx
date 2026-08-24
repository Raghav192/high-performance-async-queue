import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { cn } from "../utils/cn";

export default function TaskStatusTracker({ taskId, onTaskUpdate }) {
  const [status, setStatus] = useState("WAITING");
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(d => d.length >= 3 ? "" : d + ".");
    }, 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!taskId) {
      setStatus("WAITING");
      return;
    }

    setStatus("CONNECTING");
    
    const wsUrl = `${import.meta.env.VITE_API_BASE_URL?.replace("http", "ws") || "ws://localhost:8000"}/api/ws/tasks/${taskId}`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setStatus(data.status);
      onTaskUpdate(data);
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      setStatus("WS_ERROR");
    };

    return () => {
      ws.close();
    };
  }, [taskId, onTaskUpdate]);

  if (!taskId) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm relative overflow-hidden flex flex-col justify-center min-h-[140px]">
      
      {status === "PROCESSING" && (
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-100 overflow-hidden">
          <div className="h-full bg-sky-400 w-1/3 animate-[slideRight_1.5s_infinite_linear]" style={{
            animation: "slideRight 2s infinite ease-in-out",
            transformOrigin: "left"
          }}/>
        </div>
      )}
      
      <div className="flex items-center gap-5 relative z-10">
        <div className={cn(
          "p-4 rounded-[18px] flex items-center justify-center shadow-sm shrink-0 transition-colors duration-500",
          ["PENDING", "CONNECTING"].includes(status) && "bg-amber-50 text-amber-500 border border-amber-100",
          status === "PROCESSING" && "bg-sky-50 text-sky-500 border border-sky-100 shadow-[0_0_20px_rgba(56,189,248,0.2)]",
          status === "SUCCESS" && "bg-emerald-50 text-emerald-500 border border-emerald-100",
          ["FAILURE", "WS_ERROR"].includes(status) && "bg-rose-50 text-rose-500 border border-rose-100"
        )}>
          {["PENDING", "CONNECTING"].includes(status) && <Clock className="w-7 h-7 animate-pulse" strokeWidth={2} />}
          {status === "PROCESSING" && <Loader2 className="w-7 h-7 animate-spin" strokeWidth={2} />}
          {status === "SUCCESS" && <CheckCircle2 className="w-7 h-7" strokeWidth={2} />}
          {["FAILURE", "WS_ERROR"].includes(status) && <XCircle className="w-7 h-7" strokeWidth={2} />}
        </div>
        
        <div className="flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1">Queue Status</p>
          <p className="text-slate-900 font-semibold text-lg flex items-center">
            {status === "CONNECTING" && "Connecting to stream..."}
            {status === "PENDING" && "In Queue"}
            {status === "PROCESSING" && <span>Analyzing Data<span className="text-sky-400 w-4 inline-block">{dots}</span></span>}
            {status === "SUCCESS" && "Processing Complete"}
            {status === "FAILURE" && "Processing Failed"}
            {status === "WS_ERROR" && "Connection Error"}
          </p>
        </div>
      </div>
      
      <style>{`
        @keyframes slideRight {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  );
}
