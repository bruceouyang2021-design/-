/**
 * 白噪音、冥想、ASMR 音源
 * - 白噪音/ASMR 部分来自 Orange Free Sounds (CC 许可)
 * - 冥想背景乐来自 SoundHelix (CC BY)
 * 若遇跨域或链接失效，可将 MP3 放到 public/sounds/ 下，并把对应 track 的 url 改为 /sounds/文件名.mp3
 */
export type SoundTrack = {
  id: string;
  title: string;
  duration: string; // 显示用，如 "10:00"
  durationSeconds?: number;
  url: string;
  cover?: string;
};

export type SoundCategory = {
  id: 'white_noise' | 'meditation' | 'asmr';
  name: string;
  subtitle: string;
  tracks: SoundTrack[];
};

export const SOUND_CATEGORIES: SoundCategory[] = [
  {
    id: 'white_noise',
    name: '白噪音',
    subtitle: '雨声, 海浪, 风声',
    tracks: [
      {
        id: 'rain',
        title: '暴雨声',
        duration: '60:00',
        durationSeconds: 3600,
        url: 'https://www.orangefreesounds.com/wp-content/uploads/2016/10/Rain-white-noise.mp3',
        cover: 'https://picsum.photos/200/200?random=rain',
      },
      {
        id: 'ocean',
        title: '海浪声',
        duration: '60:00',
        durationSeconds: 3600,
        url: 'https://www.orangefreesounds.com/wp-content/uploads/2022/02/Relaxing-white-noise-ocean-waves.mp3',
        cover: 'https://picsum.photos/200/200?random=ocean',
      },
      {
        id: 'wind',
        title: '风声',
        duration: '45:00',
        durationSeconds: 2700,
        url: 'https://www.orangefreesounds.com/wp-content/uploads/2018/07/Strong-wind-white-noise.mp3',
        cover: 'https://picsum.photos/200/200?random=wind',
      },
      {
        id: 'forest',
        title: '森林鸟鸣',
        duration: '30:00',
        durationSeconds: 1800,
        url: 'https://www.orangefreesounds.com/wp-content/uploads/2021/09/Birds-chirping-in-the-forest-ambience.mp3',
        cover: 'https://picsum.photos/200/200?random=forest',
      },
      {
        id: 'fire',
        title: '篝火声',
        duration: '45:00',
        durationSeconds: 2700,
        url: 'https://www.orangefreesounds.com/wp-content/uploads/2022/08/Crackling-fireplace-sound-effect.mp3',
        cover: 'https://picsum.photos/200/200?random=fire',
      },
    ],
  },
  {
    id: 'meditation',
    name: '冥想',
    subtitle: '引导式, 呼吸练习',
    tracks: [
      {
        id: 'body-scan',
        title: '身体扫描',
        duration: '10:00',
        durationSeconds: 600,
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        cover: 'https://picsum.photos/200/200?random=med1',
      },
      {
        id: 'release-anxiety',
        title: '释放焦虑',
        duration: '20:00',
        durationSeconds: 1200,
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        cover: 'https://picsum.photos/200/200?random=med2',
      },
      {
        id: 'calm-piano',
        title: '平静钢琴',
        duration: '15:00',
        durationSeconds: 900,
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
        cover: 'https://picsum.photos/200/200?random=med3',
      },
      {
        id: 'deep-sleep',
        title: '深度睡眠',
        duration: '45:00',
        durationSeconds: 2700,
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        cover: 'https://picsum.photos/200/200?random=med4',
      },
    ],
  },
  {
    id: 'asmr',
    name: 'ASMR',
    subtitle: '轻语, 敲击声',
    tracks: [
      {
        id: 'whisper-story',
        title: '轻声细语故事',
        duration: '15:00',
        durationSeconds: 900,
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
        cover: 'https://picsum.photos/200/200?random=asmr1',
      },
      {
        id: 'keyboard-typing',
        title: '键盘敲击',
        duration: '20:00',
        durationSeconds: 1200,
        url: 'https://www.orangefreesounds.com/wp-content/uploads/2022/01/Keyboard-typing-sound-effect.mp3',
        cover: 'https://picsum.photos/200/200?random=asmr2',
      },
      {
        id: 'page-turn',
        title: '翻书声',
        duration: '10:00',
        durationSeconds: 600,
        url: 'https://www.orangefreesounds.com/wp-content/uploads/2018/04/Pages-turning-book-sound-effect.mp3',
        cover: 'https://picsum.photos/200/200?random=asmr3',
      },
      {
        id: 'soft-rain',
        title: '细雨轻语',
        duration: '30:00',
        durationSeconds: 1800,
        url: 'https://www.orangefreesounds.com/wp-content/uploads/2017/12/Light-rain-on-roof.mp3',
        cover: 'https://picsum.photos/200/200?random=asmr4',
      },
    ],
  },
];

export function getTrackById(id: string): SoundTrack | undefined {
  for (const cat of SOUND_CATEGORIES) {
    const t = cat.tracks.find((x) => x.id === id);
    if (t) return t;
  }
  return undefined;
}

export function getCategoryByTrackId(trackId: string): SoundCategory | undefined {
  return SOUND_CATEGORIES.find((c) => c.tracks.some((t) => t.id === trackId));
}
