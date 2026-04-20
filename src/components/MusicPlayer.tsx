import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TRACKS } from '../constants';

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  return (
    <footer className="h-[100px] bg-surface-brand border-t border-border-brand grid grid-cols-1 md:grid-cols-[1fr_1.5fr_1fr] items-center px-8 z-50">
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={skipForward}
      />

      {/* Track Info */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-bg-brand rounded-lg overflow-hidden flex-shrink-0">
          <AnimatePresence mode="wait">
            <motion.img 
              key={currentTrack.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              src={currentTrack.cover} 
              alt={currentTrack.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </AnimatePresence>
        </div>
        <div className="hidden sm:block">
          <div className="text-sm font-bold text-text-brand">{currentTrack.title}</div>
          <div className="text-xs text-text-light-brand">{currentTrack.artist}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-6">
        <button onClick={skipBackward} className="w-11 h-11 rounded-full bg-blue-50 text-primary-brand flex items-center justify-center hover:bg-blue-100 transition-colors">
          <SkipBack size={20} fill="currentColor" />
        </button>
        <button 
          onClick={togglePlay}
          className="w-14 h-14 rounded-full bg-primary-brand flex items-center justify-center text-white shadow-lg hover:brightness-110 transition-all active:scale-95"
        >
          {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-1" />}
        </button>
        <button onClick={skipForward} className="w-11 h-11 rounded-full bg-blue-50 text-primary-brand flex items-center justify-center hover:bg-blue-100 transition-colors">
          <SkipForward size={20} fill="currentColor" />
        </button>
      </div>

      {/* Progress & Extra */}
      <div className="hidden md:flex items-center justify-end gap-3">
        <Volume2 size={20} className="text-text-light-brand" />
        <div className="w-[100px] h-1.5 bg-bg-brand rounded-full overflow-hidden">
          <div className="h-full bg-primary-brand" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </footer>
  );
}

