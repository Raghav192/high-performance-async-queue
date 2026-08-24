import { UploadCloud } from "lucide-react";

export default function FileUploader() {
  return (
    <div className="w-full relative flex flex-col items-center mt-12 mb-8 drop-shadow-[0_15px_35px_rgba(30,41,59,0.3)]">
<div className="relative w-full max-w-[720px] flex flex-col items-center z-10 transition-transform hover:scale-[1.01] duration-300">
<div className="w-full h-[380px] bg-slate-800 rounded-[24px] relative z-10 p-[12px] pb-[40px] flex justify-center mt-2">
<div className="w-full h-full bg-white rounded-[16px] shadow-sm relative overflow-hidden flex flex-col">
<div className="absolute inset-[10px] rounded-[12px] border-[2px] border-dashed border-slate-200 flex flex-col items-center justify-center pb-20 pt-2 bg-white z-10">
                
                <div className="w-12 h-12 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-slate-100 rounded-[14px] flex items-center justify-center mb-4 text-slate-800">
                  <UploadCloud className="w-5 h-5" strokeWidth={1.5} />
                </div>

                <h3 className="text-[17px] font-semibold text-[#1e293b] mb-1">
                  Drop your documents here
                </h3>
                
                <p className="text-[12px] text-slate-400 mb-6 font-medium tracking-wide">
                  PDF, DOCX, TXT up to 50MB
                </p>

                <button className="bg-slate-800 text-white px-7 py-3 rounded-full text-[14px] font-semibold shadow-[0_4px_14px_rgba(30,41,59,0.4)] hover:bg-slate-700 transition-colors pointer-events-auto active:scale-95 z-20 relative">
                  Browse Files
                </button>
            </div>
            
          </div>
        </div>
<div className="absolute bottom-0 w-full h-[180px] z-20 pointer-events-none rounded-b-[24px] overflow-hidden">
          <svg preserveAspectRatio="none" viewBox="0 0 1200 300" className="w-full h-full drop-shadow-md">
            <defs>
              <linearGradient id="flapGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>
            <path d="M 0,300 L 0,0 Q 600,220 1200,0 L 1200,300 Z" fill="url(#flapGradient)" />
            <path d="M 0,0 Q 600,220 1200,0" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="4" />
          </svg>
        </div>

      </div>
    </div>
  );
}
