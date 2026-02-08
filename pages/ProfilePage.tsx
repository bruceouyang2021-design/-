import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Lock, Trophy, Zap, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBadges, useUserBadges } from '../lib/hooks';
import { supabase } from '../lib/supabase';

const XP_PER_LEVEL = 500;
const levelFromXp = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
const xpForNextLevel = (level: number) => level * XP_PER_LEVEL;
const progressPct = (xp: number) => {
  const level = levelFromXp(xp);
  const currentLevelStart = (level - 1) * XP_PER_LEVEL;
  const nextLevelTotal = xpForNextLevel(level);
  const need = nextLevelTotal - currentLevelStart;
  const have = xp - currentLevelStart;
  return Math.min(100, Math.round((have / need) * 100));
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, signOut, refreshProfile } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const { badges } = useBadges();
  const { userBadges } = useUserBadges(user?.id);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const level = profile ? levelFromXp(profile.xp) : 1;
  const xp = profile?.xp ?? 0;
  const nextTotal = xpForNextLevel(level);
  const title = profile?.title || '新手';
  const unlockedIds = new Set(userBadges.map((ub) => ub.badge_id));

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('请选择图片文件（JPG、PNG、GIF、WebP）');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('图片大小不能超过 2MB');
      return;
    }
    setUploadError(null);
    setUploading(true);
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${user.id}/avatar.${ext}`;
    const { error: uploadErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
    if (uploadErr) {
      setUploadError(uploadErr.message || '上传失败，请检查是否已创建 avatars 存储桶');
      setUploading(false);
      e.target.value = '';
      return;
    }
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path);
    const { error: updateErr } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id);
    if (updateErr) {
      setUploadError(updateErr.message || '更新头像失败');
    } else {
      await refreshProfile();
    }
    setUploading(false);
    e.target.value = '';
  };

  return (
    <div className="px-6 pt-4 pb-24 bg-bg-warm min-h-full">
      <div className="flex items-center justify-between mb-8 animate-slide-down">
        <div className="flex bg-white rounded-full p-1 shadow-sm">
          <button className="px-5 py-2 rounded-full text-sm font-medium bg-primary text-white shadow-md transition-transform active:scale-95">个人主页</button>
        </div>
      </div>

      {/* 头像 + 更换 */}
      <div className="flex items-center gap-6 mb-8 animate-slide-up delay-100">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          className="hidden"
          onChange={handleAvatarChange}
          disabled={uploading}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="relative rounded-full overflow-hidden w-24 h-24 flex-shrink-0 ring-4 ring-white shadow-lg hover:opacity-90 transition-opacity disabled:opacity-70"
        >
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="头像" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-theme-sage flex items-center justify-center text-3xl text-primary font-bold">
              {profile?.display_name?.slice(0, 1) || user?.email?.slice(0, 1) || '?'}
            </div>
          )}
          <span className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <Camera size={28} className="text-white" />
          </span>
          {uploading && (
            <span className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-medium">
              上传中
            </span>
          )}
        </button>
        <div className="flex-1 min-w-0">
          <span className="block text-gray-500 text-sm font-medium mb-1">当前称号</span>
          <h1 className="text-3xl font-extrabold tracking-tight leading-none mb-1 text-primary">
            {title.split('').slice(0, 2).join('')}<br />{title.split('').slice(2).join('') || ''}
          </h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2 py-0.5 rounded-md bg-theme-purple text-primary text-xs font-bold uppercase tracking-wider">等级 {level}</span>
            <span className="text-xs text-gray-500">XP: {xp}</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">点击头像可更换</p>
        </div>
      </div>
      {uploadError && (
        <div className="mb-4 px-4 py-2 rounded-xl bg-red-100 text-red-700 text-sm">{uploadError}</div>
      )}

      <div className="w-full bg-theme-yellow bg-[#E5BC78] rounded-[2rem] p-6 mb-6 relative overflow-hidden shadow-sm group animate-slide-up delay-200">
         <Trophy className="absolute -right-4 -top-4 text-black opacity-[0.05] w-32 h-32 rotate-12 transition-transform group-hover:rotate-6 group-hover:scale-110" />
         <div className="flex justify-between items-start mb-6">
           <h3 className="text-xl font-bold text-gray-900 leading-tight">下一等级:<br/>深度睡眠大师</h3>
           {profile?.avatar_url && (
             <img src={profile.avatar_url} className="w-8 h-8 rounded-full border-2 border-[#E5BC78] object-cover" alt="" />
           )}
         </div>
         <div className="relative pt-2">
            <div className="flex justify-between text-xs font-bold text-gray-800 mb-2">
              <span>{xp} XP</span>
              <span>{nextTotal} XP</span>
            </div>
            <div className="h-16 w-full bg-black/10 rounded-2xl overflow-hidden relative backdrop-blur-sm">
               <div
                 className="absolute top-0 left-0 h-full bg-gray-900 rounded-2xl flex items-center justify-end pr-3 transition-all duration-700"
                 style={{ width: `${progressPct(xp)}%` }}
               >
                 <span className="text-white text-xs font-bold">{progressPct(xp)}%</span>
               </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs font-medium text-gray-800 opacity-75">距离升级还需 {Math.max(0, nextTotal - xp)} XP</span>
              <button className="bg-gray-900 text-white text-xs px-3 py-1.5 rounded-full font-medium hover:bg-gray-800 transition-colors">查看特权</button>
            </div>
         </div>
      </div>

      <div className="flex justify-between items-center mb-4 mt-8 animate-slide-up delay-300">
        <h2 className="text-xl font-bold text-primary font-serif">徽章收藏</h2>
        <div className="bg-theme-sage/30 text-primary px-3 py-1.5 rounded-full text-xs font-semibold">
          {userBadges.length} / {badges.length} 已解锁
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
         {badges.slice(0, 4).map((badge, i) => {
           const unlocked = unlockedIds.has(badge.id);
           const unlockedBg = ['bg-theme-peach', 'bg-theme-sage', 'bg-theme-purple', 'bg-theme-gold'][i % 4];
           const name = badge.name_zh || badge.name;
           return (
             <div
               key={badge.id}
               className={`rounded-[2rem] p-4 flex flex-col justify-between min-h-[10rem] animate-slide-up transition-all duration-300 ${
                 unlocked
                   ? `${unlockedBg} shadow-md hover:shadow-lg`
                   : 'bg-white/80 border border-gray-200/80 shadow-sm'
               }`}
               style={{
                 animationDelay: `${300 + i * 80}ms`,
                 ...(unlocked ? {} : { filter: 'saturate(0.75)' }),
               }}
             >
               <div className="flex justify-between items-start">
                 <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${
                   unlocked ? 'bg-white/40' : 'bg-gray-100'
                 }`}>
                   {badge.icon || '🏅'}
                 </div>
                 {unlocked ? (
                   <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${
                     badge.rarity === 'rare' ? 'bg-primary text-white' : 'bg-white/60 text-primary'
                   }`}>
                     {badge.rarity === 'rare' ? '稀有' : '普通'}
                   </span>
                 ) : (
                   <span className="w-8 h-8 rounded-full bg-gray-200/80 flex items-center justify-center">
                     <Lock className="text-gray-500" size={14} strokeWidth={2.5} />
                   </span>
                 )}
               </div>
               <div className={unlocked ? 'mt-2' : 'mt-2 opacity-90'}>
                 <h4 className="font-bold text-primary text-base leading-tight">
                   {name.length > 4 ? (
                     <>
                       {name.slice(0, 4)}<br />{name.slice(4)}
                     </>
                   ) : (
                     name
                   )}
                 </h4>
                 <p className="text-[11px] text-gray-600 mt-1 leading-snug">{badge.description}</p>
               </div>
             </div>
           );
         })}
      </div>

      <div className="mt-6 mb-4 animate-slide-up delay-500">
        <h2 className="text-lg font-bold mb-3">每日任务</h2>
        <div className="bg-white rounded-[2rem] p-5 flex items-center justify-between shadow-sm hover:shadow-md transition-all cursor-pointer">
           <div className="flex flex-col">
              <span className="text-xs font-bold text-gray-700 mb-1">今日目标</span>
              <h3 className="text-xl font-bold text-gray-900">晚 11:00 前入睡</h3>
              <span className="text-xs text-gray-700 mt-1 flex items-center gap-1">
                 <Zap size={12} fill="currentColor" /> 奖励: +150 XP
              </span>
           </div>
           <button className="h-12 w-12 bg-gray-900 rounded-full flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
             <ChevronRight size={24} />
           </button>
        </div>
      </div>

      <button
        type="button"
        onClick={async () => {
          if (loggingOut) return;
          setLoggingOut(true);
          try {
            await signOut();
            navigate('/', { replace: true });
          } catch (e) {
            console.error('退出失败', e);
          } finally {
            setLoggingOut(false);
          }
        }}
        disabled={loggingOut}
        className="w-full mt-6 py-3 rounded-2xl border border-gray-300 text-gray-600 text-sm font-medium hover:bg-gray-100 transition-colors disabled:opacity-70"
      >
        {loggingOut ? '退出中...' : '退出登录'}
      </button>
    </div>
  );
}