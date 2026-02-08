<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# SleepZen — 睡眠习惯与社区

前后端一体的睡眠习惯追踪应用，使用 **Supabase** 作为在线数据库与认证。

## 功能概览

- **登录/注册**：邮箱密码认证（Supabase Auth）
- **首页**：今日日期、目标就寝/起床时间（来自个人资料）、晚间习惯打卡
- **报告**：近 7 天睡眠时长与质量（来自 `sleep_records`）
- **社区**：动态流（来自 `posts`，支持 streak / sleep_share / challenge）
- **好友**：好友列表与状态、发送“提醒睡觉”的 Nudge（来自 `friendships`、`friend_statuses`、`nudges`）
- **我的**：等级、XP、徽章（来自 `profiles`、`badges`、`user_badges`）

## 本地运行

**环境要求：** Node.js

1. 安装依赖：`npm install`
2. **配置 Supabase**（必选）：
   - 在 [Supabase](https://supabase.com) 创建项目
   - 在项目 **Settings → API** 中复制 **Project URL** 和 **anon public** key
   - 在项目根目录复制 `.env.example` 为 `.env.local`，填入：
     - `VITE_SUPABASE_URL` = 你的 Project URL  
     - `VITE_SUPABASE_ANON_KEY` = 你的 anon key
3. **初始化数据库**：
   - 在 Supabase 控制台打开 **SQL Editor**
   - 将 `supabase/schema.sql` 中全部内容粘贴并执行（会创建表、RLS 策略和触发器）
4. **头像上传（可选）**：在 Storage 中新建公开桶 `avatars`，再在 SQL Editor 中执行 `supabase/storage-avatars.sql` 添加策略。
5. 启动开发服务器：`npm run dev`

**上线部署**：Supabase 只提供数据库与认证，前端需部署到 Vercel / Netlify 等。完整步骤见 **[DEPLOY.md](DEPLOY.md)**。

## Supabase 表结构简述

| 表名 | 说明 |
|------|------|
| `profiles` | 用户资料（头像、就寝/起床时间、等级、XP、称号），由注册触发器自动创建 |
| `sleep_records` | 每日睡眠记录（日期、入睡/起床时间、时长、质量分） |
| `habit_completions` | 习惯打卡（screen_free / meditation / prep） |
| `friendships` | 好友关系（user_id, friend_id, status） |
| `friend_statuses` | 好友当前状态（awake / winding_down / asleep） |
| `nudges` | 提醒记录（谁给谁发了提醒） |
| `posts` | 社区动态（type: streak / sleep_share / challenge，content 为 JSON） |
| `post_likes` | 动态点赞 |
| `badges` | 徽章主表（名称、描述、稀有度） |
| `user_badges` | 用户已解锁徽章 |
| `daily_tasks` | 每日任务（可选） |

所有表均已配置 RLS，仅允许合法访问。

## 可选：测试数据

- 注册 2 个账号后，在 **SQL Editor** 中可手动建立好友关系（需知道两个用户的 `id`，在 Auth → Users 或 `profiles` 表可查）：
  ```sql
  INSERT INTO friendships (user_id, friend_id, status) VALUES
  ('第一个用户的 UUID', '第二个用户的 UUID', 'accepted'),
  ('第二个用户的 UUID', '第一个用户的 UUID', 'accepted');
  ```
- 为测试“好友状态”，可插入或更新 `friend_statuses`：
  ```sql
  INSERT INTO friend_statuses (user_id, status) VALUES ('好友的 user_id', 'awake');
  ```
- 插入一条社区动态示例：
  ```sql
  INSERT INTO posts (user_id, type, content) VALUES
  ('你的 user_id', 'streak', '{"streak_days": 7, "message": "皮肤变好，头脑更清醒。", "sleep_time": "22:30"}');
  ```

## 构建与部署

- 构建：`npm run build`
- 预览：`npm run preview`

前端可部署到 Vercel / Netlify 等；无需单独部署后端，直接使用在线 Supabase 即可。

---

## 审核与修复记录

最近一次审核中已确认或修复的内容：

- **RLS**：`post_likes` 原为 `FOR ALL USING (true)`，已改为仅允许所有人读、仅本人可插入/删除自己的点赞，避免替他人点赞。
- **今日习惯**：`useTodayHabitCompletions` 改为按用户本地“今天”的起止时间查询（本地 0 点～次日 0 点），避免时区偏差；首页习惯数改为按“今日完成习惯类型数”显示（最多 3 项，与 `habit_types` 一致）。
- **首页习惯进度**：`totalHabits` 与 `completedCount` 统一为 3 项习惯（无屏幕 / 冥想 / 准备），完成数按今日已完成的类型数计算，重复打卡同一类型不重复计数。
- **Schema**：触发器 `handle_new_user`、唯一约束与索引、其余 RLS 策略已核对，符合预期。
- **类型与路由**：`database.types` 与各页面对 Supabase 的调用一致；受保护路由由 `ProtectedRoute` + `useAuth` 正确包裹。

如你在 Supabase 中已执行过旧版 `schema.sql`，只需在 SQL 编辑器中单独执行以下语句以更新 `post_likes` 策略（先删旧策略再加新策略）：

```sql
DROP POLICY IF EXISTS "post_likes_all" ON public.post_likes;
CREATE POLICY "post_likes_select" ON public.post_likes FOR SELECT USING (true);
CREATE POLICY "post_likes_insert_own" ON public.post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "post_likes_delete_own" ON public.post_likes FOR DELETE USING (auth.uid() = user_id);
```
