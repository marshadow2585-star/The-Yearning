import { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, INITIAL_STATE, ORES, RELICS, UPGRADES, ESSENCE_UPGRADES, FUSION_RECIPES } from '../constants';

export function useGameState() {
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('the-yearning-save-v2');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migration: Ensure oresMined exists
      if (!parsed.oresMined) parsed.oresMined = {};
      if (!parsed.zonesVisited) parsed.zonesVisited = ['crust'];
      return { ...INITIAL_STATE, ...parsed };
    }
    return INITIAL_STATE;
  });

  const stateRef = useRef(state);
  const lastAutoMineRef = useRef(Date.now());
  const comboDecayRef = useRef(Date.now());

  // Keep ref in sync for the loop
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Save loop
  useEffect(() => {
    const interval = setInterval(() => {
      localStorage.setItem('the-yearning-save-v2', JSON.stringify(stateRef.current));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Recalculate derived stats
  const getStats = useCallback(() => {
    const s = stateRef.current;
    
    // Click Power
    let clickPower = 1;
    for(let i=1; i<s.upgrades.pickaxe; i++) clickPower = Math.ceil(clickPower * 2.2) + 5;
    clickPower *= (1 + (s.essenceUpgrades.power * 0.5));
    
    // Auto Power
    let autoPower = 0;
    for(let i=0; i<s.upgrades.spirit; i++) autoPower += ((i+1) * 2.5);
    autoPower *= (1 + (s.essenceUpgrades.auto * 0.25));

    // Luck
    let luck = 1;
    for(let i=1; i<s.upgrades.lantern; i++) luck += 0.9;
    luck *= (1 + (s.essenceUpgrades.luck * 0.2));

    // Relic Bonuses
    s.relics.forEach(rId => {
      if (rId === 'claw') clickPower += 20;
      if (rId === 'blood_talon') clickPower += 50;
      
      if (rId === 'echo') autoPower *= 1.25;
      if (rId === 'spirit_shroud') autoPower *= 1.30;
      
      if (rId === 'eye') luck += 1.0;
      if (rId === 'crystal_eye') luck += 2.0;
      if (rId === 'void_heart') luck += 1.5;
    });

    return { clickPower, autoPower, luck };
  }, []);

  const spawnRock = useCallback(() => {
    const s = stateRef.current;
    const stats = getStats();
    
    const newDepth = s.depth + Math.floor(Math.random() * 12) + 4;
    
    let zone = 'crust';
    if (newDepth > 2500) zone = 'singularity';
    else if (newDepth > 1200) zone = 'void';
    else if (newDepth > 500) zone = 'molten';
    else if (newDepth > 150) zone = 'mantle';

    const pool = ORES[zone];
    const roll = Math.random() * 100 / stats.luck;
    let ore = pool[0];
    for (let i = pool.length - 1; i >= 0; i--) {
      if (roll <= pool[i].chance) {
        ore = pool[i];
        break;
      }
    }

    const maxHp = (20 + (newDepth * 2) + (ore.value * 0.05)) * ore.hpMultiplier * (1 + (s.essence * 0.04));

    setState(prev => ({
      ...prev,
      depth: newDepth,
      currentOre: ore,
      rockMaxHealth: maxHp,
      rockCurrentHealth: maxHp,
      zonesVisited: prev.zonesVisited.includes(zone) ? prev.zonesVisited : [...prev.zonesVisited, zone]
    }));
  }, [getStats]);

  const damageRock = useCallback((amount: number, isAuto: boolean = false) => {
    const s = stateRef.current;
    let damage = amount;
    
    if (s.frenzy) damage *= 3.5;
    
    // Crit logic
    let isCrit = false;
    let critChance = 0.12;
    if (s.relics.includes('shard')) critChance += 0.10;
    if (s.relics.includes('crystal_eye')) critChance += 0.15;

    if (s.frenzy && !isAuto && Math.random() < critChance) {
      damage *= 10;
      isCrit = true;
    }

    let newHp = s.rockCurrentHealth - damage;
    let rockBroken = false;
    let earned = 0;

    if (newHp <= 0) {
      rockBroken = true;
      let mult = (1 + (s.essence * 0.05));
      if (s.relics.includes('heart')) mult *= 1.25;
      if (s.relics.includes('blood_talon')) mult *= 1.40;
      if (s.relics.includes('void_heart')) mult *= 1.60;

      earned = Math.floor(s.currentOre.value * mult);
      
      // Relic drop chance
      if (s.currentOre.value > 100 && Math.random() < 0.06) {
        // Only drop Tier 1 relics
        const tier1Relics = RELICS.filter(r => r.tier === 1);
        const availableRelics = tier1Relics.filter(r => !s.relics.includes(r.id));
        
        if (availableRelics.length > 0) {
          const r = availableRelics[Math.floor(Math.random() * availableRelics.length)];
          setState(prev => ({ ...prev, relics: [...prev.relics, r.id] }));
        }
      }
    }

    setState(prev => {
      let next = { ...prev };
      
      if (!isAuto) {
        next.combo = Math.min(100, prev.combo + 8);
        if (next.combo >= 100 && !prev.frenzy) {
          next.frenzy = true;
        }
      }

      if (rockBroken) {
        next.wealth += earned;
        next.totalWealthEarned += earned;
        
        // Update Ores Mined Index
        const oreId = prev.currentOre.id;
        next.oresMined = {
          ...prev.oresMined,
          [oreId]: (prev.oresMined[oreId] || 0) + 1
        };

      } else {
        next.rockCurrentHealth = newHp;
      }
      return next;
    });

    if (rockBroken) {
      spawnRock();
    }

    return { rockBroken, earned, isCrit, damage };
  }, [spawnRock]);

  // Game Loop
  useEffect(() => {
    const loop = setInterval(() => {
      const now = Date.now();
      const stats = getStats();
      
      // Auto Mine
      if (now - lastAutoMineRef.current >= 1000) {
        if (stats.autoPower > 0) {
          damageRock(stats.autoPower, true);
        }
        lastAutoMineRef.current = now;
      }

      // Combo Decay
      if (now - comboDecayRef.current >= 100) {
        setState(prev => {
          if (prev.combo > 0) {
            let decay = prev.frenzy ? 1.5 : 2.5;
            if (prev.relics.includes('veil')) decay *= 0.8;
            if (prev.relics.includes('spirit_shroud')) decay *= 0.7;

            const newCombo = Math.max(0, prev.combo - decay);
            return {
              ...prev,
              combo: newCombo,
              frenzy: newCombo <= 0 ? false : prev.frenzy
            };
          }
          return prev;
        });
        comboDecayRef.current = now;
      }

    }, 100);

    return () => clearInterval(loop);
  }, [damageRock, getStats]);

  const buyUpgrade = (id: string) => {
    const s = stateRef.current;
    const u = UPGRADES[id as keyof typeof UPGRADES];
    const level = s.upgrades[id] || 0;
    
    // Calculate cost
    const scaling = id === 'lantern' ? 2.6 : 2.1;
    const offset = id === 'spirit' ? 0 : 1;
    const cost = Math.floor(u.baseCost * Math.pow(scaling, level - offset));

    if (s.wealth >= cost) {
      setState(prev => ({
        ...prev,
        wealth: prev.wealth - cost,
        upgrades: { ...prev.upgrades, [id]: level + 1 }
      }));
      return true;
    }
    return false;
  };

  const buyEssenceUpgrade = (id: string) => {
    const s = stateRef.current;
    const u = ESSENCE_UPGRADES[id as keyof typeof ESSENCE_UPGRADES];
    const level = s.essenceUpgrades[id] || 0;
    const cost = Math.floor(u.baseCost * Math.pow(3, level));

    if (s.essence >= cost) {
      setState(prev => ({
        ...prev,
        essence: prev.essence - cost,
        essenceUpgrades: { ...prev.essenceUpgrades, [id]: level + 1 }
      }));
      return true;
    }
    return false;
  };

  const descend = () => {
    const s = stateRef.current;
    const essenceGain = Math.floor(s.depth / 200);
    const arcanaGain = Math.floor(s.depth / 500);

    setState(prev => ({
      ...INITIAL_STATE,
      essence: prev.essence + essenceGain,
      arcana: prev.arcana + arcanaGain,
      descentCount: prev.descentCount + 1,
      relics: prev.relics, // Keep relics
      zonesVisited: prev.zonesVisited, // Keep zones
      discoveries: prev.discoveries, 
      oresMined: prev.oresMined, // Keep index
      essenceUpgrades: prev.essenceUpgrades, 
      upgrades: { pickaxe: 1, spirit: 0, lantern: 1 }
    }));
    
    setTimeout(spawnRock, 0);
  };

  const performRitual = (type: 'manifest' | 'purify') => {
    const s = stateRef.current;
    if (type === 'manifest') {
      if (s.arcana >= 5) {
        setState(prev => ({ ...prev, arcana: prev.arcana - 5 }));
        let ticks = 20;
        const stats = getStats();
        const itv = setInterval(() => {
          damageRock(stats.clickPower * 0.5, true);
          ticks--;
          if (ticks <= 0) clearInterval(itv);
        }, 500);
        return true;
      }
    } else if (type === 'purify') {
      if (s.arcana >= 12) {
        const gain = Math.floor(s.depth * 50);
        setState(prev => ({ ...prev, arcana: prev.arcana - 12, wealth: prev.wealth + gain }));
        return true;
      }
    }
    return false;
  };

  const sacrificeRelic = (relicId: string) => {
    const s = stateRef.current;
    if (s.descentCount < 3) return false;
    if (!s.relics.includes(relicId)) return false;

    const relic = RELICS.find(r => r.id === relicId);
    const essenceGain = relic ? relic.tier * 5 : 5;

    setState(prev => ({
      ...prev,
      relics: prev.relics.filter(id => id !== relicId),
      essence: prev.essence + essenceGain
    }));
    return true;
  };

  const fuseRelics = (id1: string, id2: string) => {
    const s = stateRef.current;
    if (s.descentCount < 3) return false;
    if (!s.relics.includes(id1) || !s.relics.includes(id2)) return false;

    const recipe = FUSION_RECIPES.find(r => 
      (r.ingredients[0] === id1 && r.ingredients[1] === id2) ||
      (r.ingredients[0] === id2 && r.ingredients[1] === id1)
    );

    if (recipe) {
      setState(prev => ({
        ...prev,
        relics: [...prev.relics.filter(id => id !== id1 && id !== id2), recipe.result]
      }));
      return true;
    }
    return false;
  };

  return {
    state,
    stats: getStats(),
    damageRock,
    buyUpgrade,
    buyEssenceUpgrade,
    descend,
    performRitual,
    spawnRock,
    sacrificeRelic,
    fuseRelics
  };
}
