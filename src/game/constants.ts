import type {
  HeroClassConfig,
  HeroClassId,
  PetConfig,
  PetId,
  StatUpgradeConfig,
  UpgradeStatId,
  WeaponRarity,
} from './types';

export const TILE_HALF_W = 36;
export const TILE_HALF_H = 18;
export const WALL_HEIGHT = 38;
export const PILLAR_HEIGHT = 44;

export const MAX_FLOORS = 3;
export const MAX_PARTICLES = 650;
export const MAX_ATTACK_TOKENS = 14;
export const MAX_STAT_UPGRADE_LEVEL = 25;

export const STAT_UPGRADE_CONFIGS: Record<UpgradeStatId, StatUpgradeConfig> = {
  hp: {
    id: 'hp',
    name: '生命值',
    subLabel: 'Max HP',
    gainPerLevel: 25,
    unit: 'HP',
    baseCost: 30,
    costStep: 25,
    color: '#ef4444',
  },
  mana: {
    id: 'mana',
    name: '蓝值',
    subLabel: 'Max Mana',
    gainPerLevel: 15,
    unit: 'MP',
    baseCost: 25,
    costStep: 20,
    color: '#3b82f6',
  },
  manaRegen: {
    id: 'manaRegen',
    name: '回复蓝值',
    subLabel: 'Mana Regen',
    gainPerLevel: 1.0,
    unit: 'MP/s',
    baseCost: 35,
    costStep: 30,
    color: '#38bdf8',
  },
  hpRegen: {
    id: 'hpRegen',
    name: '回复血值',
    subLabel: 'HP Regen',
    gainPerLevel: 1.0,
    unit: 'HP/s',
    baseCost: 35,
    costStep: 30,
    color: '#22c55e',
  },
};

export const STAT_UPGRADE_LIST: StatUpgradeConfig[] = [
  STAT_UPGRADE_CONFIGS.hp,
  STAT_UPGRADE_CONFIGS.mana,
  STAT_UPGRADE_CONFIGS.manaRegen,
  STAT_UPGRADE_CONFIGS.hpRegen,
];

export const RARITY_COLORS: Record<WeaponRarity, string> = {
  common: '#cbd5e1',
  rare: '#38bdf8',
  epic: '#c084fc',
  legendary: '#fbbf24',
};

export const RARITY_LABELS: Record<WeaponRarity, string> = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

export const HERO_CLASSES: Record<HeroClassId, HeroClassConfig> = {
  berserker: {
    id: 'berserker',
    name: 'Berserker',
    cnName: '狂战士',
    role: '高血高防 · 控场推图',
    summary: '高生命与护甲减伤，重击眩晕击退推图；法力上限与回蓝偏低',
    skillName: 'Whirlwind Slam',
    skillManaCost: 45,
    unlockCost: 0,
    maxHp: 215,
    defense: 30,
    maxMana: 60,
    manaRegen: 2.0,
    hpRegen: 1.5,
    speed: 4.4,
    attackDamage: 34,
    attackRange: 2.25,
    attackCooldown: 0.34,
    attackArc: Math.PI * 0.9,
    isRanged: false,
    dashCooldown: 1.1,
    primaryColor: '#64748b',
    accentColor: '#fbbf24',
    capeColor: '#78350f',
    weapons: [
      { id: 'b_common', name: 'Iron Waraxe', rarity: 'common', damageBonus: 0, rangeBonus: 0, speedMult: 1, color: '#cbd5e1' },
      { id: 'b_rare', name: 'Cobalt Crusher', rarity: 'rare', damageBonus: 14, rangeBonus: 0.25, speedMult: 1.1, color: '#38bdf8' },
      { id: 'b_epic', name: 'Bloodmoon Cleaver', rarity: 'epic', damageBonus: 30, rangeBonus: 0.45, speedMult: 1.2, color: '#c084fc' },
      { id: 'b_legendary', name: 'Dinglepus Doomaxe', rarity: 'legendary', damageBonus: 55, rangeBonus: 0.7, speedMult: 1.35, color: '#fbbf24' },
    ],
  },
  ranger: {
    id: 'ranger',
    name: 'Ranger',
    cnName: '游侠',
    role: '高输出 · 走位风筝',
    summary: '超高攻速穿透输出与极快移速闪避；生命、防御与回蓝偏弱',
    skillName: 'Gale Volley',
    skillManaCost: 40,
    unlockCost: 120,
    maxHp: 110,
    defense: 5,
    maxMana: 75,
    manaRegen: 2.3,
    hpRegen: 0.8,
    speed: 5.75,
    attackDamage: 35,
    attackRange: 10.2,
    attackCooldown: 0.21,
    attackArc: 0,
    isRanged: true,
    dashCooldown: 0.68,
    primaryColor: '#15803d',
    accentColor: '#fde68a',
    capeColor: '#14532d',
    weapons: [
      { id: 'r_common', name: 'Ashwood Bow', rarity: 'common', damageBonus: 0, rangeBonus: 0, speedMult: 1, color: '#cbd5e1' },
      { id: 'r_rare', name: 'Falcon Recurve', rarity: 'rare', damageBonus: 14, rangeBonus: 1.2, speedMult: 1.15, color: '#38bdf8' },
      { id: 'r_epic', name: 'Shadowhorn Longbow', rarity: 'epic', damageBonus: 28, rangeBonus: 2.0, speedMult: 1.25, color: '#c084fc' },
      { id: 'r_legendary', name: 'Starfall Windbow', rarity: 'legendary', damageBonus: 52, rangeBonus: 3.0, speedMult: 1.4, color: '#fbbf24' },
    ],
  },
  sorcerer: {
    id: 'sorcerer',
    name: 'Sorcerer',
    cnName: '法师',
    role: '范围AoE · 控场卷轴',
    summary: '普攻带范围爆裂与减速，大招冰陨控场护盾；血量、回蓝与机动较低',
    skillName: 'Frost Scroll Nova',
    skillManaCost: 50,
    unlockCost: 160,
    maxHp: 100,
    defense: 6,
    maxMana: 135,
    manaRegen: 2.2,
    hpRegen: 0.8,
    speed: 3.95,
    attackDamage: 32,
    attackRange: 9.0,
    attackCooldown: 0.3,
    attackArc: 0,
    isRanged: true,
    dashCooldown: 1.25,
    primaryColor: '#7e22ce',
    accentColor: '#fbbf24',
    capeColor: '#4c1d95',
    weapons: [
      { id: 's_common', name: 'Arcane Rod', rarity: 'common', damageBonus: 0, rangeBonus: 0, speedMult: 1, color: '#cbd5e1' },
      { id: 's_rare', name: 'Sapphire Conduit', rarity: 'rare', damageBonus: 15, rangeBonus: 1.0, speedMult: 1.12, color: '#38bdf8' },
      { id: 's_epic', name: 'Astral Spire Staff', rarity: 'epic', damageBonus: 30, rangeBonus: 1.8, speedMult: 1.22, color: '#c084fc' },
      { id: 's_legendary', name: 'Sunfire Archstaff', rarity: 'legendary', damageBonus: 56, rangeBonus: 2.5, speedMult: 1.35, color: '#fbbf24' },
    ],
  },
  battle_chef: {
    id: 'battle_chef',
    name: 'Battle Chef',
    cnName: '战斗厨师',
    role: '治疗增益 · 均衡近战',
    summary: '兼顾近战斩击、回血回蓝光环与狂宴增益，续航能力极强',
    skillName: 'Battle Feast',
    skillManaCost: 40,
    unlockCost: 180,
    maxHp: 175,
    defense: 18,
    maxMana: 105,
    manaRegen: 6.5,
    hpRegen: 4.5,
    speed: 4.85,
    attackDamage: 30,
    attackRange: 2.25,
    attackCooldown: 0.27,
    attackArc: Math.PI * 0.88,
    isRanged: false,
    dashCooldown: 0.92,
    primaryColor: '#16a34a',
    accentColor: '#f8fafc',
    capeColor: '#14532d',
    weapons: [
      { id: 'bc_common', name: 'Iron Butcher Cleaver', rarity: 'common', damageBonus: 0, rangeBonus: 0, speedMult: 1, color: '#cbd5e1' },
      { id: 'bc_rare', name: 'Royal Meat Grinder', rarity: 'rare', damageBonus: 14, rangeBonus: 0.25, speedMult: 1.12, color: '#38bdf8' },
      { id: 'bc_epic', name: 'Jade Wok-Cleaver', rarity: 'epic', damageBonus: 28, rangeBonus: 0.45, speedMult: 1.24, color: '#c084fc' },
      { id: 'bc_legendary', name: 'Grand Feast Chopper', rarity: 'legendary', damageBonus: 54, rangeBonus: 0.65, speedMult: 1.38, color: '#fbbf24' },
    ],
  },
};

export const HERO_LIST: HeroClassConfig[] = [
  HERO_CLASSES.berserker,
  HERO_CLASSES.ranger,
  HERO_CLASSES.sorcerer,
  HERO_CLASSES.battle_chef,
];

export const PET_CONFIGS: Record<PetId, PetConfig> = {
  none: {
    id: 'none',
    name: 'No Pet',
    role: 'Solo Run',
    unlockCost: 0,
    speed: 0,
    damage: 0,
    attackCooldown: 1,
    isRanged: false,
    knockback: 0,
    primaryColor: '#64748b',
    accentColor: '#94a3b8',
  },
  wolf: {
    id: 'wolf',
    name: 'Timber Wolf',
    role: 'Swift Fang Chaser',
    unlockCost: 0,
    speed: 6.2,
    damage: 26,
    attackCooldown: 0.55,
    isRanged: false,
    knockback: 3.5,
    primaryColor: '#94a3b8',
    accentColor: '#e2e8f0',
  },
  rhino: {
    id: 'rhino',
    name: 'Iron Rhino',
    role: 'Heavy Horn Charge',
    unlockCost: 160,
    speed: 5.2,
    damage: 54,
    attackCooldown: 0.9,
    isRanged: false,
    knockback: 9.5,
    primaryColor: '#78716c',
    accentColor: '#fde68a',
  },
  dragon: {
    id: 'dragon',
    name: 'Ember Dragon',
    role: 'Ranged Firebreath',
    unlockCost: 280,
    speed: 5.8,
    damage: 42,
    attackCooldown: 0.72,
    isRanged: true,
    knockback: 4.5,
    primaryColor: '#ef4444',
    accentColor: '#fbbf24',
  },
};

export const PET_LIST: PetConfig[] = [
  PET_CONFIGS.wolf,
  PET_CONFIGS.rhino,
  PET_CONFIGS.dragon,
];

export interface FloorPalette {
  name: string;
  floorLight: string;
  floorDark: string;
  floorStroke: string;
  wallTop: string;
  wallLeft: string;
  wallRight: string;
  ambientGlow: string;
  fogBg: string;
}

export const FLOOR_PALETTES: Record<number, FloorPalette> = {
  1: {
    name: 'Forsaken Wasteland Roads',
    floorLight: '#856c47',
    floorDark: '#7a623f',
    floorStroke: '#665031',
    wallTop: '#908672',
    wallLeft: '#706856',
    wallRight: '#544e3f',
    ambientGlow: 'rgba(245, 158, 11, 0.16)',
    fogBg: '#1c0b0a',
  },
  2: {
    name: 'Bloodsand Ruins',
    floorLight: '#7c6242',
    floorDark: '#70583a',
    floorStroke: '#59442c',
    wallTop: '#877d6b',
    wallLeft: '#685f50',
    wallRight: '#4d463a',
    ambientGlow: 'rgba(249, 115, 22, 0.16)',
    fogBg: '#1f0b0b',
  },
  3: {
    name: "Dinglepus's War Citadel",
    floorLight: '#785a40',
    floorDark: '#6c5038',
    floorStroke: '#543c29',
    wallTop: '#7d6e61',
    wallLeft: '#5f5247',
    wallRight: '#463b33',
    ambientGlow: 'rgba(239, 68, 68, 0.18)',
    fogBg: '#210909',
  },
};
