import React, { useState, useEffect } from 'react';
import { useGameState } from './hooks/useGameState';
import { Rock } from './components/Rock';
import { Shop } from './components/Shop';
import { HUD } from './components/HUD';
import { SidePanel } from './components/SidePanel';
import { DescentModal } from './components/DescentModal';
import { IndexModal } from './components/IndexModal';
import { RelicForgeModal } from './components/RelicForgeModal';
import { cn, formatNumber } from './lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

// Floating Text Component
const FloatingText = ({ x, y, text, color }: { x: number, y: number, text: string, color: string }) => {
  return (
    <motion.div
      initial={{ opacity: 1, y: 0, scale: 0.8 }}
      animate={{ opacity: 0, y: -100, scale: 1.5 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className={cn("fixed font-bold text-4xl pointer-events-none z-50 font-mono text-shadow", color)}
      style={{ left: x, top: y }}
    >
      {text}
    </motion.div>
  );
};

export default function App() {
  const { state, stats, damageRock, buyUpgrade, buyEssenceUpgrade, descend, performRitual, spawnRock, sacrificeRelic, fuseRelics } = useGameState();
  const [floatingTexts, setFloatingTexts] = useState<{id: number, x: number, y: number, text: string, color: string}[]>([]);
  const [showDescentModal, setShowDescentModal] = useState(false);
  const [showIndexModal, setShowIndexModal] = useState(false);
  const [showForgeModal, setShowForgeModal] = useState(false);
  
  // Initialize game on mount if needed (spawn first rock)
  useEffect(() => {
    if (state.rockCurrentHealth <= 0 && state.depth === 0) {
      spawnRock();
    }
  }, []);

  const handleRockHit = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    // Calculate click position for floating text
    const clientX = (e as React.MouseEvent).clientX;
    const clientY = (e as React.MouseEvent).clientY;

    // Add randomness to position
    const x = clientX + (Math.random() * 60 - 30);
    const y = clientY - 50;

    const { earned, isCrit, damage } = damageRock(stats.clickPower);

    // Floating Text Logic
    let text = `-${formatNumber(damage)}`;
    let color = "text-white";

    if (isCrit) {
      text = "CRIT!";
      color = "text-pink-500 scale-150";
      addFloatingText(x, y - 40, text, color);
    } else if (earned > 0) {
      text = `+${formatNumber(earned)}`;
      color = state.currentOre.color;
      addFloatingText(x, y, text, color);
    }
  };

  const addFloatingText = (x: number, y: number, text: string, color: string) => {
    const id = Date.now() + Math.random();
    setFloatingTexts(prev => [...prev, { id, x, y, text, color }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(ft => ft.id !== id));
    }, 1000);
  };

  // Determine background based on zone
  const getZoneClass = () => {
    if (state.depth > 2500) return 'bg-zone-singularity';
    if (state.depth > 1200) return 'bg-zone-void';
    if (state.depth > 500) return 'bg-zone-molten';
    if (state.depth > 150) return 'bg-zone-mantle';
    return 'bg-zone-crust';
  };

  return (
    <div className={cn("h-screen w-full flex flex-col items-center justify-center transition-colors duration-1000", getZoneClass())}>
      <HUD state={state} onDescendClick={() => setShowDescentModal(true)} />

      <main className="relative w-full max-w-7xl flex flex-col lg:flex-row items-center justify-center gap-12 p-8 pt-24 pb-48">
        
        {/* Left Stats Panel (Desktop) */}
        <aside className="hidden xl:flex flex-col gap-4 w-60 pointer-events-none">
          <div className="glass bg-white/5 backdrop-blur-md rounded-xl p-5 space-y-4 border border-white/10 pointer-events-auto">
            <div className="space-y-1">
              <div className="text-[10px] uppercase tracking-widest text-gray-500">Mining Force</div>
              <div className="flex justify-between items-end"><span className="text-sm text-gray-400">Power</span><span className="text-white font-bold font-mono">{formatNumber(stats.clickPower)}</span></div>
              <div className="flex justify-between items-end"><span className="text-sm text-gray-400">Auto</span><span className="text-white font-bold font-mono">{formatNumber(stats.autoPower)}/s</span></div>
              <div className="flex justify-between items-end"><span className="text-sm text-gray-400">Fortune</span><span className="text-white font-bold font-mono">{stats.luck.toFixed(1)}x</span></div>
            </div>
            
            <button 
              onClick={() => setShowIndexModal(true)}
              className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-[10px] uppercase tracking-widest text-gray-400 hover:text-white transition-colors"
            >
              View Index
            </button>

            {(state.essence > 0 || state.descentCount > 0) && (
              <>
                <div className="h-px bg-white/5"></div>
                <div className="space-y-1">
                  <div className="text-[10px] uppercase tracking-widest text-pink-500">Soul Remnants</div>
                  <div className="text-[10px] text-pink-300/70 space-y-0.5">
                    <div>Remnants: x{(1 + (state.essence * 0.05)).toFixed(2)}</div>
                    <div>Arcane Boost: +{(state.arcana * 2)}% Power</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Center Rock */}
        <Rock state={state} onHit={handleRockHit} />

        {/* Right Panel (Relics/Rituals) */}
        <SidePanel 
          state={state} 
          stats={stats}
          performRitual={performRitual} 
          onOpenForge={() => setShowForgeModal(true)}
          onOpenIndex={() => setShowIndexModal(true)}
        />

      </main>

      <Shop state={state} buyUpgrade={buyUpgrade} buyEssenceUpgrade={buyEssenceUpgrade} />

      {/* Floating Texts Layer */}
      {floatingTexts.map(ft => (
        <FloatingText key={ft.id} {...ft} />
      ))}

      {/* Modals */}
      <AnimatePresence>
        {showDescentModal && (
          <DescentModal 
            state={state} 
            onConfirm={() => { descend(); setShowDescentModal(false); }} 
            onCancel={() => setShowDescentModal(false)} 
          />
        )}
        {showIndexModal && (
          <IndexModal 
            state={state} 
            onClose={() => setShowIndexModal(false)} 
          />
        )}
        {showForgeModal && (
          <RelicForgeModal 
            state={state} 
            onClose={() => setShowForgeModal(false)} 
            onSacrifice={sacrificeRelic}
            onFuse={fuseRelics}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
