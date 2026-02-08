import React, { useState, useCallback } from 'react';
import { UserPlus, Bell, MessageSquare, Moon, Sun, Check, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFriends, usePendingReceived, type FriendWithProfile } from '../lib/hooks';
import { supabase } from '../lib/supabase';

function formatSleepDuration(sleepStartedAt: string | null): string {
  if (!sleepStartedAt) return '';
  const start = new Date(sleepStartedAt).getTime();
  const mins = Math.floor((Date.now() - start) / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}小时${m}分`;
}

type SearchUser = { id: string; display_name: string | null; avatar_url: string | null };

export default function FriendsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [refreshFriends, setRefreshFriends] = useState(0);
  const { friends, loading } = useFriends(user?.id, refreshFriends);
  const { pending: pendingReceived, loading: pendingLoading } = usePendingReceived(user?.id);
  const [nudgedIds, setNudgedIds] = useState<Record<string, boolean>>({});

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [sentPendingIds, setSentPendingIds] = useState<Set<string>>(new Set());
  const [addingId, setAddingId] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const friendIds = new Set(friends.map((f) => f.friend_id));
  const fetchSentPending = useCallback(async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from('friendships')
      .select('friend_id')
      .eq('user_id', user.id)
      .eq('status', 'pending');
    setSentPendingIds(new Set((data || []).map((r) => r.friend_id)));
  }, [user?.id]);

  const handleSearch = async () => {
    const q = searchQuery.trim();
    if (!user?.id || !q) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, avatar_url')
      .ilike('display_name', `%${q}%`)
      .neq('id', user.id)
      .limit(15);
    if (error) {
      setSearchLoading(false);
      setSearchResults([]);
      return;
    }
    const list = (data || []) as SearchUser[];
    await fetchSentPending();
    setSearchResults(list.filter((u) => !friendIds.has(u.id)));
    setSearchLoading(false);
  };

  const openAddModal = useCallback(() => {
    setAddModalOpen(true);
    setSearchQuery('');
    setSearchResults([]);
    fetchSentPending();
  }, [fetchSentPending]);

  const handleAddFriend = async (targetId: string) => {
    if (!user?.id || targetId === user.id) return;
    setAddingId(targetId);
    const { error } = await supabase.from('friendships').insert({
      user_id: user.id,
      friend_id: targetId,
      status: 'pending',
    });
    if (!error) setSentPendingIds((prev) => new Set(prev).add(targetId));
    setAddingId(null);
  };

  const handleAcceptFriend = async (friendshipId: string, fromUserId: string) => {
    if (!user?.id) return;
    setAcceptingId(fromUserId);
    await supabase.from('friendships').update({ status: 'accepted' }).eq('id', friendshipId);
    await supabase.from('friendships').insert({
      user_id: user.id,
      friend_id: fromUserId,
      status: 'accepted',
    });
    setRefreshFriends((r) => r + 1);
    setAcceptingId(null);
    setAddModalOpen(false);
  };

  const handleNudge = async (friend: FriendWithProfile) => {
    if (!user?.id || nudgedIds[friend.friend_id]) return;
    setNudgedIds((prev) => ({ ...prev, [friend.friend_id]: true }));
    await supabase.from('nudges').insert({ from_user_id: user.id, to_user_id: friend.friend_id });
    const name = friend.profiles?.display_name || '好友';
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('SleepZen 监督提醒', {
        body: `已发送提醒给 ${name}，叮嘱他们快去睡觉！`,
        icon: 'https://cdn-icons-png.flaticon.com/512/95/95451.png',
      });
    }
    setTimeout(() => setNudgedIds((prev) => ({ ...prev, [friend.friend_id]: false })), 2000);
  };

  const awakeCount = friends.filter((f) => f.friend_statuses?.status === 'awake').length;

  return (
    <div className="px-6 pt-4 pb-24 bg-bg-cream min-h-full">
      <div className="flex items-center justify-between mb-8 animate-slide-down">
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/community')}
            className="bg-transparent border border-gray-300 text-gray-500 px-6 py-3 rounded-full text-sm font-medium transition-colors hover:bg-gray-100"
          >
            动态
          </button>
          <button className="bg-primary text-white px-6 py-3 rounded-full text-sm font-medium shadow-sm transition-transform active:scale-95">
            好友
          </button>
        </div>
        <button
          onClick={openAddModal}
          className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-700 hover:bg-gray-50 border border-gray-100 transition-colors"
        >
          <UserPlus size={24} />
        </button>
      </div>

      <div className="mb-8 animate-slide-up delay-100">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-1">监督中心</h1>
        <p className="text-gray-500 text-sm">监督好友，保持自律。</p>
      </div>

      {/* Pending requests (received) - compact strip */}
      {pendingReceived.length > 0 && (
        <div className="mb-4 p-3 bg-theme-sage/30 rounded-2xl border border-theme-sage/50">
          <p className="text-xs font-semibold text-gray-600 mb-2">好友请求</p>
          <div className="flex flex-wrap gap-2">
            {pendingReceived.map((req) => (
              <div key={req.id} className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-sm">
                <img
                  src={req.profiles?.avatar_url || `https://picsum.photos/100/100?random=${req.user_id.slice(0, 8)}`}
                  className="w-8 h-8 rounded-full object-cover"
                  alt=""
                />
                <span className="text-sm font-medium text-gray-800">{req.profiles?.display_name || '用户'}</span>
                <button
                  onClick={() => handleAcceptFriend(req.id, req.user_id)}
                  disabled={acceptingId === req.user_id}
                  className="text-xs font-semibold text-white bg-primary px-3 py-1.5 rounded-full hover:bg-gray-800 disabled:opacity-60"
                >
                  {acceptingId === req.user_id ? '处理中...' : '接受'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats Card */}
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 relative overflow-hidden mb-8 animate-slide-up delay-150">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
        <div className="flex justify-between items-end relative z-10">
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">活跃圈子</span>
            <div className="flex -space-x-3 items-center mb-1">
              {friends.slice(0, 3).map((f) => (
                <img
                  key={f.id}
                  src={f.profiles?.avatar_url || `https://picsum.photos/100/100?random=${f.friend_id.slice(0, 8)}`}
                  className="w-10 h-10 rounded-full border-2 border-white object-cover"
                  alt=""
                />
              ))}
              {friends.length > 3 && (
                <div className="w-10 h-10 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-500">
                  +{friends.length - 3}
                </div>
              )}
              {friends.length === 0 && (
                <div className="w-10 h-10 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-500">0</div>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="block text-3xl font-bold text-gray-900">
              {awakeCount}
              <span className="text-gray-400 text-lg">/{friends.length || 1}</span>
            </span>
            <span className="text-xs text-red-400 font-medium">还醒着</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-2 animate-slide-up delay-200">
        <h2 className="text-lg font-bold text-gray-900">你的圈子</h2>
        <button className="text-xs font-semibold text-primary hover:opacity-80 transition-opacity">管理</button>
      </div>

      {loading ? (
        <div className="text-gray-500 text-sm py-8">加载中...</div>
      ) : friends.length === 0 && pendingReceived.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-500 animate-slide-up delay-300">
          <p className="mb-2">暂无好友</p>
          <p className="text-sm mb-4">点击右上角 + 搜索用户名添加好友</p>
          <button onClick={openAddModal} className="text-primary font-semibold text-sm underline">
            去添加
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {friends.map((friend, idx) => {
            const status = friend.friend_statuses?.status ?? 'awake';
            const name = friend.profiles?.display_name || '好友';
            const avatar = friend.profiles?.avatar_url || `https://picsum.photos/100/100?random=${friend.friend_id.slice(0, 8)}`;
            const nudged = nudgedIds[friend.friend_id];

            return (
              <div
                key={friend.id}
                className={`p-4 bg-white rounded-2xl shadow-sm border flex items-center justify-between animate-slide-up ${
                  status === 'awake' ? 'border-red-100' : status === 'winding_down' ? 'border-amber-100' : 'border-transparent opacity-80'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img src={avatar} className={`w-14 h-14 rounded-2xl object-cover ${status === 'asleep' ? 'grayscale-[30%]' : ''}`} alt="" />
                    <span
                      className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full ${
                        status === 'awake' ? 'bg-red-400 animate-pulse' : status === 'winding_down' ? 'bg-amber-400' : 'bg-green-400'
                      }`}
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{name}</h3>
                    {status === 'awake' && (
                      <p className="text-xs text-red-400 font-medium flex items-center gap-1"><Sun size={12} /> 还醒着</p>
                    )}
                    {status === 'winding_down' && (
                      <p className="text-xs text-amber-500 font-medium flex items-center gap-1">📱 在线 • 准备睡了</p>
                    )}
                    {status === 'asleep' && (
                      <p className="text-xs text-green-500 font-medium flex items-center gap-1">
                        <Moon size={12} /> 睡眠中 • {formatSleepDuration(friend.friend_statuses?.sleep_started_at ?? null)}
                      </p>
                    )}
                  </div>
                </div>
                {status === 'awake' && (
                  <button
                    onClick={() => handleNudge(friend)}
                    className={`rounded-xl flex flex-col items-center justify-center h-12 w-16 active:scale-95 transition-all duration-300 ${
                      nudged ? 'bg-[#07C160] text-white shadow-md scale-105' : 'bg-primary/10 text-primary font-semibold hover:bg-primary/20'
                    }`}
                  >
                    {nudged ? (<><Check size={20} strokeWidth={3} /><span className="text-[10px] leading-none uppercase tracking-wide mt-1 font-bold">已发送</span></>) : (<><Bell size={18} /><span className="text-[10px] leading-none uppercase tracking-wide mt-1 font-semibold">提醒</span></>)}
                  </button>
                )}
                {status === 'winding_down' && (
                  <button className="text-gray-400 hover:text-primary p-2 transition-colors"><MessageSquare size={24} /></button>
                )}
                {status === 'asleep' && <div className="p-2"><Moon size={24} className="text-green-500/50" /></div>}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Friend Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50" onClick={() => setAddModalOpen(false)}>
          <div className="bg-bg-cream w-full max-w-md rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">添加好友</h2>
              <button onClick={() => setAddModalOpen(false)} className="p-2 rounded-full hover:bg-gray-200 transition-colors">
                <X size={22} className="text-gray-600" />
              </button>
            </div>
            <div className="p-4 flex gap-2">
              <input
                type="text"
                placeholder="搜索用户名"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1 h-12 px-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
              />
              <button onClick={handleSearch} disabled={searchLoading} className="h-12 px-5 rounded-2xl bg-primary text-white font-semibold flex items-center gap-2 disabled:opacity-60">
                <Search size={20} />
                搜索
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-6">
              {searchLoading && <p className="text-gray-500 text-sm py-4">搜索中...</p>}
              {!searchLoading && searchQuery.trim() && searchResults.length === 0 && (
                <p className="text-gray-500 text-sm py-4">未找到该用户，请检查用户名或换一个关键词</p>
              )}
              {!searchLoading && searchResults.length > 0 && (
                <ul className="space-y-2">
                  {searchResults.map((u) => {
                    const isSent = sentPendingIds.has(u.id);
                    const isFriend = friendIds.has(u.id);
                    return (
                      <li key={u.id} className="flex items-center justify-between bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3">
                          <img src={u.avatar_url || `https://picsum.photos/100/100?random=${u.id.slice(0, 8)}`} className="w-12 h-12 rounded-xl object-cover" alt="" />
                          <span className="font-medium text-gray-900">{u.display_name || '未设置昵称'}</span>
                        </div>
                        {isFriend ? (
                          <span className="text-xs text-gray-400 font-medium">已是好友</span>
                        ) : isSent ? (
                          <span className="text-xs text-amber-600 font-medium">已发送</span>
                        ) : (
                          <button
                            onClick={() => handleAddFriend(u.id)}
                            disabled={addingId === u.id}
                            className="text-sm font-semibold text-white bg-primary px-4 py-2 rounded-full hover:bg-gray-800 disabled:opacity-60"
                          >
                            {addingId === u.id ? '发送中...' : '添加'}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {!searchQuery.trim() && (
                <p className="text-gray-500 text-sm py-4">在上方输入用户名并点击搜索</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
