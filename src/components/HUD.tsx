import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameState } from '../constants';
import { formatNumber } from '../lib/utils';
import { ArrowDown } from 'lucide-react';

interface HUDProps {
  state: GameState;
  onDescendClick: () => void;
}

export function HUD({ state, onDescendClick }: HUDProps) {
  const [zoneName, setZoneName] = useState('Crust');

  useEffect(() => {
    if (state.depth > 2500) setZoneName('Singularity');
    else if (state.depth > 1200) setZoneName('Void');
    else if (state.depth > 500) setZoneName('Molten Core');
    else if (state.depth > 150) setZoneName('Mantle');
    else setZoneName('Crust');
  }, [state.depth]);

  const canDescend = state.depth >= 1000; // Threshold for descent

  return (
    <header className="fixed top-0 w-full z-50 flex justify-center p-4 pointer-events-none">
      <div className="glass bg-white/5 backdrop-blur-md max-w-6xl w-full rounded-2xl flex items-center justify-between px-6 py-3 shadow-2xl border border-white/10 pointer-events-auto">
        
        {/* Left: Title & Zone */}
        <div className="flex items-center gap-6">
          <div>
            <h1 className="text-xl font-bold tracking-tighter text-white">THE YEARNING</h1>
            <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-medium">Zone: The {zoneName}</p>
          </div>
          <div className="h-8 w-px bg-white/10 hidden sm:block"></div>
          
          {/* Wealth */}
          <div className="flex flex-col">
            <span className="text-xl font-bold text-yellow-500 font-mono">{formatNumber(state.wealth)}</span>
            <span className="text-[9px] uppercase tracking-widest text-gray-500">Wealth</span>
          </div>
        </div>

        {/* Right: Resources & Depth */}
        <div className="flex items-center gap-6 sm:gap-10">
          {/* Arcana (Hidden until unlocked) */}
          {(state.descentCount > 0 || state.arcana > 0) && (
            <div className="hidden sm:flex flex-col items-center">
              <span className="text-lg font-bold text-purple-400 font-mono">{formatNumber(state.arcana)}</span>
              <span className="text-[8px] uppercase tracking-widest text-purple-500 font-bold">Arcana</span>
            </div>
          )}

          {/* Essence */}
          <div className="flex flex-col items-end">
            <span className="text-xl font-bold text-pink-500 font-mono">{formatNumber(state.essence)}</span>
            <span className="text-[9px] uppercase tracking-widest text-gray-500 font-medium">Essence</span>
          </div>

          {/* Depth */}
          <div className="flex flex-col items-end">
            <span className="text-xl font-bold text-blue-400 font-mono">{state.depth}m</span>
            <span className="text-[9px] uppercase tracking-widest text-gray-500 font-medium">Depth</span>
          </div>

          {/* Descend Button */}
          <AnimatePresence>
            {canDescend && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={onDescendClick}
                className="flex items-center gap-2 bg-pink-600 hover:bg-pink-500 text-white text-[10px] font-bold px-4 py-2 rounded-full cursor-pointer shadow-lg shadow-pink-900/40 animate-pulse"
              >
                <span>DESCEND</span>
                <ArrowDown size={12} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
