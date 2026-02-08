import React from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function MiniPlayer({ showNav }: { showNav: boolean }) {
  const { currentTrack, isPlaying, categoryName, togglePlay } = usePlayer();

  const displayTitle = currentTrack?.title ?? '暴雨声';
  const displayCategory = categoryName || '白噪音';
  const coverUrl = currentTrack?.cover ?? 'https://picsum.photos/100/100?random=30';

  return (
    <div className={`absolute left-6 right-6 z-30 transition-all duration-500 ease-in-out ${showNav ? 'bottom-32' : 'bottom-6'}`}>
      <div className="w-full bg-white/90 backdrop-blur-md shadow-2xl rounded-full p-2 pr-6 flex items-center justify-between border border-gray-200 animate-slide-up">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-full bg-theme-sage overflow-hidden ${isPlaying ? 'animate-spin-slow' : ''}`}>
            <img src={coverUrl} className="w-full h-full object-cover opacity-80" alt="" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold text-gray-900 truncate max-w-[120px]">{displayTitle}</span>
            <span className="text-xs text-gray-500">{displayCategory}</span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button className="text-gray-400 hover:text-gray-600 transition-colors" aria-label="上一首">
            <SkipBack size={24} fill="currentColor" />
          </button>
          <button
            onClick={togglePlay}
            className="w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-md hover:scale-105 transition-transform active:scale-95"
            aria-label={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? (
              <Pause size={20} className="text-white" fill="currentColor" />
            ) : (
              <Play size={20} className="text-white ml-0.5" fill="currentColor" />
            )}
          </button>
          <button className="text-gray-400 hover:text-gray-600 transition-colors" aria-label="下一首">
            <SkipForward size={24} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
}
