import React, { useState, useEffect, useRef } from 'react';
import { Plus, ArrowRight, ThumbsUp, X, MoreVertical, Pencil, Trash2, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCommunityPosts } from '../lib/hooks';
import { supabase } from '../lib/supabase';

function formatTimeAgo(iso: string) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return '刚刚';
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} 天前`;
  return d.toLocaleDateString('zh-CN');
}

export default function CommunityPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [postRefresh, setPostRefresh] = useState(0);
  const { posts, loading } = useCommunityPosts(postRefresh);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareText, setShareText] = useState('');
  const [shareSubmitting, setShareSubmitting] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [likingPostId, setLikingPostId] = useState<string | null>(null);
  const [likeErrorPostId, setLikeErrorPostId] = useState<string | null>(null);
  const [editModal, setEditModal] = useState<{ postId: string; text: string } | null>(null);
  const [deleteConfirmPostId, setDeleteConfirmPostId] = useState<string | null>(null);
  const [manageMenuPostId, setManageMenuPostId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<string | null>(null);
  const [diagnosticLoading, setDiagnosticLoading] = useState(false);
  const diagnosticRunRef = useRef(false);

  const runDiagnostic = async () => {
    setDiagnosticLoading(true);
    setDiagnosticResult(null);
    const lines: string[] = [];
    try {
      if (!user?.id) {
        setDiagnosticResult('未登录，请先登录后再试。');
        return;
      }
      const { data: u } = await supabase.auth.getUser();
      if (!u?.user?.id) {
        setDiagnosticResult('登录已失效，请重新登录。');
        return;
      }
      lines.push('登录: 正常');

      const { error: profileErr } = await supabase.from('profiles').select('id').eq('id', user.id).single();
      if (profileErr) {
        lines.push('Profile: 失败 - ' + profileErr.message);
        if (profileErr.code) lines.push('错误码: ' + profileErr.code);
        setDiagnosticResult(lines.join('\n'));
        return;
      }
      lines.push('Profile: 正常');

      const { data: insertData, error: insertErr } = await supabase.from('posts').insert({
        user_id: user.id,
        type: 'sleep_share',
        content: { text: '_诊断测试_' },
      }).select('id').single();
      if (insertErr) {
        lines.push('发帖权限: 失败 - ' + insertErr.message);
        if (insertErr.code) lines.push('错误码: ' + insertErr.code);
        lines.push('');
        lines.push('→ 请打开 Supabase 后台 → SQL Editor → 新建查询 → 粘贴并运行项目里「一键修复-请复制到SQL编辑器.sql」的完整内容。');
        setDiagnosticResult(lines.join('\n'));
        return;
      }
      if (insertData?.id) {
        await supabase.from('posts').delete().eq('id', insertData.id);
      }
      lines.push('发帖权限: 正常');
      setDiagnosticResult(lines.join('\n') + '\n\n若仍无法发布，请刷新页面后再试。');
    } catch (e) {
      setDiagnosticResult('检查异常: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setDiagnosticLoading(false);
    }
  };

  // 打开分享弹窗时自动检查一次连接与发帖权限（仅一次）
  useEffect(() => {
    if (!shareOpen) {
      diagnosticRunRef.current = false;
      return;
    }
    if (shareOpen && user?.id && !diagnosticRunRef.current) {
      diagnosticRunRef.current = true;
      runDiagnostic();
    }
  }, [shareOpen, user?.id]);

  const handleLikeClick = async (postId: string, currentlyLiked: boolean) => {
    if (!user?.id) return;
    if (likingPostId) return;
    setLikeErrorPostId(null);
    setLikingPostId(postId);
    try {
      const op = currentlyLiked
        ? supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', user.id)
        : supabase.from('post_likes').insert({ post_id: postId, user_id: user.id });
      const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 8000));
      const { error } = await Promise.race([op, timeout]);
      if (error) throw error;
      setPostRefresh((r) => r + 1);
    } catch (e) {
      console.error('点赞操作失败', e);
      setLikeErrorPostId(postId);
    } finally {
      setLikingPostId(null);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!user?.id || actionLoading) return;
    setActionLoading(true);
    try {
      const { error } = await supabase.from('posts').delete().eq('id', postId).eq('user_id', user.id);
      if (error) throw error;
      setDeleteConfirmPostId(null);
      setManageMenuPostId(null);
      setPostRefresh((r) => r + 1);
    } catch (e) {
      console.error('删除失败', e);
      alert('删除失败，请重试');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editModal || !user?.id || actionLoading) return;
    const text = editModal.text.trim();
    if (!text) return;
    setActionLoading(true);
    try {
      const { error } = await supabase.from('posts').update({ content: { text } }).eq('id', editModal.postId).eq('user_id', user.id);
      if (error) throw error;
      setEditModal(null);
      setManageMenuPostId(null);
      setPostRefresh((r) => r + 1);
    } catch (e) {
      console.error('修改失败', e);
      alert('修改失败，请重试');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRepublish = async (postId: string, content: { text?: string }) => {
    if (!user?.id || actionLoading) return;
    setActionLoading(true);
    setManageMenuPostId(null);
    try {
      const { error } = await supabase.from('posts').insert({
        user_id: user.id,
        type: 'sleep_share',
        content: content?.text ? { text: content.text } : {},
      });
      if (error) throw error;
      setPostRefresh((r) => r + 1);
    } catch (e) {
      console.error('重新发布失败', e);
      alert('重新发布失败，请重试');
    } finally {
      setActionLoading(false);
    }
  };

  const handleShareSubmit = async () => {
    if (!user?.id) {
      setShareError('请先登录');
      return;
    }
    const text = shareText.trim();
    if (!text) {
      setShareError('请写一点分享内容');
      return;
    }
    setShareError(null);
    setShareSubmitting(true);
    try {
      const insertPromise = supabase.from('posts').insert({
        user_id: user.id,
        type: 'sleep_share',
        content: { text },
      });
      const timeoutPromise = new Promise<{ error: { message: string } }>((_, reject) =>
        setTimeout(() => reject(new Error('请求超时，请检查网络后重试')), 12000)
      );
      const { error } = await Promise.race([insertPromise, timeoutPromise]);
      if (error) {
        setShareError(error.message || '发布失败，请重试');
        return;
      }
      setShareText('');
      setShareOpen(false);
      setPostRefresh((r) => r + 1);
    } catch (err) {
      setShareError(err instanceof Error ? err.message : '网络错误，请稍后重试');
      console.error('分享发布失败', err);
    } finally {
      setShareSubmitting(false);
    }
  };

  return (
    <div className="px-6 pt-4 bg-bg-warm min-h-full pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 animate-slide-down">
        <div className="flex gap-3">
          <button className="bg-primary text-white px-6 py-3 rounded-full text-sm font-medium shadow-sm transition-transform active:scale-95">
            动态
          </button>
          <button 
            onClick={() => navigate('/friends')}
            className="bg-transparent border border-gray-300 text-gray-500 px-6 py-3 rounded-full text-sm font-medium transition-colors hover:bg-gray-100"
          >
            好友
          </button>
        </div>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="bg-gray-200 w-12 h-12 rounded-full flex items-center justify-center text-gray-600 transition-colors hover:bg-gray-300 active:scale-95"
          title="分享经验"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* 分享经验弹窗 */}
      {shareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => !shareSubmitting && setShareOpen(false)}>
          <div className="bg-white rounded-[2rem] w-full max-w-md p-6 shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-primary">分享经验</h3>
              <button type="button" onClick={() => !shareSubmitting && setShareOpen(false)} className="p-2 rounded-full hover:bg-gray-100">
                <X size={20} className="text-gray-600" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-2">当前状态：{user ? '已登录' : '未登录（请先登录后再发布）'}</p>
            <div className="mb-2">
              <button type="button" onClick={runDiagnostic} disabled={diagnosticLoading} className="text-xs text-primary underline font-medium disabled:opacity-70">
                {diagnosticLoading ? '检查中...' : '点击检查连接与发帖权限'}
              </button>
              {diagnosticResult && (
                <pre className="mt-2 p-3 bg-gray-100 rounded-xl text-xs text-left whitespace-pre-wrap break-words max-h-32 overflow-auto">{diagnosticResult}</pre>
              )}
            </div>
            <textarea
              value={shareText}
              onChange={e => setShareText(e.target.value)}
              placeholder="分享一下你的睡眠心得、习惯改变或小成就..."
              className="w-full h-32 px-4 py-3 rounded-2xl border border-gray-200 text-primary placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1 text-right">{shareText.length}/500</p>
            {shareError && (
              <div className="mt-2">
                <p className="text-sm text-red-600">{shareError}</p>
                <p className="text-xs text-gray-500 mt-1">请打开分享弹窗后查看上方「检查连接」结果，并按提示在 Supabase SQL 编辑器中运行「一键修复-请复制到SQL编辑器.sql」。</p>
              </div>
            )}
            <div className="flex gap-3 mt-4">
              <button type="button" onClick={() => !shareSubmitting && setShareOpen(false)} className="flex-1 py-3 rounded-full border border-gray-300 text-gray-600 font-medium">
                取消
              </button>
              <button type="button" onClick={handleShareSubmit} disabled={shareSubmitting} className="flex-1 py-3 rounded-full bg-primary text-white font-medium disabled:opacity-70">
                {shareSubmitting ? '发布中...' : '发布'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑帖子弹窗 */}
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => !actionLoading && setEditModal(null)}>
          <div className="bg-white rounded-[2rem] w-full max-w-md p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-primary mb-4">修改帖子</h3>
            <textarea
              value={editModal.text}
              onChange={e => setEditModal({ ...editModal, text: e.target.value })}
              className="w-full h-32 px-4 py-3 rounded-2xl border border-gray-200 text-primary resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1 text-right">{editModal.text.length}/500</p>
            <div className="flex gap-3 mt-4">
              <button type="button" onClick={() => !actionLoading && setEditModal(null)} className="flex-1 py-3 rounded-full border border-gray-300 text-gray-600 font-medium">取消</button>
              <button type="button" onClick={handleSaveEdit} disabled={actionLoading} className="flex-1 py-3 rounded-full bg-primary text-white font-medium disabled:opacity-70">{actionLoading ? '保存中...' : '保存'}</button>
            </div>
          </div>
        </div>
      )}

      {/* 删除确认 */}
      {deleteConfirmPostId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => !actionLoading && setDeleteConfirmPostId(null)}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <p className="text-primary font-medium mb-4">确定要删除这条帖子吗？</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => !actionLoading && setDeleteConfirmPostId(null)} className="flex-1 py-2.5 rounded-full border border-gray-300 text-gray-600">取消</button>
              <button type="button" onClick={() => handleDeletePost(deleteConfirmPostId)} disabled={actionLoading} className="flex-1 py-2.5 rounded-full bg-red-500 text-white font-medium disabled:opacity-70">{actionLoading ? '删除中...' : '删除'}</button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6 animate-slide-up delay-100">
        <h1 className="text-4xl font-bold leading-tight tracking-tight text-primary">
          睡眠 <br />
          <span className="text-gray-400">社区</span>
        </h1>
      </div>

      {/* Feed List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2 animate-slide-up delay-150">
          <h2 className="text-lg font-bold">最新动态</h2>
          <div className="bg-gray-200 px-4 py-1.5 rounded-full text-xs font-medium text-gray-600">
            排序：最新
          </div>
        </div>

        {/* 动态帖子（含分享经验） */}
        {!loading && posts.length > 0 && posts.map((p) => {
          const content = (p.content as { text?: string }) || {};
          const text = content.text || '';
          const name = p.profiles?.display_name || '用户';
          const avatar = p.profiles?.avatar_url;
          const timeAgo = formatTimeAgo(p.created_at);
          const liked = (p.post_likes || []).some((l) => l.user_id === user?.id);
          const likeCount = (p.post_likes || []).length;
          const isToggling = likingPostId === p.id;
          const isOwnPost = p.user_id === user?.id;
          const showMenu = manageMenuPostId === p.id;
          return (
            <div key={p.id} className="bg-theme-peach p-5 rounded-[2rem] animate-slide-up hover:shadow-md transition-shadow relative">
              <div className="flex items-center gap-3 mb-3">
                {avatar ? (
                  <img src={avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm font-medium">{name.slice(0, 1)}</div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-gray-800 leading-none">{name}</h4>
                  <span className="text-xs text-gray-600 font-medium">{timeAgo}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleLikeClick(p.id, liked)}
                    disabled={isToggling}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${liked ? 'bg-primary/20 text-primary' : 'bg-white/30 text-gray-700 hover:bg-white/50'} ${isToggling ? 'opacity-70' : ''}`}
                    title={liked ? '取消点赞' : '点赞'}
                  >
                    <ThumbsUp size={16} fill={liked ? 'currentColor' : 'none'} />
                  </button>
                  {isOwnPost && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setManageMenuPostId(showMenu ? null : p.id)}
                        className="w-8 h-8 rounded-full flex items-center justify-center bg-white/30 text-gray-700 hover:bg-white/50"
                        title="管理"
                      >
                        <MoreVertical size={16} />
                      </button>
                      {showMenu && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setManageMenuPostId(null)} />
                          <div className="absolute right-0 bottom-full mb-1 py-1 bg-white rounded-xl shadow-lg border border-gray-100 z-20 min-w-[120px]">
                            <button type="button" onClick={() => { setEditModal({ postId: p.id, text }); setManageMenuPostId(null); }} className="w-full px-4 py-2 text-left text-sm text-gray-800 flex items-center gap-2 hover:bg-gray-50">
                              <Pencil size={14} /> 修改
                            </button>
                            <button type="button" onClick={() => handleRepublish(p.id, content)} className="w-full px-4 py-2 text-left text-sm text-gray-800 flex items-center gap-2 hover:bg-gray-50">
                              <RefreshCw size={14} /> 重新发布
                            </button>
                            <button type="button" onClick={() => { setDeleteConfirmPostId(p.id); setManageMenuPostId(null); }} className="w-full px-4 py-2 text-left text-sm text-red-600 flex items-center gap-2 hover:bg-red-50">
                              <Trash2 size={14} /> 删除
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
              {likeErrorPostId === p.id && <p className="text-xs text-red-600 mb-1">点赞失败，请重试。若持续失败请在 Supabase 运行一键修复 SQL。</p>}
              {likeCount > 0 && <p className="text-xs text-gray-600 mb-1">{likeCount} 人点赞</p>}
              {text ? <p className="text-gray-800 font-medium text-lg leading-tight">{text}</p> : null}
            </div>
          );
        })}

        {/* My Update */}
        <div className="bg-[#A8C3BA] p-5 rounded-[2rem] relative overflow-hidden animate-slide-up delay-200 hover:shadow-md transition-shadow">
           <div className="flex justify-between items-start mb-4">
             <div>
               <h3 className="text-2xl font-bold text-gray-800 leading-tight mb-1">坚持 <br/> 7 天!</h3>
               <p className="text-gray-700 text-sm font-medium opacity-80">皮肤变好，头脑更清醒。</p>
             </div>
             <div className="flex -space-x-2">
               <img src="https://picsum.photos/100/100?random=1" className="w-10 h-10 rounded-full border-2 border-[#A8C3BA]" alt="Me" />
               <div className="w-10 h-10 rounded-full bg-white border-2 border-[#A8C3BA] flex items-center justify-center text-xs font-bold text-gray-600">我</div>
             </div>
           </div>
           <div className="flex items-end justify-between mt-6">
             <div>
               <span className="block text-gray-700 text-xs uppercase tracking-wider font-semibold mb-1">入睡时间</span>
               <span className="text-3xl font-medium text-gray-800">22:30</span>
             </div>
             <button className="bg-[#2D3A35] text-white px-5 py-2 rounded-full text-xs font-medium flex items-center gap-1 active:scale-95 transition-transform">
               查看记录 <ArrowRight size={14} />
             </button>
           </div>
        </div>

        {/* Friend Update */}
        <div className="bg-theme-peach p-5 rounded-[2rem] animate-slide-up delay-300 hover:shadow-md transition-shadow">
           <div className="flex items-center gap-3 mb-3">
             <img src="https://picsum.photos/100/100?random=2" className="w-10 h-10 rounded-full object-cover" alt="Marcus" />
             <div>
               <h4 className="font-bold text-gray-800 leading-none">马库斯·雷</h4>
               <span className="text-xs text-gray-600 font-medium">2 小时前</span>
             </div>
             <button className="ml-auto w-8 h-8 rounded-full bg-white/30 flex items-center justify-center text-gray-700 hover:bg-white/50 transition-colors">
               <ThumbsUp size={16} />
             </button>
           </div>
           <p className="text-gray-800 font-medium mb-4 text-lg leading-tight">
             终于改掉了熬夜刷手机的习惯。醒来感觉棒极了。
           </p>
           <div className="flex items-center justify-between mt-2">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-gray-600 uppercase">开始</span>
                <span className="text-xl font-medium text-gray-800">23:00</span>
              </div>
              <div className="bg-black/10 px-4 py-1.5 rounded-full text-xs font-bold text-gray-800">
                8小时 15分
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs font-semibold text-gray-600 uppercase">结束</span>
                <span className="text-xl font-medium text-gray-800">07:15</span>
              </div>
           </div>
        </div>

         {/* Challenge Update */}
         <div className="bg-theme-purple p-5 rounded-[2rem] flex flex-col justify-between min-h-[140px] animate-slide-up delay-400 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
               <div className="flex items-center gap-3">
                  <img src="https://picsum.photos/100/100?random=3" className="w-10 h-10 rounded-full object-cover" alt="Sarah" />
                  <div>
                    <h4 className="font-bold text-gray-800 leading-none">莎拉·陈</h4>
                    <span className="text-xs text-gray-600 font-medium">刚刚</span>
                  </div>
               </div>
               <div className="bg-primary/10 p-2 rounded-full">
                  <span className="text-lg block animate-pulse-slow">🌙</span>
               </div>
            </div>
            <div className="mt-4">
              <h3 className="text-xl font-bold text-gray-800">挑战完成！</h3>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-medium text-gray-600">22:00 后无屏幕</span>
                <span className="h-1 w-1 rounded-full bg-gray-500"></span>
                <span className="text-xs font-bold text-green-700">成功</span>
              </div>
            </div>
         </div>
      </div>
    </div>
  );
}