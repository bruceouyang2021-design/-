import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EyeOff, ArrowRight, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, loading, signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (user) navigate('/home', { replace: true });
  }, [user, loading, navigate]);

  const getFriendlyError = (msg: string, isRegister: boolean): string => {
    const m = msg.toLowerCase();
    if (!isRegister) {
      if (m.includes('invalid login credentials') || m.includes('invalid_credentials'))
        return '邮箱或密码错误。若尚未注册，请先点击下方「立即注册」。';
      if (m.includes('email not confirmed'))
        return '请先查收邮件并点击确认链接后再登录。';
      if (m.includes('user not found')) return '该邮箱尚未注册，请先注册。';
    } else {
      if (m.includes('already registered') || m.includes('user already registered'))
        return '该邮箱已被注册，请直接登录或使用忘记密码。';
      if (m.includes('email not confirmed')) return '注册成功，请查收邮件并点击确认链接。';
    }
    return msg || (isRegister ? '注册失败，请重试。' : '登录失败，请重试。');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    if (isRegister) {
      const { error: err } = await signUp(email, password, displayName || undefined);
      if (err) setError(getFriendlyError(err.message || '', true));
      else navigate('/onboarding', { replace: true });
    } else {
      const { error: err } = await signIn(email, password);
      if (err) setError(getFriendlyError(err.message || '', false));
      else navigate('/home', { replace: true });
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="text-primary font-medium">加载中...</div>
      </div>
    );
  }

  return (
    <div className="px-8 pt-12 flex flex-col relative pb-10 min-h-0">
      {/* Background Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-theme-gold/20 rounded-full blur-3xl pointer-events-none animate-float" />
      <div className="absolute bottom-[-5%] left-[-10%] w-72 h-72 bg-theme-sage/30 rounded-full blur-3xl pointer-events-none animate-float-delayed" />

      {/* Header */}
      <div className="relative z-10 mb-12 animate-slide-up">
        <div className="w-16 h-16 bg-theme-gold rounded-2xl flex items-center justify-center mb-6 shadow-lg transform rotate-3 hover:rotate-6 transition-transform duration-300">
          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-3.03 0-5.5-2.47-5.5-5.5 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/></svg>
        </div>
        <h1 className="text-4xl font-bold text-primary mb-3 leading-tight">
          拥有<br />好睡眠。
        </h1>
        <p className="text-gray-500 font-medium text-lg">
          {isRegister ? '注册以建立健康的睡眠习惯。' : '登录以建立健康的睡眠习惯。'}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="relative z-10 flex flex-col gap-6 flex-shrink-0">
        {error && (
          <div className="bg-red-100 border border-red-200 text-red-700 px-4 py-2 rounded-2xl text-sm animate-slide-up">
            {error}
          </div>
        )}
        {isRegister && (
          <div className="space-y-2 animate-slide-up delay-75">
            <label className="text-sm font-semibold text-gray-600 pl-1">昵称</label>
            <input
              type="text"
              placeholder="显示名称"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full h-14 px-4 bg-white rounded-2xl border-none focus:ring-2 focus:ring-theme-gold shadow-sm text-lg placeholder:text-gray-400 transition-all duration-300"
            />
          </div>
        )}
        <div className="space-y-2 animate-slide-up delay-100">
          <label className="text-sm font-semibold text-gray-600 pl-1">账号</label>
          <input
            type="email"
            placeholder="邮箱"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full h-14 px-4 bg-white rounded-2xl border-none focus:ring-2 focus:ring-theme-gold shadow-sm text-lg placeholder:text-gray-400 transition-all duration-300"
          />
        </div>

        <div className="space-y-2 animate-slide-up delay-200">
          <label className="text-sm font-semibold text-gray-600 pl-1">密码</label>
          <div className="relative">
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full h-14 px-4 bg-white rounded-2xl border-none focus:ring-2 focus:ring-theme-gold shadow-sm text-lg placeholder:text-gray-400 transition-all duration-300"
            />
            <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
              <EyeOff size={20} />
            </button>
          </div>
          {!isRegister && (
            <div className="flex justify-end">
              <button type="button" className="text-sm font-medium text-gray-400 hover:text-theme-gold transition-colors">忘记密码？</button>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-14 bg-theme-gold text-white font-bold rounded-full shadow-lg flex items-center justify-center gap-2 mt-4 active:scale-95 transition-all hover:shadow-xl hover:bg-[#d4b071] animate-slide-up delay-300 disabled:opacity-70"
        >
          <span>{submitting ? '请稍候...' : isRegister ? '注册' : '登录'}</span>
          <ArrowRight size={20} />
        </button>

        <div className="pt-4 pb-8 animate-slide-up delay-400">
          <div className="relative flex py-5 items-center">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-semibold tracking-wider">或其他方式登录</span>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>

          <button
            type="button"
            className="w-full h-14 bg-[#07C160] text-white font-bold rounded-2xl shadow-md flex items-center justify-center gap-2 hover:bg-[#06ad56] transition-colors active:scale-95 duration-200"
          >
            <MessageCircle size={24} fill="currentColor" className="text-white" />
            <span>微信一键登录（演示）</span>
          </button>

          <p className="text-center mt-6 text-sm text-gray-500">
            {isRegister ? '已有账号? ' : '还没有账号? '}
            <button
              type="button"
              onClick={() => { setIsRegister(!isRegister); setError(null); }}
              className="font-bold text-theme-gold cursor-pointer hover:underline"
            >
              {isRegister ? '立即登录' : '立即注册'}
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}
