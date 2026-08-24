

export default function BentoGrid() {
  return (
    <div className="w-full max-w-[1000px] mx-auto mt-24 mb-32 px-4 md:px-0 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 relative z-10">
      
      <div className="mb-12 text-center md:text-left">
         <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">Built for scale.</h2>
         <p className="text-slate-500 mt-3 max-w-2xl text-[17px]">NexFlow is a high-performance data ingestion engine designed to handle massive datasets asynchronously without blocking the main thread.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 auto-rows-auto md:auto-rows-[250px]">
<div className="md:col-span-2 md:row-span-1 bg-white rounded-[32px] p-8 md:p-10 border border-slate-200/60 shadow-sm flex flex-col justify-between group relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-50 group-hover:opacity-100 transition-opacity" />
           <div className="relative z-10">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">High-Performance Architecture</h3>
              <p className="text-slate-500 font-normal text-[15px] leading-relaxed max-w-md">Powered by FastAPI and Celery, the backend decouples heavy data processing from the web server. Tasks are brokered via RabbitMQ, ensuring zero dropped requests under load.</p>
           </div>
        </div>
<div className="md:col-span-1 md:row-span-1 bg-white rounded-[32px] p-8 border border-slate-200/60 shadow-sm flex flex-col justify-between group">
           <div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Intelligent Parsing</h3>
              <p className="text-slate-500 font-normal text-[15px] leading-relaxed">Integrated with Pandas to automatically sanitize NaNs and infer optimal schema types for raw CSV data.</p>
           </div>
        </div>
<div className="md:col-span-1 md:row-span-1 bg-white rounded-[32px] p-8 border border-slate-200/60 shadow-sm flex flex-col justify-between group">
           <div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Asynchronous UX</h3>
              <p className="text-slate-500 font-normal text-[15px] leading-relaxed">The React frontend seamlessly polls the Celery worker state, delivering a real-time, non-blocking user experience.</p>
           </div>
        </div>
<div className="md:col-span-2 md:row-span-1 bg-white rounded-[32px] p-8 md:p-10 border border-slate-200/60 shadow-sm flex flex-col justify-between group relative overflow-hidden">
           <div className="absolute bottom-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-50 group-hover:opacity-100 transition-opacity" />
           <div className="relative z-10">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Local & Secure Execution</h3>
              <p className="text-slate-500 font-normal text-[15px] leading-relaxed max-w-md">The entire stack is containerized using Docker Compose. Postgres, RabbitMQ, and the ML processing engine run entirely in isolated local environments, ensuring absolute data privacy.</p>
           </div>
        </div>

      </div>
    </div>
  );
}
