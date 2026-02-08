import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Zap, Frown, AlertTriangle } from 'lucide-react';

export default function InsightsPage() {
  const navigate = useNavigate();

  return (
    <div className="px-6 py-4 pb-24 bg-bg-warm">
      {/* Nav */}
      <div className="flex items-center justify-between mb-6 animate-fade-in">
         <button onClick={() => navigate(-1)} className="bg-white p-3 rounded-full shadow-sm active:scale-95 transition-transform">
           <ArrowLeft size={20} />
         </button>
         <div className="flex gap-2">
            <button className="bg-transparent border border-gray-300 px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors">
               历史
            </button>
         </div>
      </div>

      {/* Header */}
      <div className="mb-8 animate-slide-up delay-100">
        <p className="text-sm text-gray-500 font-medium mb-1">健康影响</p>
        <h1 className="text-5xl font-serif text-primary leading-none">
          为何 <br />
          <span className="font-sans font-bold text-6xl tracking-tight">要睡觉？</span>
        </h1>
        <div className="flex justify-between items-end mt-6">
          <div>
            <p className="text-sm font-bold">阅读时间</p>
            <p className="text-xs text-gray-500">15 秒</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">23:00</p>
            <p className="text-xs text-gray-500">睡眠目标</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-4 animate-slide-up delay-200">
        <h2 className="text-lg font-bold">熬夜的代价</h2>
        <span className="bg-gray-200 text-xs px-3 py-1 rounded-full font-medium">科学</span>
      </div>

      {/* Grid */}
      <div className="space-y-4">
        {/* Skin Aging */}
        <div className="bg-theme-peach rounded-[2rem] p-6 relative overflow-hidden group hover:shadow-lg transition-all animate-slide-up delay-300 cursor-pointer active:scale-[0.99]">
            <div className="absolute top-4 right-4 bg-black/10 rounded-full p-2 transition-transform group-hover:rotate-12">
               <span className="text-xl">🧔</span>
            </div>
            <h3 className="text-3xl font-black text-primary mb-2 leading-tight w-3/4">皮肤早衰</h3>
            
            <div className="flex items-center gap-3 mt-4">
               <div className="flex items-center -space-x-2">
                  <img src="https://picsum.photos/100/100?random=50" className="w-10 h-10 rounded-full border-2 border-theme-peach" alt="User" />
                  <div className="w-10 h-10 rounded-full bg-black/80 flex items-center justify-center text-white text-xs border-2 border-theme-peach">+12%</div>
               </div>
               <p className="text-xs font-medium text-gray-800">皱纹显著增加</p>
            </div>

            <div className="mt-6 flex justify-between items-end">
               <div>
                  <p className="text-sm font-bold text-primary">皮质醇激增</p>
                  <p className="text-xs text-primary/80">分解胶原蛋白</p>
               </div>
               <span className="bg-black/20 text-primary px-3 py-1 rounded-full text-xs font-bold">高风险</span>
            </div>
        </div>

        {/* Brain Function */}
        <div className="bg-[#AAB5B6] rounded-[2rem] p-6 flex flex-col justify-between hover:shadow-lg transition-all animate-slide-up delay-400 cursor-pointer active:scale-[0.99]">
            <div className="flex justify-between items-start mb-2">
               <h3 className="text-3xl font-black text-primary leading-tight w-2/3">记忆与<br/>专注力衰退</h3>
               <Zap size={32} className="text-primary/80" />
            </div>
            
            <div className="flex gap-3 mt-4">
               <div className="flex-1 bg-white/30 p-3 rounded-2xl backdrop-blur-sm">
                  <p className="text-xs text-primary mb-1">专注力</p>
                  <p className="text-xl font-bold text-primary">-40%</p>
               </div>
               <div className="flex-1 bg-white/30 p-3 rounded-2xl backdrop-blur-sm">
                  <p className="text-xs text-primary mb-1">记忆留存</p>
                  <p className="text-xl font-bold text-primary">极低</p>
               </div>
            </div>
            <p className="text-xs text-primary mt-4 opacity-80">大脑无法有效清除毒素。</p>
        </div>

        {/* Small Grid */}
        <div className="flex gap-3">
           <div className="flex-1 bg-theme-purple rounded-[2rem] p-5 flex flex-col justify-between hover:shadow-lg transition-all animate-slide-up delay-500 cursor-pointer active:scale-[0.99]">
              <Frown size={24} className="text-indigo-900 mb-2" />
              <h3 className="text-xl font-black text-indigo-900 leading-tight mb-4">情绪波动</h3>
              <div className="border-t border-indigo-900/10 pt-2 flex justify-between items-center">
                 <span className="text-xs font-bold text-indigo-900">易怒</span>
                 <span className="bg-indigo-900 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px]">+</span>
              </div>
           </div>
           
           <div className="flex-1 bg-theme-rose rounded-[2rem] p-5 flex flex-col justify-between hover:shadow-lg transition-all animate-slide-up delay-500 cursor-pointer active:scale-[0.99]">
              <AlertTriangle size={24} className="text-rose-900 mb-2" />
              <h3 className="text-xl font-black text-rose-900 leading-tight mb-4">暴饮暴食</h3>
               <div className="border-t border-rose-900/10 pt-2 flex justify-between items-center">
                 <span className="text-xs font-bold text-rose-900">饥饿素</span>
                 <span className="text-rose-900 font-bold">↑</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}