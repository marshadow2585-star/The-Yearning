import React from 'react';
import { motion } from 'framer-motion';
import { GameState } from '../constants';

interface DescentModalProps {
  state: GameState;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DescentModal({ state, onConfirm, onCancel }: DescentModalProps) {
  const pendingEssence = Math.floor(state.depth / 200);
  const pendingArcana = Math.floor(state.depth / 500);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-black/90 border-2 border-pink-900/40 p-8 md:p-12 rounded-[3rem] max-w-2xl w-full text-center shadow-[0_0_120px_rgba(219,39,119,0.2)] relative overflow-hidden"
      >
        {/* Background ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-pink-900/10 to-transparent pointer-events-none" />

        <h2 className="text-4xl md:text-5xl font-bold tracking-tighter text-white mb-2 italic relative z-10">THE ETERNAL DESCENT</h2>
        <p className="text-gray-500 text-sm mb-10 leading-relaxed uppercase tracking-widest relative z-10">
          Your body crumbles. Your soul survives.
        </p>

        <div className="flex gap-4 mb-10 relative z-10">
          <div className="flex-1 bg-white/5 p-6 rounded-3xl border border-white/5">
            <div className="text-[10px] uppercase tracking-widest text-pink-500 mb-2">Essence Gained</div>
            <div className="text-5xl font-bold text-white font-mono">{pendingEssence}</div>
          </div>
          <div className="flex-1 bg-white/5 p-6 rounded-3xl border border-white/5">
            <div className="text-[10px] uppercase tracking-widest text-purple-500 mb-2">Arcana Gained</div>
            <div className="text-5xl font-bold text-white font-mono">{pendingArcana}</div>
          </div>
        </div>

        <div className="flex flex-col gap-4 relative z-10">
          <button 
            onClick={onConfirm}
            className="w-full py-5 bg-white text-black rounded-2xl font-bold text-lg uppercase tracking-widest hover:bg-pink-500 hover:text-white transition-all shadow-xl hover:shadow-pink-500/20"
          >
            SURRENDER TO THE DEPTHS
          </button>
          <button 
            onClick={onCancel}
            className="w-full py-3 text-gray-500 hover:text-white text-xs uppercase tracking-widest transition-colors"
          >
            STAY A LITTLE LONGER
          </button>
        </div>
      </motion.div>
    </div>
  );
}
