export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          bedtime_target: string;
          wake_time: string;
          level: number;
          xp: number;
          title: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          bedtime_target?: string;
          wake_time?: string;
          level?: number;
          xp?: number;
          title?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string | null;
          avatar_url?: string | null;
          bedtime_target?: string;
          wake_time?: string;
          level?: number;
          xp?: number;
          title?: string | null;
          updated_at?: string;
        };
      };
      sleep_records: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          sleep_start: string | null;
          sleep_end: string | null;
          duration_minutes: number | null;
          quality_score: number | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          date: string;
          sleep_start?: string | null;
          sleep_end?: string | null;
          duration_minutes?: number | null;
          quality_score?: number | null;
        };
        Update: {
          sleep_start?: string | null;
          sleep_end?: string | null;
          duration_minutes?: number | null;
          quality_score?: number | null;
        };
      };
      habit_completions: {
        Row: {
          id: string;
          user_id: string;
          habit_type: 'screen_free' | 'meditation' | 'prep';
          completed_at: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          habit_type: 'screen_free' | 'meditation' | 'prep';
        };
        Update: Record<string, never>;
      };
      friendships: {
        Row: {
          id: string;
          user_id: string;
          friend_id: string;
          status: 'pending' | 'accepted';
          created_at: string;
        };
        Insert: {
          user_id: string;
          friend_id: string;
          status?: 'pending' | 'accepted';
        };
        Update: { status?: 'pending' | 'accepted' };
      };
      friend_statuses: {
        Row: {
          user_id: string;
          status: 'awake' | 'winding_down' | 'asleep';
          last_seen: string;
          sleep_started_at: string | null;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          status?: 'awake' | 'winding_down' | 'asleep';
          sleep_started_at?: string | null;
        };
        Update: {
          status?: 'awake' | 'winding_down' | 'asleep';
          last_seen?: string;
          sleep_started_at?: string | null;
          updated_at?: string;
        };
      };
      nudges: {
        Row: {
          id: string;
          from_user_id: string;
          to_user_id: string;
          created_at: string;
        };
        Insert: {
          from_user_id: string;
          to_user_id: string;
        };
        Update: Record<string, never>;
      };
      posts: {
        Row: {
          id: string;
          user_id: string;
          type: 'streak' | 'sleep_share' | 'challenge';
          content: Json;
          created_at: string;
        };
        Insert: {
          user_id: string;
          type: 'streak' | 'sleep_share' | 'challenge';
          content?: Json;
        };
        Update: { content?: Json };
      };
      post_likes: {
        Row: { post_id: string; user_id: string; created_at: string };
        Insert: { post_id: string; user_id: string };
        Update: Record<string, never>;
      };
      badges: {
        Row: {
          id: string;
          name: string;
          name_zh: string | null;
          description: string | null;
          icon: string | null;
          rarity: 'common' | 'rare' | 'epic';
        };
        Insert: {
          name: string;
          name_zh?: string | null;
          description?: string | null;
          icon?: string | null;
          rarity?: 'common' | 'rare' | 'epic';
        };
        Update: {
          name?: string;
          name_zh?: string | null;
          description?: string | null;
          icon?: string | null;
          rarity?: 'common' | 'rare' | 'epic';
        };
      };
      user_badges: {
        Row: { user_id: string; badge_id: string; unlocked_at: string };
        Insert: { user_id: string; badge_id: string };
        Update: Record<string, never>;
      };
      daily_tasks: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          target_bedtime: string | null;
          completed: boolean;
          xp_reward: number;
          created_at: string;
        };
        Insert: {
          user_id: string;
          date: string;
          target_bedtime?: string | null;
          completed?: boolean;
          xp_reward?: number;
        };
        Update: {
          target_bedtime?: string | null;
          completed?: boolean;
        };
      };
    };
  };
}
