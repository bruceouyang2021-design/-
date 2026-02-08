import React, { createContext, useContext, useRef, useState, useCallback } from 'react';
import type { SoundTrack } from '../lib/sounds';
import { getCategoryByTrackId } from '../lib/sounds';

type PlayerContextType = {
  currentTrack: SoundTrack | null;
  isPlaying: boolean;
  categoryName: string;
  playTrack: (track: SoundTrack) => void;
  togglePlay: () => void;
  stop: () => void;
};

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<SoundTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const categoryName = currentTrack ? (getCategoryByTrackId(currentTrack.id)?.name ?? '') : '';

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.addEventListener('ended', () => setIsPlaying(false));
      audioRef.current.addEventListener('error', () => setIsPlaying(false));
    }
    return audioRef.current;
  }, []);

  const playTrack = useCallback(
    (track: SoundTrack) => {
      const audio = ensureAudio();
      if (currentTrack?.id === track.id) {
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
        } else {
          audio.play().catch(() => {});
          setIsPlaying(true);
        }
        return;
      }
      audio.src = track.url;
      audio.load();
      audio.play().catch(() => {});
      setCurrentTrack(track);
      setIsPlaying(true);
    },
    [currentTrack?.id, isPlaying, ensureAudio]
  );

  const togglePlay = useCallback(() => {
    if (!currentTrack) return;
    const audio = ensureAudio();
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => {});
      setIsPlaying(true);
    }
  }, [currentTrack, isPlaying, ensureAudio]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
    }
    setCurrentTrack(null);
    setIsPlaying(false);
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        categoryName,
        playTrack,
        togglePlay,
        stop,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (ctx === undefined) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
