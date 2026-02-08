import React from 'react';
import { Plus, BarChart2, Home, Users, Settings } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis } from 'recharts';
import { useNavigate } from 'react-router-dom';

const data = [
  { name: '一', value: 30 },
  { name: '二', value: 45 },
  { name: '三', value: 25 },
  { name: '四', value: 60 },
  { name: '五', value: 35 },
  { name: '六', value: 15 },
  { name: '日', value: 40 },
];

export default function ReportPage() {
    const navigate = useNavigate();

  return (
    <div className="px-6 pt-4 pb-24 bg-bg-warm min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 animate-slide-down">
         <div className="flex gap-3">
           <button className="bg-primary text-white px-6 py-3 rounded-full text-sm font-semibold shadow-lg transition-transform active:scale-95">报告</button>
           <button className="bg-transparent border border-gray-300 text-gray-600 px-6 py-3 rounded-full text-sm font-medium hover:bg-gray-100 transition-colors">日志</button>
         </div>
         <button className="bg-gray-200 w-11 h-11 flex items-center justify-center rounded-full text-gray-700 hover:bg-gray-300 transition-colors">
           <Plus size={24} />
         </button>
      </div>

      <div className="mt-2 mb-6 animate-slide-up delay-100">
        <p className="text-gray-500 font-medium mb-1">每周概览</p>
        <div className="flex items-baseline gap-3">
          <h1 className="text-6xl font-bold tracking-tighter text-primary leading-none">13-19</h1>
          <div className="flex flex-col">
            <span className="text-4xl font-light text-primary leading-none">12月</span>
            <span className="text-xs font-semibold text-gray-400 mt-1 uppercase tracking-wider">2023年 分析</span>
          </div>
        </div>
      </div>

      {/* Duration Card */}
      <div className="bg-theme-peach rounded-[2rem] p-6 relative overflow-hidden mb-5 animate-slide-up delay-200 hover:shadow-md transition-all">
         <div className="flex justify-between items-start mb-6">
            <div>
               <h3 className="text-2xl font-bold text-gray-900 leading-tight">睡眠<br/>时长</h3>
               <p className="text-yellow-900/70 text-sm mt-1 font-medium">平均: 7小时 42分</p>
            </div>
            <div className="flex -space-x-3">
               <img src="https://picsum.photos/100/100?random=10" className="w-10 h-10 rounded-full border-2 border-theme-peach" alt="User" />
               <img src="https://picsum.photos/100/100?random=11" className="w-10 h-10 rounded-full border-2 border-theme-peach" alt="User" />
            </div>
         </div>
         
         <div className="h-32 flex items-end justify-between gap-2 px-1">
            {[40, 60, 85, 50, 75, 90, 65].map((h, i) => (
                <div key={i} className="flex flex-col items-center gap-1 w-full group">
                   <div className={`w-full rounded-t-md relative transition-all duration-700 ease-out ${i === 2 ? 'bg-primary' : 'bg-yellow-900/10'}`} 
                        style={{ height: '0%', animation: `growHeight 1s ease-out ${0.5 + i * 0.1}s forwards`, '--target-height': `${h}%` } as React.CSSProperties}>
                      {i === 2 && (
                         <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded text-[10px] font-bold shadow whitespace-nowrap z-10 text-primary animate-fade-in delay-700">8小时 12分</div>
                      )}
                      <style>{`
                         @keyframes growHeight { to { height: var(--target-height); } }
                      `}</style>
                   </div>
                   <span className={`text-[10px] font-bold ${i === 2 ? 'text-primary' : 'text-yellow-900/60'}`}>{['一','二','三','四','五','六','日'][i]}</span>
                </div>
            ))}
         </div>
         <div className="flex justify-between items-end mt-4">
             <div className="flex flex-col">
                <span className="text-xs font-semibold text-yellow-900/60 uppercase">目标</span>
                <span className="text-lg font-bold text-primary">8小时 00分</span>
             </div>
             <div className="bg-primary/10 px-4 py-2 rounded-full backdrop-blur-sm">
                <span className="text-xs font-bold text-primary">比上周 +30分</span>
             </div>
         </div>
      </div>

      {/* Quality Card */}
      <div 
        onClick={() => navigate('/insights')}
        className="bg-theme-purple rounded-[2rem] p-6 relative overflow-hidden mb-5 cursor-pointer animate-slide-up delay-300 hover:shadow-md transition-all active:scale-[0.99]"
      >
         <div className="flex justify-between items-start mb-2">
            <div>
               <h3 className="text-2xl font-bold text-gray-900">质量评分</h3>
               <p className="text-purple-900/70 text-sm font-medium">深度睡眠分析</p>
            </div>
            <div className="bg-white/30 p-2 rounded-full">
               <BarChart2 size={20} className="text-primary" />
            </div>
         </div>
         
         <div className="h-24 min-h-[96px] w-full mt-4">
            <ResponsiveContainer width="100%" height={96} minHeight={96}>
               <AreaChart data={data}>
                  <defs>
                     <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1C1C1E" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#1C1C1E" stopOpacity={0}/>
                     </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="value" stroke="#1C1C1E" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" isAnimationActive={true} animationDuration={2000} />
               </AreaChart>
            </ResponsiveContainer>
         </div>
         <div className="absolute right-6 bottom-16 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded-md">92%</div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 gap-5">
         <div className="bg-theme-sage rounded-[2rem] p-5 flex flex-col justify-between h-40 animate-slide-up delay-400 hover:shadow-md transition-all">
             <div className="flex justify-between">
                <div></div>
                <span className="text-2xl opacity-40">⏰</span>
             </div>
             <div>
                <h4 className="text-lg font-bold text-gray-900 leading-tight">就寝<br/>习惯</h4>
                <div className="mt-2">
                   <div className="text-3xl font-bold text-gray-900">94%</div>
                   <div className="text-xs text-teal-900/70 font-medium mt-1">一致性</div>
                </div>
                <div className="w-full bg-teal-900/10 h-1.5 rounded-full mt-2 overflow-hidden">
                   <div className="bg-primary h-full rounded-full w-[0%] animate-[width_1s_ease-out_1s_forwards]" style={{ '--target-width': '94%' } as React.CSSProperties}></div>
                </div>
             </div>
         </div>

         <div className="bg-theme-rose rounded-[2rem] p-5 flex flex-col justify-between h-40 animate-slide-up delay-400 hover:shadow-md transition-all">
             <div className="flex justify-between">
                <div></div>
                <span className="text-2xl opacity-40">📵</span>
             </div>
             <div>
                <h4 className="text-lg font-bold text-gray-900 leading-tight">深夜<br/>屏幕</h4>
                <div className="mt-2">
                   <div className="text-3xl font-bold text-gray-900">22分</div>
                   <div className="text-xs text-red-900/70 font-medium mt-1">每晚平均</div>
                </div>
                <div className="flex gap-1 mt-2">
                   {[1,1,0,1].map((a,i) => (
                      <div key={i} className={`h-1.5 w-1.5 rounded-full ${a ? 'bg-primary' : 'bg-red-900/20'} animate-scale-in`} style={{animationDelay: `${1.2 + i * 0.1}s`}}></div>
                   ))}
                </div>
             </div>
         </div>
      </div>
    </div>
  );
}