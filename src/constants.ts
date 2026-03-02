export type OreType = {
  id: string; // Unique ID for tracking
  name: string;
  value: number;
  color: string;
  emoji: string;
  chance: number;
  hpMultiplier: number;
  tier: number; // 1-5 based on zone
  rarity: string; // Common, Uncommon, Rare, Mythic, Exotic
};

export type RelicType = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  tier: number;
  effect: (state: GameState) => void;
};

export type FusionRecipe = {
  ingredients: [string, string];
  result: string;
};

export type GameState = {
  wealth: number;
  depth: number;
  essence: number;
  arcana: number;
  descentCount: number;
  totalWealthEarned: number;
  
  // Stats
  clickPower: number;
  autoPower: number;
  luck: number;
  
  // Rock State
  rockMaxHealth: number;
  rockCurrentHealth: number;
  currentOre: OreType;
  
  // Systems
  combo: number;
  frenzy: boolean;
  
  // Inventory
  relics: string[];
  discoveries: string[];
  zonesVisited: string[];
  oresMined: Record<string, number>; // ore.id -> count
  
  // Upgrades
  upgrades: Record<string, number>; // id -> level
  essenceUpgrades: Record<string, number>; // id -> level
};

export const INITIAL_STATE: GameState = {
  wealth: 0,
  depth: 0,
  essence: 0,
  arcana: 0,
  descentCount: 0,
  totalWealthEarned: 0,
  clickPower: 1,
  autoPower: 0,
  luck: 1,
  rockMaxHealth: 10,
  rockCurrentHealth: 10,
  currentOre: { id: 'stone', name: 'Stone', value: 1, color: 'text-stone-500', emoji: '🪨', chance: 100, hpMultiplier: 1, tier: 1, rarity: 'Common' },
  combo: 0,
  frenzy: false,
  relics: [],
  discoveries: [],
  zonesVisited: ['crust'],
  oresMined: {},
  upgrades: {
    pickaxe: 1,
    spirit: 0,
    lantern: 1,
  },
  essenceUpgrades: {
    power: 0,
    auto: 0,
    luck: 0,
  }
};

export const ZONES = [
  { id: 'crust', name: 'The Crust', depthStart: 0, color: 'text-stone-500', description: 'The surface layer.' },
  { id: 'mantle', name: 'The Mantle', depthStart: 150, color: 'text-orange-600', description: 'Molten rock and intense heat.' },
  { id: 'molten', name: 'Molten Core', depthStart: 500, color: 'text-red-600', description: 'The burning heart of the world.' },
  { id: 'void', name: 'The Void', depthStart: 1200, color: 'text-indigo-500', description: 'Where light ceases to exist.' },
  { id: 'singularity', name: 'Singularity', depthStart: 2500, color: 'text-purple-500', description: 'Infinite density.' },
];

export const ORES: Record<string, OreType[]> = {
  crust: [
    { id: 'stone', name: 'Stone', value: 1, color: 'text-stone-500', emoji: '🪨', chance: 100, hpMultiplier: 1, tier: 1, rarity: 'Common' },
    { id: 'coal', name: 'Coal', value: 8, color: 'text-gray-600', emoji: '⬛', chance: 40, hpMultiplier: 1.5, tier: 1, rarity: 'Uncommon' },
    { id: 'copper', name: 'Copper', value: 15, color: 'text-orange-700', emoji: '🥉', chance: 20, hpMultiplier: 2, tier: 1, rarity: 'Rare' },
  ],
  mantle: [
    { id: 'iron', name: 'Iron', value: 25, color: 'text-slate-400', emoji: '🔩', chance: 100, hpMultiplier: 3, tier: 2, rarity: 'Common' },
    { id: 'gold', name: 'Gold', value: 60, color: 'text-yellow-400', emoji: '👑', chance: 30, hpMultiplier: 4, tier: 2, rarity: 'Uncommon' },
    { id: 'magma_gem', name: 'Magma Gem', value: 120, color: 'text-red-500', emoji: '🔥', chance: 15, hpMultiplier: 6, tier: 2, rarity: 'Rare' },
  ],
  molten: [
    { id: 'obsidian', name: 'Obsidian', value: 200, color: 'text-purple-900', emoji: '⚫', chance: 100, hpMultiplier: 8, tier: 3, rarity: 'Common' },
    { id: 'sulfur', name: 'Sulfur', value: 450, color: 'text-yellow-600', emoji: '🌋', chance: 40, hpMultiplier: 10, tier: 3, rarity: 'Uncommon' },
    { id: 'pyrite', name: 'Pyrite', value: 1200, color: 'text-yellow-200', emoji: '✨', chance: 10, hpMultiplier: 15, tier: 3, rarity: 'Rare' },
  ],
  void: [
    { id: 'void_stone', name: 'Void Stone', value: 5000, color: 'text-indigo-900', emoji: '🌑', chance: 100, hpMultiplier: 25, tier: 4, rarity: 'Common' },
    { id: 'aether_shard', name: 'Aether Shard', value: 8000, color: 'text-indigo-400', emoji: '🌀', chance: 30, hpMultiplier: 35, tier: 4, rarity: 'Rare' },
    { id: 'night_eye', name: 'Night Eye', value: 35000, color: 'text-purple-600', emoji: '👁️', chance: 5, hpMultiplier: 50, tier: 4, rarity: 'Mythic' },
  ],
  singularity: [
    { id: 'neutronium', name: 'Neutronium', value: 80000, color: 'text-gray-200', emoji: '⚛️', chance: 100, hpMultiplier: 100, tier: 5, rarity: 'Common' },
    { id: 'chronos', name: 'Chronos', value: 150000, color: 'text-white', emoji: '⏳', chance: 20, hpMultiplier: 150, tier: 5, rarity: 'Mythic' },
    { id: 'the_core', name: 'The Core', value: 2000000, color: 'text-pink-400', emoji: '🧠', chance: 1, hpMultiplier: 500, tier: 5, rarity: 'Exotic' },
  ]
};

export const UPGRADES = {
  pickaxe: { name: "Mining Tool", baseCost: 15, costMultiplier: 2.1, icon: "⛏️", desc: "Increases click power" },
  spirit: { name: "Spirit Labor", baseCost: 100, costMultiplier: 2.1, icon: "👻", desc: "Increases auto mining" },
  lantern: { name: "Abyssal Light", baseCost: 50, costMultiplier: 2.6, icon: "🏮", desc: "Increases luck" },
};

export const ESSENCE_UPGRADES = {
  power: { name: "Eternal Edge", baseCost: 1, costMultiplier: 3, icon: "🔱", desc: "+50% Permanent Power" },
  auto: { name: "Wraith Army", baseCost: 2, costMultiplier: 3, icon: "💀", desc: "+25% Permanent Auto" },
  luck: { name: "Star Sight", baseCost: 5, costMultiplier: 3, icon: "🧿", desc: "+20% Permanent Luck" },
};

export const RELICS: RelicType[] = [
  // Tier 1 (Base)
  { id: 'heart', name: 'Petrified Heart', emoji: '🖤', description: 'Yield +25%', tier: 1, effect: () => {} },
  { id: 'eye', name: 'Ancient Eye', emoji: '👁️', description: 'Fortune +1.0', tier: 1, effect: () => {} },
  { id: 'claw', name: 'Cave Claw', emoji: '🦴', description: 'Power +20', tier: 1, effect: () => {} },
  { id: 'echo', name: 'The Echo', emoji: '🐚', description: 'Auto Speed +15%', tier: 1, effect: () => {} },
  { id: 'shard', name: 'Glass Shard', emoji: '🧊', description: 'Crit Chance +10%', tier: 1, effect: () => {} },
  { id: 'veil', name: 'Silent Veil', emoji: '🎭', description: 'Frenzy Duration +2s', tier: 1, effect: () => {} },
  
  // Tier 2 (Fused)
  { id: 'blood_talon', name: 'Blood Talon', emoji: '🩸', description: 'Power +50, Yield +40%', tier: 2, effect: () => {} },
  { id: 'crystal_eye', name: 'Crystal Eye', emoji: '🔮', description: 'Fortune +2.0, Crit +15%', tier: 2, effect: () => {} },
  { id: 'spirit_shroud', name: 'Spirit Shroud', emoji: '👻', description: 'Auto +30%, Frenzy +4s', tier: 2, effect: () => {} },
  { id: 'void_heart', name: 'Void Heart', emoji: '🕳️', description: 'Yield +60%, Fortune +1.5', tier: 2, effect: () => {} },
];

export const FUSION_RECIPES: FusionRecipe[] = [
  { ingredients: ['heart', 'claw'], result: 'blood_talon' },
  { ingredients: ['eye', 'shard'], result: 'crystal_eye' },
  { ingredients: ['echo', 'veil'], result: 'spirit_shroud' },
  { ingredients: ['heart', 'eye'], result: 'void_heart' },
];
