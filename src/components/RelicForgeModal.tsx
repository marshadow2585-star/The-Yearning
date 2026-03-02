import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameState, RELICS, FUSION_RECIPES } from '../constants';
import { cn } from '../lib/utils';
import { X, Hammer, Flame, ArrowRight } from 'lucide-react';

interface RelicForgeModalProps {
  state: GameState;
  onClose: () => void;
  onSacrifice: (id: string) => void;
  onFuse: (id1: string, id2: string) => void;
}

export function RelicForgeModal({ state, onClose, onSacrifice, onFuse }: RelicForgeModalProps) {
  const [selectedRelics, setSelectedRelics] = useState<string[]>([]);

  const handleRelicClick = (relicId: string) => {
    if (selectedRelics.includes(relicId)) {
      setSelectedRelics(prev => prev.filter(id => id !== relicId));
    } else {
      if (selectedRelics.length < 2) {
        setSelectedRelics(prev => [...prev, relicId]);
      }
    }
  };

  const getFusionResult = () => {
    if (selectedRelics.length !== 2) return null;
    const [id1, id2] = selectedRelics;
    const recipe = FUSION_RECIPES.find(r => 
      (r.ingredients[0] === id1 && r.ingredients[1] === id2) ||
      (r.ingredients[0] === id2 && r.ingredients[1] === id1)
    );
    if (!recipe) return null;
    return RELICS.find(r => r.id === recipe.result);
  };

  const fusionResult = getFusionResult();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-black/90 border border-purple-500/30 rounded-[2rem] max-w-4xl w-full h-[80vh] flex flex-col shadow-[0_0_50px_rgba(168,85,247,0.1)] overflow-hidden relative"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-purple-900/10">
          <div>
            <h2 className="text-2xl font-bold text-purple-300 tracking-widest uppercase">Void Forge</h2>
            <p className="text-xs text-purple-500/70 uppercase tracking-wider">Fuse or Sacrifice Artifacts</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="text-white" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row h-full overflow-hidden">
          {/* Left: Inventory */}
          <div className="flex-1 p-6 overflow-y-auto border-r border-white/10 no-scrollbar">
            <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4">Your Relics</h3>
            <div className="grid grid-cols-2 gap-3">
              {state.relics.map((relicId, idx) => {
                const relic = RELICS.find(r => r.id === relicId);
                if (!relic) return null;
                const isSelected = selectedRelics.includes(relicId);
                // We need unique keys because user can have multiple of same relic? 
                // Currently logic prevents duplicates in damageRock, but let's assume unique for now.
                // Actually, the current logic in damageRock prevents duplicates: `!s.relics.includes(r.id)`.
                // So we don't need to worry about duplicates yet.
                
                return (
                  <button
                    key={relicId}
                    onClick={() => handleRelicClick(relicId)}
                    className={cn(
                      "p-3 rounded-xl border text-left transition-all relative overflow-hidden group",
                      isSelected 
                        ? "bg-purple-500/20 border-purple-500" 
                        : "bg-white/5 border-white/10 hover:bg-white/10"
                    )}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-2xl">{relic.emoji}</span>
                      <span className="text-[10px] font-mono text-gray-500">T{relic.tier}</span>
                    </div>
                    <div className="font-bold text-sm text-white mb-1">{relic.name}</div>
                    <div className="text-[10px] text-gray-400">{relic.description}</div>
                    
                    {/* Sacrifice Button (Only visible on hover if not selected for fusion) */}
                    {!isSelected && (
                      <div 
                        className="absolute inset-0 bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSacrifice(relicId);
                        }}
                      >
                        <div className="flex flex-col items-center gap-1 text-red-400">
                          <Flame size={20} />
                          <span className="text-[10px] font-bold uppercase">Sacrifice</span>
                          <span className="text-[10px] font-mono">+{relic.tier * 5} Essence</span>
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
              {state.relics.length === 0 && (
                <div className="col-span-2 text-center py-10 text-gray-600 text-sm italic">
                  No relics found in the void...
                </div>
              )}
            </div>
          </div>

          {/* Right: Fusion Area */}
          <div className="w-full md:w-80 p-6 bg-black/20 flex flex-col items-center justify-center relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.1),transparent)] pointer-events-none" />
            
            {/* Slots */}
            <div className="flex items-center gap-4 mb-8">
              {[0, 1].map(idx => {
                const relicId = selectedRelics[idx];
                const relic = relicId ? RELICS.find(r => r.id === relicId) : null;
                
                return (
                  <div key={idx} className="w-20 h-20 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center bg-white/5 relative">
                    {relic ? (
                      <div className="text-4xl animate-in zoom-in duration-200">{relic.emoji}</div>
                    ) : (
                      <div className="text-white/10 text-xs uppercase font-bold">Slot {idx + 1}</div>
                    )}
                    {relic && (
                      <button 
                        className="absolute -top-2 -right-2 bg-red-500 rounded-full p-0.5"
                        onClick={() => handleRelicClick(relic.id)}
                      >
                        <X size={12} className="text-white" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mb-8">
              <ArrowRight className={cn("text-white/20 rotate-90 md:rotate-0", fusionResult ? "text-purple-500 animate-pulse" : "")} size={32} />
            </div>

            {/* Result Preview */}
            <div className={cn(
              "w-full p-4 rounded-xl border mb-8 transition-all",
              fusionResult 
                ? "bg-purple-900/20 border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.2)]" 
                : "bg-white/5 border-white/5 opacity-50"
            )}>
              {fusionResult ? (
                <div className="text-center">
                  <div className="text-4xl mb-2">{fusionResult.emoji}</div>
                  <div className="font-bold text-purple-300">{fusionResult.name}</div>
                  <div className="text-xs text-purple-400/70 mb-2">Tier {fusionResult.tier} Relic</div>
                  <div className="text-xs text-gray-400">{fusionResult.description}</div>
                </div>
              ) : (
                <div className="text-center text-gray-600 text-xs uppercase tracking-widest py-4">
                  Unknown Combination
                </div>
              )}
            </div>

            {/* Action Button */}
            <button
              disabled={!fusionResult}
              onClick={() => {
                if (fusionResult) {
                  onFuse(selectedRelics[0], selectedRelics[1]);
                  setSelectedRelics([]);
                }
              }}
              className={cn(
                "w-full py-4 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all",
                fusionResult 
                  ? "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/50" 
                  : "bg-white/5 text-gray-600 cursor-not-allowed"
              )}
            >
              <Hammer size={16} />
              <span>Fuse Relics</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
