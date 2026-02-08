import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Play, Pause, Heart } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { SOUND_CATEGORIES } from '../lib/sounds';

export default function SoundsPage() {
  const navigate = useNavigate();
  const { currentTrack, isPlaying, playTrack } = usePlayer();

  const totalTracks = SOUND_CATEGORIES.reduce((s, c) => s + c.tracks.length, 0);

  return (
    <div className="px-5 pt-4 pb-8 bg-bg-warm min-h-screen">
      <div className="flex items-center justify-between mb-8 animate-slide-down">
        <div className="flex space-x-3">
          <button className="bg-primary text-white px-6 py-3 rounded-full text-sm font-medium shadow-lg transition-transform active:scale-95">
            音频库
          </button>
          <button onClick={() => navigate(-1)} className="bg-transparent border border-gray-300 text-gray-600 px-6 py-3 rounded-full text-sm font-medium hover:bg-gray-100 transition-colors">
            返回
          </button>
        </div>
        <button className="w-12 h-12 flex items-center justify-center bg-gray-200 rounded-full hover:bg-gray-300 transition-colors">
          <Search size={24} className="text-gray-700" />
        </button>
      </div>

      <div className="mb-8 animate-slide-up delay-100">
        <div className="flex justify-between items-end mb-2">
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1">为您推荐</p>
            <h1 className="text-6xl font-bold leading-none tracking-tight text-gray-800">
              深度<br />睡眠
            </h1>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">曲目数</p>
            <p className="text-xl font-medium text-gray-800">{totalTracks}</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-4 animate-slide-up delay-150">
        <h2 className="text-lg font-bold text-gray-800">音频分类</h2>
        <button className="text-sm font-medium bg-gray-100 px-3 py-1 rounded-full text-gray-600 hover:bg-gray-200 transition-colors">查看全部</button>
      </div>

      <div className="space-y-4 pb-24">
        {SOUND_CATEGORIES.map((category, catIndex) => (
          <div
            key={category.id}
            className={`rounded-[2rem] p-6 relative overflow-hidden animate-slide-up hover:shadow-lg transition-all ${
              category.id === 'white_noise' ? 'bg-theme-sage' : category.id === 'meditation' ? 'bg-theme-peach' : 'bg-theme-purple'
            }`}
            style={{ animationDelay: `${200 + catIndex * 100}ms` }}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className={`text-2xl font-bold mb-1 ${category.id === 'white_noise' ? 'text-teal-900' : category.id === 'meditation' ? 'text-amber-900' : 'text-purple-900'}`}>
                  {category.name}
                </h3>
                <p className={`text-sm font-medium opacity-80 ${category.id === 'white_noise' ? 'text-teal-800' : category.id === 'meditation' ? 'text-amber-800' : 'text-purple-800'}`}>
                  {category.subtitle}
                </p>
              </div>
              {category.id === 'meditation' && (
                <button className="w-8 h-8 rounded-full bg-amber-900/10 flex items-center justify-center hover:bg-amber-900/20 transition-colors">
                  <Heart size={16} className="text-amber-900" />
                </button>
              )}
              {category.id === 'asmr' && (
                <div className="bg-white/40 rounded-xl px-3 py-1">
                  <span className="text-xs font-bold text-purple-900">最新</span>
                </div>
              )}
            </div>

            {category.id === 'white_noise' ? (
              <div className="flex justify-between items-end">
                <div>
                  <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${category.tracks.some((t) => t.id === currentTrack?.id) ? 'text-teal-950' : 'text-teal-900/60'}`}>
                    正在播放
                  </p>
                  <p className="text-lg font-semibold text-teal-950">
                    {currentTrack && category.tracks.some((t) => t.id === currentTrack.id) ? currentTrack.title : category.tracks[0].title}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {category.tracks.slice(0, 3).map((track) => {
                    const active = currentTrack?.id === track.id && isPlaying;
                    return (
                      <button
                        key={track.id}
                        onClick={() => playTrack(track)}
                        className={`w-12 h-10 rounded-full flex items-center justify-center transition-colors ${
                          active ? 'bg-teal-900 text-white' : 'bg-teal-900/20 text-teal-950 hover:bg-teal-900/30'
                        }`}
                        title={track.title}
                      >
                        {active ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                      </button>
                    );
                  })}
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-900/60 mb-1">总曲目</p>
                  <p className="text-lg font-semibold text-teal-950">{category.tracks.length}</p>
                </div>
              </div>
            ) : (
              <div className={category.id === 'asmr' ? 'space-y-3' : 'grid grid-cols-2 gap-4'}>
                {category.tracks.map((track) => {
                  const active = currentTrack?.id === track.id && isPlaying;
                  const textCls = category.id === 'meditation' ? 'text-amber-900' : 'text-purple-900';
                  const bgCls = category.id === 'meditation' ? 'bg-amber-900/10 hover:bg-amber-900/15' : 'bg-purple-900/10 hover:bg-purple-900/15';
                  return (
                    <button
                      key={track.id}
                      onClick={() => playTrack(track)}
                      className={`rounded-2xl p-3 flex items-center justify-between transition-colors cursor-pointer ${bgCls} ${category.id === 'asmr' ? 'flex-1 w-full' : ''}`}
                    >
                      <div>
                        <p className={`text-xs font-medium opacity-60 ${textCls}`}>{track.duration}</p>
                        <p className={`text-sm font-bold ${textCls}`}>{track.title}</p>
                      </div>
                      {active ? (
                        <Pause size={18} className={`opacity-60 ${textCls}`} fill="currentColor" />
                      ) : (
                        <Play size={18} className={`opacity-60 ${textCls}`} fill="currentColor" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
