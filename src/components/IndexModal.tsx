import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameState, ORES, ZONES } from '../constants';
import { cn, formatNumber } from '../lib/utils';
import { X, Mountain, Map } from 'lucide-react';

interface IndexModalProps {
  state: GameState;
  onClose: () => void;
}

export function IndexModal({ state, onClose }: IndexModalProps) {
  const [activeTab, setActiveTab] = useState<'ores' | 'zones'>('ores');
  const allOres = Object.values(ORES).flat();

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'Common': return 'text-gray-400';
      case 'Uncommon': return 'text-green-400';
      case 'Rare': return 'text-blue-400';
      case 'Mythic': return 'text-purple-400';
      case 'Exotic': return 'text-pink-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-black/90 border border-white/10 rounded-[2rem] max-w-4xl w-full h-[80vh] flex flex-col shadow-2xl overflow-hidden relative"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-widest uppercase">Lithological Index</h2>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Catalog of Discovered Matter</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="text-white" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10">
          <button 
            onClick={() => setActiveTab('ores')}
            className={cn(
              "flex-1 py-4 text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 transition-colors",
              activeTab === 'ores' ? "bg-white/10 text-white" : "text-gray-500 hover:text-white hover:bg-white/5"
            )}
          >
            <Mountain size={14} />
            Ores & Minerals
          </button>
          <button 
            onClick={() => setActiveTab('zones')}
            className={cn(
              "flex-1 py-4 text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 transition-colors",
              activeTab === 'zones' ? "bg-white/10 text-white" : "text-gray-500 hover:text-white hover:bg-white/5"
            )}
          >
            <Map size={14} />
            Zones Visited
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === 'ores' ? (
              <motion.div 
                key="ores"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {allOres.map((ore) => {
                  const isDiscovered = (state.oresMined[ore.id] || 0) > 0;
                  const count = state.oresMined[ore.id] || 0;

                  return (
                    <div 
                      key={ore.id} 
                      className={cn(
                        "p-4 rounded-xl border flex items-center gap-4 transition-all",
                        isDiscovered 
                          ? "bg-white/5 border-white/10 hover:bg-white/10" 
                          : "bg-black/40 border-white/5 opacity-50"
                      )}
                    >
                      <div className={cn(
                        "text-4xl w-16 h-16 flex items-center justify-center rounded-lg bg-black/30",
                        isDiscovered ? "" : "grayscale blur-sm"
                      )}>
                        {isDiscovered ? ore.emoji : "?"}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        {isDiscovered ? (
                          <>
                            <div className="flex justify-between items-start">
                              <h3 className={cn("font-bold text-lg truncate", ore.color)}>{ore.name}</h3>
                              <span className="text-[10px] text-gray-500 font-mono bg-white/5 px-1.5 py-0.5 rounded">T{ore.tier}</span>
                            </div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className={cn("text-[10px] uppercase font-bold tracking-wider", getRarityColor(ore.rarity))}>
                                {ore.rarity}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-400 mt-2">
                              <div className="bg-black/20 px-2 py-1 rounded">
                                <span className="block text-gray-600 uppercase text-[8px]">Value</span>
                                <span className="font-mono text-white">{formatNumber(ore.value)}</span>
                              </div>
                              <div className="bg-black/20 px-2 py-1 rounded">
                                <span className="block text-gray-600 uppercase text-[8px]">Mined</span>
                                <span className="font-mono text-white">{formatNumber(count)}</span>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <div className="h-5 w-24 bg-white/10 rounded animate-pulse" />
                            <div className="h-3 w-16 bg-white/5 rounded" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div 
                key="zones"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-4"
              >
                {ZONES.map((zone) => {
                  const isVisited = state.zonesVisited.includes(zone.id);
                  
                  return (
                    <div 
                      key={zone.id}
                      className={cn(
                        "p-6 rounded-2xl border flex items-center gap-6 transition-all",
                        isVisited 
                          ? "bg-white/5 border-white/10" 
                          : "bg-black/40 border-white/5 opacity-50 grayscale"
                      )}
                    >
                      <div className={cn(
                        "w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold border-4",
                        isVisited ? "border-white/10 bg-black/30" : "border-white/5 bg-black/50"
                      )}>
                        {isVisited ? zone.name.charAt(0) : "?"}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className={cn("text-2xl font-bold", isVisited ? zone.color : "text-gray-600")}>
                            {isVisited ? zone.name : "Unknown Zone"}
                          </h3>
                          <span className="text-xs font-mono text-gray-500 bg-black/30 px-2 py-1 rounded">
                            {zone.depthStart}m+
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 mb-4">
                          {isVisited ? zone.description : "Reach deeper depths to discover this layer of reality."}
                        </p>
                        
                        {/* Ores in this zone */}
                        <div className="flex gap-2">
                          {ORES[zone.id].map(ore => {
                            const oreDiscovered = (state.oresMined[ore.id] || 0) > 0;
                            return (
                              <div 
                                key={ore.id}
                                className={cn(
                                  "w-8 h-8 rounded flex items-center justify-center text-lg bg-black/30 border border-white/5",
                                  !oreDiscovered && "opacity-30 grayscale"
                                )}
                                title={oreDiscovered ? ore.name : "???"}
                              >
                                {oreDiscovered ? ore.emoji : "?"}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
