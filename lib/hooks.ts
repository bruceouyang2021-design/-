import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { Database } from './database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type SleepRecord = Database['public']['Tables']['sleep_records']['Row'];
type HabitCompletion = Database['public']['Tables']['habit_completions']['Row'];
type Post = Database['public']['Tables']['posts']['Row'];
type Badge = Database['public']['Tables']['badges']['Row'];
type UserBadge = Database['public']['Tables']['user_badges']['Row'];

export type FriendWithProfile = {
  id: string;
  friend_id: string;
  status: string;
  profiles: Pick<Profile, 'id' | 'display_name' | 'avatar_url' | 'bedtime_target' | 'wake_time' | 'level' | 'xp' | 'title'> | null;
  friend_statuses: { status: string; sleep_started_at: string | null } | null;
};

export type PostWithAuthor = Post & {
  profiles: Pick<Profile, 'id' | 'display_name' | 'avatar_url'> | null;
  post_likes: { user_id: string }[];
};

export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(!!userId);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (!cancelled && !error) setProfile(data);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [userId]);

  return { profile, loading };
}

export function useSleepRecords(userId: string | undefined, weekStart?: string) {
  const [records, setRecords] = useState<SleepRecord[]>([]);
  const [loading, setLoading] = useState(!!userId);

  useEffect(() => {
    if (!userId) {
      setRecords([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      let q = supabase
        .from('sleep_records')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false })
        .limit(7);
      if (weekStart) {
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 7);
        q = q.gte('date', weekStart).lt('date', weekEnd.toISOString().slice(0, 10));
      }
      const { data, error } = await q;
      if (!cancelled && !error) setRecords(data || []);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [userId, weekStart]);

  return { records, loading };
}

export function useTodayHabitCompletions(userId: string | undefined, refresh?: number) {
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [loading, setLoading] = useState(!!userId);

  useEffect(() => {
    if (!userId) {
      setCompletions([]);
      setLoading(false);
      return;
    }
    const now = new Date();
    const localTodayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const localTomorrowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    const from = localTodayStart.toISOString();
    const to = localTomorrowStart.toISOString();
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from('habit_completions')
        .select('*')
        .eq('user_id', userId)
        .gte('completed_at', from)
        .lt('completed_at', to);
      if (!cancelled && !error) setCompletions(data || []);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [userId, refresh]);

  return { completions, loading };
}

export function useFriends(userId: string | undefined, refresh?: number) {
  const [friends, setFriends] = useState<FriendWithProfile[]>([]);
  const [loading, setLoading] = useState(!!userId);

  useEffect(() => {
    if (!userId) {
      setFriends([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data: rows, error } = await supabase
        .from('friendships')
        .select('id, friend_id, status')
        .eq('user_id', userId)
        .eq('status', 'accepted');
      if (cancelled || error || !rows?.length) {
        if (!cancelled) setFriends([]);
        setLoading(false);
        return;
      }
      const friendIds = rows.map((r) => r.friend_id);
      const [profilesRes, statusesRes] = await Promise.all([
        supabase.from('profiles').select('id, display_name, avatar_url, bedtime_target, wake_time, level, xp, title').in('id', friendIds),
        supabase.from('friend_statuses').select('user_id, status, sleep_started_at').in('user_id', friendIds),
      ]);
      if (cancelled) return;
      const profileMap = new Map((profilesRes.data || []).map((p) => [p.id, p]));
      const statusMap = new Map((statusesRes.data || []).map((s) => [s.user_id, s]));
      const list: FriendWithProfile[] = rows.map((r) => ({
        id: r.id,
        friend_id: r.friend_id,
        status: r.status,
        profiles: profileMap.get(r.friend_id) || null,
        friend_statuses: statusMap.get(r.friend_id) || null,
      }));
      setFriends(list);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [userId, refresh]);

  return { friends, loading };
}

/** Pending friend requests received by current user (others asked to add me) */
export function usePendingReceived(userId: string | undefined) {
  const [pending, setPending] = useState<{ id: string; user_id: string; profiles: Pick<Profile, 'id' | 'display_name' | 'avatar_url'> | null }[]>([]);
  const [loading, setLoading] = useState(!!userId);

  useEffect(() => {
    if (!userId) {
      setPending([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data: rows, error } = await supabase
        .from('friendships')
        .select('id, user_id')
        .eq('friend_id', userId)
        .eq('status', 'pending');
      if (cancelled || error || !rows?.length) {
        if (!cancelled) setPending([]);
        setLoading(false);
        return;
      }
      const userIds = rows.map((r) => r.user_id);
      const { data: profiles } = await supabase.from('profiles').select('id, display_name, avatar_url').in('id', userIds);
      const profileMap = new Map((profiles || []).map((p) => [p.id, p]));
      if (!cancelled) setPending(rows.map((r) => ({ id: r.id, user_id: r.user_id, profiles: profileMap.get(r.user_id) || null })));
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [userId]);

  return { pending, loading };
}

export function useCommunityPosts(refresh?: number) {
  const [posts, setPosts] = useState<PostWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('id, user_id, type, content, created_at')
        .order('created_at', { ascending: false })
        .limit(20);
      if (cancelled || error) {
        setLoading(false);
        return;
      }
      const list = data || [];
      if (list.length === 0) {
        setPosts([]);
        setLoading(false);
        return;
      }
      const userIds = [...new Set(list.map((p) => p.user_id))];
      const [profilesRes, likesRes] = await Promise.all([
        supabase.from('profiles').select('id, display_name, avatar_url').in('id', userIds),
        supabase.from('post_likes').select('post_id, user_id').in('post_id', list.map((p) => p.id)),
      ]);
      const profileMap = new Map((profilesRes.data || []).map((p) => [p.id, p]));
      const likesByPost = new Map<string, { user_id: string }[]>();
      (likesRes.data || []).forEach((l) => {
        if (!likesByPost.has(l.post_id)) likesByPost.set(l.post_id, []);
        likesByPost.get(l.post_id)!.push({ user_id: l.user_id });
      });
      const withAuthor: PostWithAuthor[] = list.map((p) => ({
        ...p,
        profiles: profileMap.get(p.user_id) || null,
        post_likes: likesByPost.get(p.id) || [],
      }));
      if (!cancelled) setPosts(withAuthor);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [refresh]);

  return { posts, loading };
}

export function useBadges() {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.from('badges').select('*').order('name');
      if (!cancelled && !error) setBadges(data || []);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  return { badges, loading };
}

export function useUserBadges(userId: string | undefined) {
  const [userBadges, setUserBadges] = useState<UserBadge[]>([]);
  const [loading, setLoading] = useState(!!userId);

  useEffect(() => {
    if (!userId) {
      setUserBadges([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', userId);
      if (!cancelled && !error) setUserBadges(data || []);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [userId]);

  return { userBadges, loading };
}
