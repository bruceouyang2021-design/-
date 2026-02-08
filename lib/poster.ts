/**
 * 生成分享海报图（用于朋友圈等），风格与 app 一致，返回 PNG 的 data URL
 */
const W = 750;
const H = 1000;

// 与 index.html tailwind 配置一致
const colors = {
  primary: '#1C1C1E',
  peach: '#EBC898',
  sage: '#B2CDC5',
  cream: '#F2F2F0',
  gold: '#D9B981',
  rose: '#D8A7B1',
  purple: '#D4CDE6',
  white: '#FFFFFF',
  gray: '#6B7280',
};

const fontSans = 'Inter, "Noto Sans SC", sans-serif';
const fontSerif = '"Playfair Display", serif';

export type PosterOptions = {
  userName?: string;
  /** 用户称号，如 新手 */
  title?: string;
  /** 今日已完成的习惯数 */
  todayCompleted?: number;
  /** 今日习惯总数（默认 3） */
  totalHabits?: number;
};

export function generateSharePoster(options?: PosterOptions | string): string {
  const userName = typeof options === 'string' ? options : options?.userName;
  const title = typeof options === 'object' ? (options?.title ?? '') : '';
  const todayCompleted = typeof options === 'object' ? (options?.todayCompleted ?? 0) : 0;
  const totalHabits = typeof options === 'object' ? (options?.totalHabits ?? 3) : 3;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 背景：与 app bg-cream 一致，轻微渐变
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, colors.cream);
  bg.addColorStop(0.5, '#EEEFE8');
  bg.addColorStop(1, colors.peach + '30');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 装饰圆（app 常用 theme-sage / theme-peach 浅色）
  ctx.beginPath();
  ctx.arc(W * 0.88, H * 0.06, 100, 0, Math.PI * 2);
  ctx.fillStyle = colors.sage + '40';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W * 0.12, H * 0.18, 70, 0, Math.PI * 2);
  ctx.fillStyle = colors.peach + '50';
  ctx.fill();

  // 标题 SleepZen（app 主标题用 Playfair Display）
  ctx.fillStyle = colors.primary;
  ctx.font = `bold 52px ${fontSerif}`;
  ctx.textAlign = 'center';
  ctx.fillText('SleepZen', W / 2, H * 0.22);

  // 副标题
  ctx.font = `500 26px ${fontSans}`;
  ctx.fillStyle = colors.gray;
  ctx.fillText('睡眠助手', W / 2, H * 0.28);

  // 称号标签（与 app 徽章风格一致：圆角、theme 色）
  if (title.trim()) {
    const badgeY = H * 0.34;
    const badgeText = `称号 · ${title.trim()}`;
    ctx.font = `600 24px ${fontSans}`;
    const badgeW = Math.min(ctx.measureText(badgeText).width + 48, W * 0.6);
    const badgeX = (W - badgeW) / 2;
    const badgeH = 44;
    ctx.fillStyle = colors.purple + 'E6';
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY - badgeH / 2, badgeW, badgeH, 22);
    ctx.fill();
    ctx.fillStyle = colors.primary;
    ctx.fillText(badgeText, W / 2, badgeY + 6);
  }

  // 坚持打卡卡片（app 卡片圆角 2rem ≈ 32px）
  const cardY = H * (title.trim() ? 0.42 : 0.38);
  const cardH = 98;
  const cardW = W * 0.86;
  const cardX = (W - cardW) / 2;
  const radius = 32;
  ctx.fillStyle = colors.white;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, radius);
  ctx.fill();
  ctx.strokeStyle = colors.sage + '99';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = colors.primary;
  ctx.font = `bold 30px ${fontSans}`;
  ctx.fillText('坚持打卡', W / 2, cardY + 36);
  ctx.font = `500 24px ${fontSans}`;
  ctx.fillStyle = colors.gray;
  ctx.fillText(`今日已打卡 ${todayCompleted}/${totalHabits} 项晚间习惯`, W / 2, cardY + 72);

  // 标语
  ctx.font = `bold 32px ${fontSans}`;
  ctx.fillStyle = colors.primary;
  ctx.fillText('好睡眠，从今晚开始', W / 2, H * 0.56);

  // 功能点
  ctx.font = `500 22px ${fontSans}`;
  ctx.fillStyle = colors.gray;
  ctx.fillText('记录作息 · 打卡习惯 · 睡眠社区', W / 2, H * 0.62);

  // 邀请文案
  if (userName && userName.trim()) {
    ctx.font = `600 26px ${fontSans}`;
    ctx.fillStyle = colors.primary;
    ctx.fillText(`${userName.trim()} 邀请你一起养成好睡眠`, W / 2, H * 0.70);
  }

  // 底部提示
  ctx.font = `500 22px ${fontSans}`;
  ctx.fillStyle = colors.gray;
  ctx.fillText('长按保存图片，分享到朋友圈', W / 2, H * 0.92);

  // 底部 logo
  ctx.font = `600 18px ${fontSans}`;
  ctx.fillStyle = colors.gold;
  ctx.fillText('SleepZen', W / 2, H * 0.97);

  return canvas.toDataURL('image/png');
}
