import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from "recharts";
import { Database, PieChart, Zap, AlertTriangle, Hash, ShieldCheck, CheckCircle2, MoreHorizontal, Activity, FileText } from "lucide-react";
import { cn } from "../utils/cn";

export default function ResultDisplay({ taskStatus }) {
  const [activeTab, setActiveTab] = useState("Overview");

  if (!taskStatus) return null;

  if (["PENDING", "PROCESSING", "CONNECTING"].includes(taskStatus.status)) {
    return (
      <div className="flex flex-col w-full relative min-h-[700px] animate-in fade-in duration-700 slide-in-from-bottom-4">
        <div className="relative z-10 mb-10">
          <div className="flex flex-wrap gap-x-3 gap-y-2 items-baseline mb-8 pl-2">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tighter text-slate-900">CSV Analyzed Data</h1>
            <span className="text-sm font-medium text-slate-500 animate-pulse ml-1">Processing...</span>
          </div>

          <div className="flex gap-6 border-b border-slate-200/60 pb-[1px] pl-2 relative">
            <div className="text-sm font-bold pb-4 border-b-2 transition-all relative z-10 border-slate-900 text-slate-900">Overview</div>
            <div className="text-sm font-bold pb-4 border-b-2 transition-all relative z-10 border-transparent text-slate-400">Distributions</div>
            <div className="text-sm font-bold pb-4 border-b-2 transition-all relative z-10 border-transparent text-slate-400">Data Canvas</div>
          </div>
        </div>

        <div className="relative z-10 w-full flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-[32px] p-8 shadow-sm flex flex-col min-h-[220px] relative group border border-slate-100/50 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-50 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
                <div className="flex justify-between items-start w-full relative z-10">
                  <div className="w-full">
                    <div className="h-6 bg-slate-100 rounded-md w-1/2 mb-3"></div>
                    <div className="h-3 bg-slate-50 rounded-md w-1/3"></div>
                  </div>
                </div>

                <div className="mt-auto pt-6 flex justify-between items-end w-full gap-4 relative z-10">
                  <div className="w-full">
                    <div className="h-4 bg-slate-100 rounded-md w-3/4 mb-2"></div>
                    <div className="h-4 bg-slate-50 rounded-md w-1/2"></div>
                  </div>
                  <div className="flex items-center justify-center shrink-0">
                    <div className="w-6 h-6 bg-slate-100 rounded-md"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <style>{`
            @keyframes shimmer {
              100% { transform: translateX(100%); }
            }
         `}</style>
      </div>
    );
  }

  if (taskStatus.status !== "SUCCESS") return null;

  const result = taskStatus.result;

  if (result?.error) {
    return (
      <div className="bg-white border border-slate-200 rounded-[32px] p-8 shadow-sm h-full flex flex-col items-center justify-center text-center">
        <div className="bg-rose-50 p-4 rounded-full mb-4">
          <Zap className="w-8 h-8 text-rose-500" />
        </div>
        <h3 className="text-slate-900 font-bold text-xl mb-2">Error Processing File</h3>
        <p className="text-slate-500 max-w-md mx-auto mb-6">The engine encountered an error while parsing the dataset.</p>
        <div className="bg-slate-50 text-slate-700 font-mono text-xs p-4 rounded-xl max-w-2xl w-full border border-slate-200 text-left overflow-auto">
          {result.error}
        </div>
      </div>
    );
  }

  const { row_count, column_count, columns, numeric_columns, text_columns, categorical_summary, missing_values, sample_rows } = result;
  const totalCells = (row_count || 0) * (column_count || 0);
  const missingCells = Object.values(missing_values || {}).reduce((a, b) => a + b, 0);
  const healthScore = totalCells > 0 ? Math.round(((totalCells - missingCells) / totalCells) * 100) : 100;
  const missingColsCount = Object.values(missing_values || {}).filter(v => v > 0).length;

  const charts = Object.entries(categorical_summary || {}).map(([colName, counts]) => {
    const data = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name: String(name), value }))
      .slice(0, 5);
    return { colName, data };
  });

  const missingData = Object.entries(missing_values || {})
    .map(([col, count]) => ({ col, count, percent: row_count > 0 ? Math.round((count / row_count) * 100) : 0 }))
    .sort((a, b) => b.percent - a.percent);
  const MinimalCard = ({ title, subtitle, mainText, icon: Icon }) => (
    <div className="bg-white rounded-[32px] p-8 shadow-sm flex flex-col min-h-[220px] relative group border border-slate-100/50">
      <div className="flex justify-between items-start w-full">
        <div>
          <h3 className="font-bold text-slate-900 text-lg tracking-tight">{title}</h3>
          <p className="text-slate-400 text-xs mt-1.5 font-medium">{subtitle}</p>
        </div>
      </div>

      <div className="mt-auto pt-6 flex justify-between items-end w-full gap-4">
        <p className="text-[13px] font-semibold text-slate-700 leading-relaxed max-w-[75%]">{mainText}</p>
        <div className="flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6 text-slate-900" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col w-full relative min-h-[700px] animate-in fade-in duration-700 slide-in-from-bottom-4">
      <div className="relative z-10 mb-10">
        <div className="flex flex-wrap gap-x-3 gap-y-2 items-center mb-8 pl-2">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tighter text-slate-900">CSV Analyzed Data</h1>
        </div>

        <div className="flex gap-6 border-b border-slate-200/60 pb-[1px] pl-2 relative">
          {["Overview", "Distributions", "Data Canvas"].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "text-sm font-bold pb-4 border-b-2 transition-all relative z-10",
                activeTab === tab ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      <div className="relative z-10 w-full flex-1">
        {activeTab === "Overview" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <MinimalCard
              title="Data Volume"
              subtitle="Total dimensions found."
              mainText={`Parsed ${row_count?.toLocaleString()} rows across ${column_count} columns.`}
              icon={Database}
            />
            <MinimalCard
              title="Data Health"
              subtitle="Missing values analysis."
              mainText={`Dataset is ${healthScore}% complete. Found nulls in ${missingColsCount} columns.`}
              icon={ShieldCheck}
            />
            <MinimalCard
              title="Numeric Features"
              subtitle="Quantitative schema."
              mainText={`Identified ${numeric_columns?.length || 0} numeric columns with continuous or discrete values.`}
              icon={Hash}
            />
            <MinimalCard
              title="Categorical Features"
              subtitle="Qualitative schema."
              mainText={`Identified ${text_columns?.length || 0} text columns containing categorical distributions.`}
              icon={PieChart}
            />
            <MinimalCard
              title="Processing Status"
              subtitle="NexFlow Engine."
              mainText="Analysis successfully completed asynchronously via Celery worker."
              icon={CheckCircle2}
            />
            <MinimalCard
              title="Summary"
              subtitle="Engine inference."
              mainText="The dataset has been cleaned, validated, and structured for downstream ML tasks."
              icon={Activity}
            />
          </div>
        )}

        {activeTab === "Distributions" && (
          <div className="bg-white rounded-[32px] p-8 md:p-12 shadow-sm grid lg:grid-cols-2 gap-12 border border-slate-100/50">
            <div>
              <div className="flex items-center gap-2.5 mb-8">
                <PieChart className="text-slate-900 w-6 h-6" />
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Top Categories</h3>
                  <p className="text-sm text-slate-500 mt-0.5 font-medium">Most frequent categorical values</p>
                </div>
              </div>

              <div className="h-[400px] overflow-y-auto pr-4 space-y-8 custom-scrollbar">
                {charts.length > 0 ? charts.map((chart, idx) => (
                  <div key={idx}>
                    <p className="text-sm font-bold text-slate-800 mb-3">{chart.colName}</p>
                    <div className="h-32 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chart.data} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                          <XAxis type="number" hide />
                          <YAxis dataKey="name" type="category" width={110} tickFormatter={(val) => val.length > 15 ? val.substring(0, 15) + "..." : val} tick={{ fontSize: 11, fill: '#64748b', fontWeight: 500 }} axisLine={false} tickLine={false} />
                          <Tooltip
                            contentStyle={{ fontSize: '12px', padding: '8px 12px', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 600 }}
                            cursor={{ fill: '#f8fafc' }}
                          />
                          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={12}>
                            {chart.data.map((entry, i) => (
                              <Cell key={`cell-${i}`} fill={i === 0 ? '#0f172a' : '#cbd5e1'} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )) : (
                  <div className="h-full flex flex-col items-center justify-center py-10 opacity-60">
                    <p className="text-sm text-slate-500 font-medium">No categorical columns found.</p>
                  </div>
                )}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2.5 mb-8">
                <AlertTriangle className="text-slate-900 w-6 h-6" />
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Missing Values</h3>
                  <p className="text-sm text-slate-500 mt-0.5 font-medium">Columns with null entries</p>
                </div>
              </div>

              <div className="space-y-5 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                {missingData.filter(d => d.count > 0).length > 0 ? (
                  missingData.filter(d => d.count > 0).map((data, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-bold text-slate-700">{data.col}</span>
                        <span className="text-slate-500 font-medium">{data.count} nulls ({data.percent}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={cn("h-2.5 rounded-full transition-all", data.percent > 20 ? "bg-slate-900" : "bg-slate-400")}
                          style={{ width: `${Math.max(data.percent, 1)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-10 opacity-60">
                    <CheckCircle2 className="w-12 h-12 text-slate-300 mb-4" />
                    <p className="text-sm text-slate-500 font-bold">No missing data found! 100% complete.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {activeTab === "Data Canvas" && (
          <div className="bg-white rounded-[32px] overflow-hidden shadow-sm flex flex-col border border-slate-100/50">
            <div className="p-8 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <Database className="text-slate-900 w-6 h-6" />
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Data Preview</h3>
                  <p className="text-sm text-slate-500 mt-0.5 font-medium">First 5 rows of the parsed dataset</p>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="text-xs text-slate-400 uppercase tracking-wider font-bold bg-slate-50/50 border-b border-slate-100">
                  <tr>
                    {columns?.map((col, idx) => (
                      <th key={idx} className="px-8 py-5 whitespace-nowrap">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sample_rows?.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/50 transition-colors">
                      {columns?.map((col, cIdx) => (
                        <td key={cIdx} className="px-8 py-5 whitespace-nowrap max-w-[250px] truncate font-medium text-slate-700" title={String(row[col])}>
                          {row[col] === null ? <span className="text-slate-400 italic font-normal">null</span> : String(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
