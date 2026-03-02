import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameState } from '../constants';
import { cn, formatNumber } from '../lib/utils';

interface RockProps {
  state: GameState;
  onHit: (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => void;
}

export function Rock({ state, onHit }: RockProps) {
  const [isHit, setIsHit] = useState(false);

  const handleClick = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    setIsHit(true);
    setTimeout(() => setIsHit(false), 50);
    onHit(e);
  };

  return (
    <div className="relative group select-none">
      {/* Combo Bar */}
      <div className={cn(
        "absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-1.5 bg-white/5 rounded-full overflow-hidden transition-opacity duration-300",
        state.combo > 0 ? "opacity-100" : "opacity-0"
      )}>
        <motion.div 
          className="h-full bg-pink-500"
          initial={{ width: 0 }}
          animate={{ width: `${state.combo}%` }}
          transition={{ type: "tween", ease: "linear", duration: 0.1 }}
        />
      </div>

      {/* Rock Container */}
      <motion.div
        className={cn(
          "relative w-72 h-72 lg:w-[420px] lg:h-[420px] flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform touch-none",
          isHit ? "scale-95" : "scale-100"
        )}
        onPointerDown={handleClick}
        whileTap={{ scale: 0.95 }}
      >
        {/* Background Circle */}
        <div className={cn(
          "absolute inset-0 rounded-[4rem] border-2 shadow-2xl transition-colors duration-300",
          state.frenzy 
            ? "bg-pink-900/20 border-pink-500/50 shadow-[0_0_60px_rgba(236,72,153,0.3)]" 
            : "bg-stone-900/20 border-white/5 group-hover:bg-white/5"
        )} />

        {/* Frenzy Text */}
        <div className={cn(
          "absolute top-12 text-pink-500 font-bold italic tracking-tighter text-4xl transition-all duration-300 z-20 pointer-events-none",
          state.frenzy ? "opacity-100 scale-110" : "opacity-0 scale-50"
        )}>
          FRENZY
        </div>

        {/* Ore Name */}
        <div className="absolute top-8 text-[10px] uppercase tracking-[0.6em] text-white/30 font-bold pointer-events-none">
          {state.currentOre.name}
        </div>

        {/* The Rock Emoji/Visual */}
        <div className={cn(
          "text-[140px] lg:text-[180px] filter drop-shadow-[0_0_30px_rgba(0,0,0,0.5)] transition-all z-10 pointer-events-none",
          state.currentOre.color,
          isHit && "animate-shake"
        )}>
          {state.currentOre.emoji}
        </div>

        {/* Health Bar */}
        <div className="absolute bottom-12 left-12 right-12 h-2 bg-black/80 rounded-full overflow-hidden border border-white/10 pointer-events-none">
          <motion.div 
            className="h-full bg-gradient-to-r from-red-600 to-orange-400"
            initial={{ width: "100%" }}
            animate={{ width: `${(state.rockCurrentHealth / state.rockMaxHealth) * 100}%` }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        </div>
      </motion.div>
    </div>
  );
}
