/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import GameCanvas from './components/GameCanvas';
import MusicPlayer from './components/MusicPlayer';
import { GameState } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Music, Zap, User, Flame, Activity, ZapIcon } from 'lucide-react';
import { TRACKS } from './constants';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    isGameOver: false,
    isStarted: false,
  });

  const handleScoreUpdate = (score: number) => {
    setGameState(prev => ({ ...prev, score }));
  };

  const handleGameOver = () => {
    setGameState(prev => ({ 
      ...prev, 
      isGameOver: !prev.isGameOver,
      isStarted: prev.isGameOver ? true : prev.isStarted 
    }));
  };

  const startGame = () => {
    setGameState({
      score: 0,
      isGameOver: false,
      isStarted: true,
    });
  };

  return (
    <div className="relative h-screen w-screen bg-bg-brand text-text-brand flex flex-col overflow-hidden border-8 border-white">
      {/* Background Watermark */}
      <div className="fixed inset-0 pointer-events-none z-0 flex flex-col items-center justify-center opacity-[0.08] select-none">
        <div className="text-[12vw] font-black tracking-tighter leading-none text-primary-brand">
          ssi
        </div>
        <div className="text-[18vw] font-black -rotate-3 tracking-tighter leading-none">
          indeevar
        </div>
      </div>

      {/* Header */}
      <header className="h-[70px] bg-surface-brand flex items-center justify-between px-8 border-b border-border-brand shadow-brand z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-brand rounded-lg flex items-center justify-center text-white font-black italic">
            I
          </div>
          <h1 className="text-xl font-extrabold tracking-tighter uppercase text-primary-brand">indeevar</h1>
        </div>

        <div className="flex items-center gap-5">
          <div className="text-right">
            <div className="text-sm font-bold">Alex Morgan</div>
            <div className="text-[11px] text-text-light-brand uppercase font-semibold">Pro Cyclist</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-primary-brand">
            <User size={20} />
          </div>
        </div>
      </header>

      {/* Main Grid Area */}
      <div className="flex-1 grid grid-cols-[280px_1fr_240px] overflow-hidden">
        {/* Sidebar Left: Playlist */}
        <aside className="bg-surface-brand border-r border-border-brand p-6 overflow-y-auto">
          <div className="text-[12px] font-bold text-text-light-brand uppercase tracking-widest mb-6">Your Playlist</div>
          <div className="space-y-2">
            {TRACKS.map((track, i) => (
              <div 
                key={track.id}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-blue-50/50 cursor-pointer transition-colors group"
              >
                <div className="text-xs text-text-light-brand font-medium w-4">0{i+1}</div>
                <div className="flex-1">
                  <div className="text-sm font-semibold group-hover:text-primary-brand transition-colors">{track.title}</div>
                  <div className="text-[11px] text-text-light-brand">{track.artist}</div>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Game Area */}
        <main className="bg-[#E1ECF9] flex items-center justify-center p-8 relative">
           <AnimatePresence mode="wait">
            {!gameState.isStarted ? (
              <motion.div 
                key="intro"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-center z-10"
              >
                <h2 className="text-6xl font-black text-primary-brand mb-6 tracking-tighter">indeevar</h2>
                <button 
                  onClick={startGame}
                  className="px-10 py-4 bg-primary-brand text-white font-bold rounded-full hover:scale-105 transition-transform shadow-xl uppercase tracking-widest"
                >
                  Start Session
                </button>
              </motion.div>
            ) : (
              <motion.div 
                key="game"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full h-full flex items-center justify-center"
              >
                <GameCanvas 
                  onScoreUpdate={handleScoreUpdate}
                  isGameOver={gameState.isGameOver}
                  onGameOver={handleGameOver}
                  isStarted={gameState.isStarted}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Sidebar Right: Stats */}
        <aside className="bg-surface-brand border-l border-border-brand p-6 overflow-y-auto">
          <div className="text-[12px] font-bold text-text-light-brand uppercase tracking-widest mb-6">Session Stats</div>
          
          <div className="space-y-4">
            <div className="bg-[#F8FAFC] border border-border-brand p-4 rounded-2xl">
              <div className="text-[11px] text-text-light-brand uppercase font-bold mb-1 flex items-center gap-2">
                <Activity size={12} /> Heart Rate
              </div>
              <div className="text-lg font-bold">142 BPM</div>
            </div>
            
            <div className="bg-[#F8FAFC] border border-border-brand p-4 rounded-2xl">
              <div className="text-[11px] text-text-light-brand uppercase font-bold mb-1 flex items-center gap-2">
                <Music size={12} /> Rhythm Sync
              </div>
              <div className="text-lg font-bold">98%</div>
            </div>

            <div className="bg-[#F8FAFC] border border-border-brand p-4 rounded-2xl">
              <div className="text-[11px] text-text-light-brand uppercase font-bold mb-1 flex items-center gap-2">
                <Flame size={12} /> Calories
              </div>
              <div className="text-lg font-bold">384 kcal</div>
            </div>

            <div className="bg-[#F8FAFC] border border-border-brand p-4 rounded-2xl">
              <div className="text-[11px] text-text-light-brand uppercase font-bold mb-1 flex items-center gap-2">
                <ZapIcon size={12} /> Speed
              </div>
              <div className="text-lg font-bold">42.8 km/h</div>
            </div>
          </div>
        </aside>
      </div>

      <MusicPlayer />
    </div>
  );
}


