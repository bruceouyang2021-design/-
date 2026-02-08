/**
 * 一键分享：优先使用系统分享（手机分享面板），否则复制链接到剪贴板
 */
const defaultTitle = 'SleepZen 睡眠助手';
const defaultText = '一起用 SleepZen 养成好睡眠习惯，记录作息、打卡习惯、加入睡眠社区～';

export async function oneClickShare(options?: {
  title?: string;
  text?: string;
  url?: string;
}): Promise<{ ok: boolean; message: string }> {
  const title = options?.title ?? defaultTitle;
  const text = options?.text ?? defaultText;
  const url = options?.url ?? (typeof window !== 'undefined' ? window.location.href : '');

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title,
        text,
        url,
      });
      return { ok: true, message: '已打开分享' };
    } catch (e: unknown) {
      if ((e as Error)?.name === 'AbortError') return { ok: false, message: '已取消分享' };
      return { ok: false, message: (e as Error)?.message ?? '分享失败' };
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    return { ok: true, message: '链接已复制到剪贴板，可粘贴发给好友' };
  } catch {
    return { ok: false, message: '复制失败，请手动复制链接' };
  }
}
