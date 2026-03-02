import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameState, UPGRADES, ESSENCE_UPGRADES } from '../constants';
import { cn, formatNumber } from '../lib/utils';
import { Pickaxe, Ghost, Flame, Zap, Skull, Eye } from 'lucide-react';

interface ShopProps {
  state: GameState;
  buyUpgrade: (id: string) => boolean;
  buyEssenceUpgrade: (id: string) => boolean;
}

export function Shop({ state, buyUpgrade, buyEssenceUpgrade }: ShopProps) {
  const [activeTab, setActiveTab] = useState<'tools' | 'essence'>('tools');

  const getUpgradeCost = (id: string, type: 'normal' | 'essence') => {
    if (type === 'normal') {
      const u = UPGRADES[id as keyof typeof UPGRADES];
      const level = state.upgrades[id] || 0;
      const scaling = id === 'lantern' ? 2.6 : 2.1;
      const offset = id === 'spirit' ? 0 : 1;
      return Math.floor(u.baseCost * Math.pow(scaling, level - offset));
    } else {
      const u = ESSENCE_UPGRADES[id as keyof typeof ESSENCE_UPGRADES];
      const level = state.essenceUpgrades[id] || 0;
      return Math.floor(u.baseCost * Math.pow(3, level));
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 pb-6 bg-black/40 backdrop-blur-xl border-t border-white/10 z-40">
      <div className="max-w-6xl mx-auto flex flex-col gap-4">
        <div className="flex gap-8 border-b border-white/5 pb-2">
          <button 
            onClick={() => setActiveTab('tools')}
            className={cn(
              "text-xs uppercase tracking-[0.2em] font-bold py-2 border-b-2 transition-all",
              activeTab === 'tools' ? "border-white text-white" : "border-transparent text-gray-500 hover:text-white"
            )}
          >
            Mining Tools
          </button>
          {state.descentCount >= 1 && (
            <button 
              onClick={() => setActiveTab('essence')}
              className={cn(
                "text-xs uppercase tracking-[0.2em] font-bold py-2 border-b-2 transition-all",
                activeTab === 'essence' ? "border-pink-500 text-pink-400" : "border-transparent text-gray-500 hover:text-pink-400"
              )}
            >
              Essence Shop
            </button>
          )}
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          <AnimatePresence mode="wait">
            {activeTab === 'tools' ? (
              <motion.div 
                key="tools"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex gap-4 min-w-full"
              >
                {Object.entries(UPGRADES).map(([id, u]) => {
                  const cost = getUpgradeCost(id, 'normal');
                  const canAfford = state.wealth >= cost;
                  const level = state.upgrades[id] || 0;
                  
                  return (
                    <button
                      key={id}
                      onClick={() => buyUpgrade(id)}
                      disabled={!canAfford}
                      className={cn(
                        "flex items-center gap-4 min-w-[280px] p-4 rounded-2xl border transition-all text-left group",
                        canAfford 
                          ? "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 hover:-translate-y-1" 
                          : "bg-white/5 border-white/5 opacity-50 cursor-not-allowed grayscale"
                      )}
                    >
                      <div className="text-3xl p-3 bg-black/20 rounded-xl group-hover:scale-110 transition-transform">
                        {u.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-0.5">
                          <span className="text-sm font-bold text-white">{u.name}</span>
                          <span className="text-[10px] text-gray-500 font-mono">LV {level}</span>
                        </div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-2">{u.desc}</div>
                        <div className="flex justify-between items-center">
                          <span className={cn("font-bold font-mono", canAfford ? "text-yellow-500" : "text-red-500")}>
                            {formatNumber(cost)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div 
                key="essence"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex gap-4 min-w-full"
              >
                {Object.entries(ESSENCE_UPGRADES).map(([id, u]) => {
                  const cost = getUpgradeCost(id, 'essence');
                  const canAfford = state.essence >= cost;
                  const level = state.essenceUpgrades[id] || 0;
                  
                  return (
                    <button
                      key={id}
                      onClick={() => buyEssenceUpgrade(id)}
                      disabled={!canAfford}
                      className={cn(
                        "flex items-center gap-4 min-w-[280px] p-4 rounded-2xl border transition-all text-left group",
                        canAfford 
                          ? "bg-pink-900/10 border-pink-500/20 hover:bg-pink-900/20 hover:border-pink-500/40 hover:-translate-y-1" 
                          : "bg-white/5 border-white/5 opacity-50 cursor-not-allowed grayscale"
                      )}
                    >
                      <div className="text-3xl p-3 bg-black/20 rounded-xl group-hover:scale-110 transition-transform">
                        {u.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-0.5">
                          <span className="text-sm font-bold text-pink-300">{u.name}</span>
                          <span className="text-[10px] text-pink-700 font-mono">LV {level}</span>
                        </div>
                        <div className="text-[10px] text-pink-500/70 uppercase tracking-widest mb-2">{u.desc}</div>
                        <div className="flex justify-between items-center">
                          <span className={cn("font-bold font-mono", canAfford ? "text-pink-500" : "text-red-500")}>
                            {formatNumber(cost)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
