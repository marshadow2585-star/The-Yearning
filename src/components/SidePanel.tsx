import React, { useState } from 'react';
import { GameState, RELICS } from '../constants';
import { Hammer, ChevronDown, ChevronUp, BarChart2, BookOpen } from 'lucide-react';
import { cn, formatNumber } from '../lib/utils';

interface SidePanelProps {
  state: GameState;
  stats: { clickPower: number, autoPower: number, luck: number };
  performRitual: (type: 'manifest' | 'purify') => boolean;
  onOpenForge: () => void;
  onOpenIndex: () => void;
}

export function SidePanel({ state, stats, performRitual, onOpenForge, onOpenIndex }: SidePanelProps) {
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const hasRelics = state.relics.length > 0;
  const hasRituals = state.descentCount > 0;

  return (
    <aside className="w-full lg:w-72 flex flex-col gap-4 pointer-events-auto z-30">
      
      {/* Stats Dropdown */}
      <div className="glass bg-white/5 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden transition-all duration-300">
        <button 
          onClick={() => setIsStatsOpen(!isStatsOpen)}
          className="w-full p-4 flex justify-between items-center bg-white/5 hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-2">
            <BarChart2 size={16} className="text-blue-400" />
            <span className="text-xs uppercase tracking-widest font-bold text-white">Mining Stats</span>
          </div>
          {isStatsOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        
        <div className={cn(
          "transition-all duration-300 ease-in-out overflow-hidden",
          isStatsOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        )}>
          <div className="p-4 space-y-3 border-t border-white/5 bg-black/20">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">Click Power</span>
              <span className="text-sm font-mono font-bold text-white">{formatNumber(stats.clickPower)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">Auto Power</span>
              <span className="text-sm font-mono font-bold text-white">{formatNumber(stats.autoPower)}/s</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">Fortune</span>
              <span className="text-sm font-mono font-bold text-yellow-400">{stats.luck.toFixed(1)}x</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">Crit Chance</span>
              <span className="text-sm font-mono font-bold text-red-400">
                {(12 + (state.relics.includes('shard') ? 10 : 0) + (state.relics.includes('crystal_eye') ? 15 : 0))}%
              </span>
            </div>
            {state.essence > 0 && (
              <div className="pt-2 mt-2 border-t border-white/5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-pink-400 uppercase tracking-wider">Essence Bonus</span>
                  <span className="text-sm font-mono font-bold text-pink-400">+{(state.essence * 5).toFixed(0)}%</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Index Dropdown */}
      <div className="glass bg-white/5 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden transition-all duration-300">
        <button 
          onClick={() => setIsIndexOpen(!isIndexOpen)}
          className="w-full p-4 flex justify-between items-center bg-white/5 hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-green-400" />
            <span className="text-xs uppercase tracking-widest font-bold text-white">Compendium</span>
          </div>
          {isIndexOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        
        <div className={cn(
          "transition-all duration-300 ease-in-out overflow-hidden",
          isIndexOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
        )}>
          <div className="p-4 border-t border-white/5 bg-black/20">
            <p className="text-[10px] text-gray-400 mb-3 leading-relaxed">
              View your collection of discovered ores, minerals, and visited zones.
            </p>
            <button 
              onClick={onOpenIndex}
              className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-[10px] uppercase tracking-widest text-white transition-colors flex items-center justify-center gap-2"
            >
              <BookOpen size={12} />
              Open Index
            </button>
          </div>
        </div>
      </div>

      {/* Relics Panel */}
      {hasRelics && (
        <div className="glass bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-5 min-h-[150px]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] uppercase tracking-widest text-pink-500 font-bold">Ancient Relics</span>
            {state.descentCount >= 3 && (
              <button 
                onClick={onOpenForge}
                className="text-[9px] uppercase tracking-widest bg-purple-500/20 hover:bg-purple-500/40 text-purple-300 px-2 py-1 rounded border border-purple-500/30 flex items-center gap-1 transition-colors"
              >
                <Hammer size={10} />
                Forge
              </button>
            )}
          </div>
          <div className="space-y-2 max-h-[250px] overflow-y-auto no-scrollbar">
            {state.relics.map((relicId, i) => {
              const relic = RELICS.find(r => r.id === relicId);
              if (!relic) return null;
              return (
                <div key={`${relicId}-${i}`} className="flex items-center gap-3 p-3 bg-black/20 rounded-lg border border-white/5">
                  <span className="text-xl filter drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">{relic.emoji}</span>
                  <div className="flex flex-col">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-white">{relic.name}</span>
                      <span className="text-[8px] text-gray-500 font-mono">T{relic.tier}</span>
                    </div>
                    <span className="text-[8px] text-gray-500 uppercase">{relic.description}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Rituals Panel */}
      {hasRituals && (
        <div className="glass bg-purple-900/10 backdrop-blur-md border border-purple-500/20 rounded-xl p-5 animate-pulse-slow">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] uppercase tracking-widest text-purple-400 font-bold">The Black Altar</span>
          </div>
          <div className="space-y-2">
            <button 
              onClick={() => performRitual('manifest')}
              className="w-full text-left p-2 bg-purple-900/20 hover:bg-purple-900/40 rounded border border-purple-500/10 transition-colors group"
            >
              <div className="flex justify-between">
                <div className="text-[10px] text-purple-300 font-bold group-hover:text-white">Manifest Echo</div>
                <div className="text-[10px] text-purple-500 font-mono">5 ARC</div>
              </div>
              <div className="text-[8px] text-purple-500/70 uppercase">Spawn a temporary spirit miner</div>
            </button>
            <button 
              onClick={() => performRitual('purify')}
              className="w-full text-left p-2 bg-purple-900/20 hover:bg-purple-900/40 rounded border border-purple-500/10 transition-colors group"
            >
              <div className="flex justify-between">
                <div className="text-[10px] text-purple-300 font-bold group-hover:text-white">Wealth Transmute</div>
                <div className="text-[10px] text-purple-500 font-mono">12 ARC</div>
              </div>
              <div className="text-[8px] text-purple-500/70 uppercase">Instantly gain 15% of depth wealth</div>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
