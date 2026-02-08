-- 确保 habit_completions 表允许当前用户插入自己的记录
-- 若打卡仍失败，请在 Supabase Dashboard -> SQL Editor 中运行本文件

-- 若已有 FOR ALL 策略仍无法 INSERT，可先删再建；或只添加下面这条 INSERT 策略
DROP POLICY IF EXISTS "habit_completions_insert_own" ON public.habit_completions;
CREATE POLICY "habit_completions_insert_own"
  ON public.habit_completions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 确保 SELECT 策略存在（用于读取今日完成记录）
DROP POLICY IF EXISTS "habit_completions_select_own" ON public.habit_completions;
CREATE POLICY "habit_completions_select_own"
  ON public.habit_completions
  FOR SELECT
  USING (auth.uid() = user_id);
