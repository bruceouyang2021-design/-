import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, Bell, Zap, Frown, AlertTriangle, Share2, X, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTodayHabitCompletions } from '../lib/hooks';
import { supabase } from '../lib/supabase';
import { generateSharePoster } from '../lib/poster';

const formatTime = (t: string | null | undefined) => {
  if (!t) return '22:30';
  const part = t.toString().slice(0, 5);
  return part.length >= 5 ? part : '22:30';
};

const WEEKDAY = ['日', '一', '二', '三', '四', '五', '六'];
const MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

export default function HomePage() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [habitRefresh, setHabitRefresh] = useState(0);
  const [habitError, setHabitError] = useState<string | null>(null);
  const [habitSubmitting, setHabitSubmitting] = useState<string | null>(null);
  const { completions, loading: habitsLoading } = useTodayHabitCompletions(user?.id, habitRefresh);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [posterDataUrl, setPosterDataUrl] = useState<string>('');

  const handleOneClickShare = () => {
    const userName = profile?.display_name || (user?.email ? user.email.split('@')[0] : '');
    const dataUrl = generateSharePoster({
      userName: userName || undefined,
      title: profile?.title || '新手',
      todayCompleted: completedCount,
      totalHabits,
    });
    setPosterDataUrl(dataUrl);
    setPosterOpen(true);
  };

  const handleSavePoster = () => {
    if (!posterDataUrl) return;
    const a = document.createElement('a');
    a.href = posterDataUrl;
    a.download = `SleepZen-分享海报-${Date.now()}.png`;
    a.click();
  };

  const bedtime = formatTime(profile?.bedtime_target);
  const wakeTime = formatTime(profile?.wake_time);
  const now = new Date();
  const dateLabel = `${now.getMonth() + 1}.${String(now.getDate()).padStart(2, '0')}`;
  const monthLabel = MONTHS[now.getMonth()];
  const weekDay = WEEKDAY[now.getDay()];
  const habitTypes = ['screen_free', 'meditation', 'prep'] as const;
  const completedTypesToday = new Set(completions.map((c) => c.habit_type));
  const completedCount = completedTypesToday.size;
  const totalHabits = habitTypes.length;

  const completeHabit = async (e: React.MouseEvent, habitType: 'screen_free' | 'meditation' | 'prep') => {
    e.preventDefault();
    e.stopPropagation();
    if (!user?.id) {
      setHabitError('请先登录');
      return;
    }
    if (habitSubmitting) return;
    setHabitError(null);
    setHabitSubmitting(habitType);
    try {
      const { error } = await supabase.from('habit_completions').insert({
        user_id: user.id,
        habit_type: habitType,
      });
      if (error) {
        setHabitError(error.message || '打卡失败，请重试');
        console.error('habit_completions insert error', error);
        return;
      }
      setHabitRefresh((r) => r + 1);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '打卡失败，请重试';
      setHabitError(msg);
      console.error('completeHabit error', err);
    } finally {
      setHabitSubmitting(null);
    }
  };

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "granted") {
      setNotificationsEnabled(true);
    }
  }, []);

  const toggleNotifications = async () => {
    if (!("Notification" in window)) {
      alert("您的浏览器不支持桌面通知");
      return;
    }

    if (Notification.permission === "granted") {
      // Simulate scheduling a notification
      new Notification("SleepZen", {
        body: "晚安提醒已处于开启状态。我们将会在 22:30 准时提醒您。",
        icon: "https://cdn-icons-png.flaticon.com/512/95/95451.png"
      });
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setNotificationsEnabled(true);
      new Notification("SleepZen", {
        body: "通知已开启！为了您的健康睡眠，我们会在每晚 22:30 提醒您。",
        icon: "https://cdn-icons-png.flaticon.com/512/95/95451.png"
      });
    }
  };

  return (
    <div className="px-6 pt-4 pb-24 bg-bg-cream">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div className="flex p-1 bg-white rounded-full shadow-sm">
          <button className="px-6 py-2 bg-primary text-white rounded-full text-sm font-semibold shadow-md transition-transform active:scale-95">
            今日
          </button>
        </div>
        <button
          type="button"
          onClick={handleOneClickShare}
          className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:bg-gray-800 transition-colors active:scale-95"
          title="一键分享"
        >
          <Share2 size={20} />
        </button>
      </div>
      {/* 分享海报弹窗 */}
      {posterOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/60" onClick={() => setPosterOpen(false)}>
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-[min(100%,360px)]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-end p-2">
              <button type="button" onClick={() => setPosterOpen(false)} className="p-2 rounded-full hover:bg-gray-100">
                <X size={22} className="text-gray-600" />
              </button>
            </div>
            <div className="px-4 pb-2 overflow-auto max-h-[70vh] flex justify-center">
              <img src={posterDataUrl} alt="分享海报" className="w-full rounded-xl shadow-lg" style={{ maxWidth: 360 }} />
            </div>
            <p className="text-center text-gray-500 text-sm px-4 pb-2">长按图片可保存到相册，再分享到朋友圈</p>
            <div className="p-4 pt-0 flex gap-3">
              <button type="button" onClick={() => setPosterOpen(false)} className="flex-1 py-3 rounded-full border border-gray-300 text-gray-600 font-medium">
                关闭
              </button>
              <button type="button" onClick={handleSavePoster} className="flex-1 py-3 rounded-full bg-primary text-white font-medium flex items-center justify-center gap-2">
                <Download size={18} /> 保存图片
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Date Header */}
      <div className="flex justify-between items-end mb-10 animate-slide-up delay-100">
        <div>
          <p className="text-gray-500 font-medium text-sm mb-1">星期{weekDay}</p>
          <div className="leading-none">
            <h1 className="text-6xl font-extrabold text-primary tracking-tight">{dateLabel}</h1>
            <h1 className="text-6xl font-extrabold text-primary/80 tracking-tight">{monthLabel}</h1>
          </div>
        </div>
        <div className="flex flex-col gap-3 text-right">
          <div 
            onClick={toggleNotifications}
            className="cursor-pointer group relative transition-all hover:scale-105 active:scale-95"
            title={notificationsEnabled ? "提醒已开启" : "点击开启就寝提醒"}
          >
            <div className="flex items-center justify-end gap-1.5">
               {notificationsEnabled && <div className="w-1.5 h-1.5 rounded-full bg-theme-gold animate-pulse" />}
               <p className={`text-xl font-bold transition-colors ${notificationsEnabled ? 'text-theme-gold' : 'text-primary'}`}>
                 {bedtime}
               </p>
            </div>
            <div className="flex items-center justify-end gap-1">
               <p className="text-xs text-gray-500 font-medium group-hover:text-primary transition-colors">目标就寝</p>
               <Bell size={12} className={`${notificationsEnabled ? 'text-theme-gold fill-theme-gold' : 'text-gray-300'} transition-colors`} />
            </div>
          </div>
          <div>
            <p className="text-xl font-bold text-primary">{wakeTime}</p>
            <p className="text-xs text-gray-500 font-medium">起床时间</p>
          </div>
        </div>
      </div>

      {/* Habits Section */}
      <div className="flex justify-between items-center mb-2 animate-slide-up delay-200">
        <h2 className="text-lg font-bold text-primary">晚间习惯</h2>
        <span className="bg-gray-200 px-3 py-1 rounded-full text-xs font-semibold text-gray-600">
          {completedCount}/{totalHabits} 已完成
        </span>
      </div>
      {habitError && (
        <div className="mb-3 px-4 py-2 rounded-xl bg-red-100 text-red-700 text-sm">
          {habitError}
          <p className="mt-1 text-red-600/80 text-xs">若持续失败，请用系统浏览器打开本页再试。</p>
        </div>
      )}

      <div className="space-y-4">
        {/* Card 1: Screen-free */}
        <div className="bg-theme-peach p-6 rounded-[2rem] relative overflow-hidden active:scale-[0.98] transition-all hover:shadow-lg animate-slide-up delay-300">
          <div className="flex justify-between items-start mb-6">
            <h3 className="text-2xl font-bold text-primary leading-tight">无屏幕<br />约定</h3>
            <div className="flex -space-x-3">
              {[1, 2].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-theme-peach bg-gray-300 overflow-hidden">
                   <img src={`https://picsum.photos/100/100?random=${i+10}`} alt="Friend" className="w-full h-full object-cover" />
                </div>
              ))}
              <div className="w-10 h-10 rounded-full border-2 border-theme-peach bg-white/40 backdrop-blur-sm flex items-center justify-center text-xs font-bold text-primary">
                +2
              </div>
            </div>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-primary text-sm font-semibold">21:00</p>
              <p className="text-primary/70 text-xs">开始时间</p>
            </div>
            <button
              type="button"
              onClick={(e) => completeHabit(e, 'screen_free')}
              onPointerDown={(e) => e.stopPropagation()}
              disabled={habitSubmitting === 'screen_free' || completedTypesToday.has('screen_free')}
              className="relative z-10 min-h-[44px] bg-primary text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-lg hover:bg-gray-800 active:bg-gray-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {completedTypesToday.has('screen_free') ? '已打卡' : habitSubmitting === 'screen_free' ? '提交中...' : '打卡'}
            </button>
            <div className="text-right">
              <p className="text-primary text-sm font-semibold">{completedTypesToday.has('screen_free') ? '已完成' : '进行中'}</p>
              <p className="text-primary/70 text-xs">状态</p>
            </div>
          </div>
        </div>

        {/* Card 2: Meditation */}
        <div className="bg-theme-sage p-6 rounded-[2rem] relative overflow-hidden active:scale-[0.98] transition-all hover:shadow-lg animate-slide-up delay-400">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold text-primary">冥想与呼吸</h3>
          </div>
          <div className="flex justify-between items-center mt-4">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-primary">15</span>
              <span className="text-sm font-medium text-primary/70">分钟</span>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); completeHabit(e, 'meditation'); }}
              onPointerDown={(e) => e.stopPropagation()}
              disabled={habitSubmitting === 'meditation' || completedTypesToday.has('meditation')}
              className="relative z-10 w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-primary flex items-center justify-center text-white shadow-md hover:bg-gray-800 active:bg-gray-800 transition-colors disabled:opacity-70 cursor-pointer"
            >
              <Play size={20} fill="currentColor" />
            </button>
          </div>
          <p className="text-xs text-primary/70 mt-2">
            完成冥想后可点击右侧打卡 · <button type="button" onClick={() => navigate('/sounds')} className="underline font-medium">去听冥想</button>
          </p>
        </div>

        {/* Card 3: Prep */}
        <div className="bg-theme-rose p-6 rounded-[2rem] relative overflow-hidden active:scale-[0.98] transition-all hover:shadow-lg animate-slide-up delay-500">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xl font-bold text-primary">明日准备</h3>
            <div className="bg-white/30 p-2 rounded-full backdrop-blur-md">
              <CheckCircle2 size={20} className="text-primary" />
            </div>
          </div>
          <p className="text-primary/80 text-sm mb-4">准备衣物 & 收拾背包</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              <div className="h-1 flex-1 bg-black/10 rounded-full overflow-hidden max-w-[120px]">
                <div className="h-full w-0 bg-primary rounded-full"></div>
              </div>
              <span className="text-xs font-bold text-primary">待办</span>
            </div>
            <button
              type="button"
              onClick={(e) => completeHabit(e, 'prep')}
              onPointerDown={(e) => e.stopPropagation()}
              disabled={habitSubmitting === 'prep' || completedTypesToday.has('prep')}
              className="relative z-10 min-h-[44px] bg-primary text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-lg hover:bg-gray-800 active:bg-gray-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {completedTypesToday.has('prep') ? '已打卡' : habitSubmitting === 'prep' ? '提交中...' : '打卡'}
            </button>
          </div>
        </div>
      </div>

      {/* 熬夜健康影响 */}
      <div className="flex justify-between items-center mb-4 mt-10 animate-slide-up delay-200">
        <h2 className="text-lg font-bold text-primary">熬夜健康影响</h2>
        <span className="bg-gray-200 text-xs px-3 py-1 rounded-full font-medium">科学</span>
      </div>
      <div className="space-y-4 pb-8">
        {/* 皮肤早衰 */}
        <div className="bg-theme-peach rounded-[2rem] p-5 relative overflow-hidden hover:shadow-lg transition-all animate-slide-up">
          <h3 className="text-2xl font-black text-primary mb-2 leading-tight">皮肤早衰</h3>
          <div className="flex items-center gap-3 mt-2">
            <div className="w-9 h-9 rounded-full bg-black/80 flex items-center justify-center text-white text-xs border-2 border-theme-peach">+12%</div>
            <p className="text-sm font-medium text-gray-800">皱纹显著增加</p>
          </div>
          <p className="text-sm text-gray-800 leading-relaxed mt-3">
            熬夜会使体内皮质醇升高，抑制胶原蛋白合成，皮肤更容易松弛、长斑、出现细纹。研究显示，长期睡眠不足的人皮肤屏障受损风险明显增加，修复能力也会下降。
          </p>
          <div className="mt-3 flex justify-between items-center">
            <span className="text-xs text-primary/80 font-medium">皮质醇激增 · 分解胶原蛋白</span>
            <span className="bg-black/20 text-primary px-2.5 py-1 rounded-full text-xs font-bold">高风险</span>
          </div>
        </div>

        {/* 记忆与专注力衰退 */}
        <div className="bg-[#AAB5B6] rounded-[2rem] p-5 hover:shadow-lg transition-all animate-slide-up">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-2xl font-black text-primary leading-tight">记忆与专注力衰退</h3>
            <Zap size={28} className="text-primary/80" />
          </div>
          <div className="flex gap-3 mt-2">
            <div className="flex-1 bg-white/30 p-3 rounded-2xl backdrop-blur-sm">
              <p className="text-xs text-primary mb-0.5">专注力</p>
              <p className="text-lg font-bold text-primary">-40%</p>
            </div>
            <div className="flex-1 bg-white/30 p-3 rounded-2xl backdrop-blur-sm">
              <p className="text-xs text-primary mb-0.5">记忆留存</p>
              <p className="text-lg font-bold text-primary">极低</p>
            </div>
          </div>
          <p className="text-sm text-primary leading-relaxed mt-3">
            睡眠时大脑会通过「类淋巴系统」清理代谢废物。熬夜会打断这一过程，导致注意力下降、学习与记忆巩固变差，长期睡眠不足还会增加远期认知衰退的风险。
          </p>
        </div>

        {/* 情绪波动 + 暴饮暴食 */}
        <div className="flex gap-3">
          <div className="flex-1 bg-theme-purple rounded-[2rem] p-5 hover:shadow-lg transition-all animate-slide-up">
            <Frown size={22} className="text-indigo-900 mb-2" />
            <h3 className="text-lg font-black text-indigo-900 leading-tight mb-2">情绪波动</h3>
            <p className="text-xs text-indigo-900/90 leading-relaxed mb-3">
              睡眠不足会削弱前额叶对情绪的控制，人更容易烦躁、焦虑、情绪化。长期熬夜与抑郁、焦虑症状的加重有关。
            </p>
            <div className="border-t border-indigo-900/10 pt-2 flex justify-between items-center">
              <span className="text-xs font-bold text-indigo-900">易怒 · 焦虑</span>
              <span className="bg-indigo-900 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px]">+</span>
            </div>
          </div>
          <div className="flex-1 bg-theme-rose rounded-[2rem] p-5 hover:shadow-lg transition-all animate-slide-up">
            <AlertTriangle size={22} className="text-rose-900 mb-2" />
            <h3 className="text-lg font-black text-rose-900 leading-tight mb-2">暴饮暴食</h3>
            <p className="text-xs text-rose-900/90 leading-relaxed mb-3">
              缺觉会促使饥饿素升高、瘦素降低，让人更想吃高热量食物，且自制力下降，容易在夜间或第二天暴饮暴食，影响体重与代谢。
            </p>
            <div className="border-t border-rose-900/10 pt-2 flex justify-between items-center">
              <span className="text-xs font-bold text-rose-900">饥饿素 ↑</span>
              <span className="text-rose-900 font-bold">↑</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}