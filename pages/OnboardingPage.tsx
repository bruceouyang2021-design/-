import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Info, Moon } from 'lucide-react';

export default function OnboardingPage() {
  const navigate = useNavigate();

  return (
    <div className="px-6 py-4 flex flex-col h-full bg-bg-warm relative">
      <div className="flex items-center justify-between mb-8 pt-2 animate-fade-in">
        <button onClick={() => navigate(-1)} className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm active:scale-95 transition-transform">
          <ArrowLeft size={24} />
        </button>
        <div className="flex gap-2">
          <div className="w-2 h-2 rounded-full bg-gray-300" />
          <div className="w-8 h-2 rounded-full bg-primary" />
          <div className="w-2 h-2 rounded-full bg-gray-300" />
        </div>
      </div>

      <div className="mb-8 animate-slide-up">
        <h1 className="text-4xl font-serif font-bold text-primary mb-4 leading-tight">
          准备开始<br />你的旅程
        </h1>
        <p className="text-gray-500 leading-relaxed">
          你的个人资料已设置为通用模式。你可以随时在设置中自定义头像和详细信息。
        </p>
      </div>

      <div className="flex-1 flex flex-col gap-6 justify-center">
        <div className="w-full h-96 rounded-[2rem] bg-theme-gold relative overflow-hidden shadow-xl flex flex-col items-center justify-center text-center p-8 animate-scale-in delay-100">
          <div className="absolute top-[-20%] right-[-10%] w-48 h-48 bg-white/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-[-10%] left-[-10%] w-56 h-56 bg-black/10 rounded-full blur-3xl" />
          
          <div className="absolute top-8 right-8">
            <div className="bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-white text-xs font-semibold tracking-wide">
              通用 / Universal
            </div>
          </div>

          <div className="animate-float">
             <Moon size={140} className="text-white mb-6 opacity-90 drop-shadow-lg" fill="currentColor" />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-3xl font-serif text-white mb-2">欢迎加入</h2>
            <p className="text-white/90 text-sm leading-relaxed max-w-[200px] mx-auto">
              我们专注于建立健康的睡眠习惯。稍后您可以根据需要添加更多细节。
            </p>
          </div>
        </div>

        <div className="bg-white/60 p-4 rounded-2xl flex items-start gap-3 backdrop-blur-sm border border-white/40 animate-slide-up delay-200">
          <Info size={20} className="text-primary mt-0.5 shrink-0" />
          <p className="text-xs text-gray-600 leading-relaxed">
            为了提供更包容的体验，我们跳过了性别选择。所有核心功能对所有用户均可用。
          </p>
        </div>
      </div>

      <div className="py-6 animate-slide-up delay-300">
        <button 
          onClick={() => navigate('/home')}
          className="w-full h-16 bg-primary text-white rounded-2xl font-bold text-lg shadow-xl flex items-center justify-center gap-2 group active:scale-[0.98] transition-all hover:bg-gray-900"
        >
          开始体验
          <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}