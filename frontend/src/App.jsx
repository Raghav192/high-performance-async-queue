import { useState } from "react";
import FileUploader from "./components/FileUploader";
import ResultDisplay from "./components/ResultDisplay";
import TaskStatusTracker from "./components/TaskStatusTracker";
import HistoryDashboard from "./components/HistoryDashboard";
import UploadModal from "./components/UploadModal";
import BentoGrid from "./components/BentoGrid";
import { LayoutGrid, Menu } from "lucide-react";

export default function App() {
  const [taskId, setTaskId] = useState("");
  const [taskStatus, setTaskStatus] = useState(null);
  const [fileName, setFileName] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  function handleTaskCreated(task, uploadedFileName) {
    setTaskId(task.task_id);
    setTaskStatus(task);
    setFileName(uploadedFileName);
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col text-slate-900 font-sans selection:bg-sky-200">
<div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-80px] left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-slate-400/20 blur-[120px] rounded-full" />
      </div>
<div className="pt-6 px-4 flex justify-center w-full z-50 sticky top-0">
          <nav className="bg-white/60 backdrop-blur-md border border-slate-200/50 shadow-sm rounded-full w-full max-w-5xl px-6 py-4 flex items-center justify-between">
            <div 
              className="flex items-center gap-2.5 text-xl font-bold tracking-tight cursor-pointer"
              onClick={() => {
                setTaskId(null);
                setTaskStatus(null);
              }}
            >
              <img src="/logo.png" alt="NexFlow Logo" className="w-7 h-7 object-contain drop-shadow-sm" />
              NexFlow.
            </div>
            
            <div className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-wide text-slate-600">
            </div>
          </nav>
        </div>

        <main className="relative mx-auto flex w-full max-w-7xl flex-col px-4 pt-12 md:pt-2 pb-24 sm:px-6 lg:px-8 items-center flex-1 z-10">
          
          {!taskId && (
            <div className="w-full grid lg:grid-cols-2 gap-8 lg:gap-16 items-center max-w-[1000px] mx-auto mt-0">
<div className="text-left relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <h1 className="text-5xl md:text-[56px] font-bold tracking-tight text-slate-900 mb-6 leading-[1.1]">
                  Upload documents get<br/>instant insights
                </h1>
                <p className="text-[17px] text-slate-500 mb-10 max-w-[460px] leading-relaxed">
                  Find key clauses, extract data, and collaborate effortlessly. workflow with enterprise-grade AI that understands context and delivers
                </p>
              </div>
<div className="w-full max-w-[380px] mx-auto lg:ml-auto relative z-10 cursor-pointer group animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150" onClick={() => setIsModalOpen(true)}>
                <FileUploader />
              </div>
            </div>
          )}

          {!taskId && <BentoGrid />}
{taskId && (
            <div className="w-full max-w-[1000px] mx-auto mt-12 transition-all duration-700 relative z-10 animate-in fade-in slide-in-from-bottom-8">
               <div className="hidden">
                 <TaskStatusTracker taskId={taskId} onTaskUpdate={setTaskStatus} />
               </div>
               <ResultDisplay taskStatus={taskStatus} />
            </div>
          )}
        </main>
<UploadModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onTaskCreated={handleTaskCreated}
      />
    </div>
  );
}
