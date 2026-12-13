import { HERO_CLASSES, MAX_STAT_UPGRADE_LEVEL, PET_CONFIGS, STAT_UPGRADE_CONFIGS } from './constants';
import type { HeroClassId, PersistentProgress, PetId, UpgradeLevels, UpgradeStatId } from './types';

const STORAGE_KEY = 'dungeon_rampage_save_v2';
const LEGACY_STORAGE_KEY = 'dungeon_rampage_save_v1';

export function getDefaultUpgrades(): UpgradeLevels {
  return {
    hp: 0,
    mana: 0,
    manaRegen: 0,
    hpRegen: 0,
  };
}

export function getDefaultProgress(): PersistentProgress {
  return {
    bankCoins: 0,
    unlockedHeroes: ['berserker'],
    unlockedPets: ['wolf'],
    selectedHero: 'berserker',
    selectedPet: 'wolf',
    bestScore: 0,
    upgrades: getDefaultUpgrades(),
  };
}

export function getStatUpgradeCost(statId: UpgradeStatId, currentLevel: number): number {
  const cfg = STAT_UPGRADE_CONFIGS[statId];
  return cfg.baseCost + currentLevel * cfg.costStep;
}

export function tryUpgradeStat(progress: PersistentProgress, statId: UpgradeStatId): PersistentProgress | null {
  const currentLevel = progress.upgrades[statId] ?? 0;
  if (currentLevel >= MAX_STAT_UPGRADE_LEVEL) return null;
  const cost = getStatUpgradeCost(statId, currentLevel);
  if (progress.bankCoins < cost) return null;
  return {
    ...progress,
    bankCoins: progress.bankCoins - cost,
    upgrades: {
      ...progress.upgrades,
      [statId]: currentLevel + 1,
    },
  };
}

function normalizeHeroId(id: string): HeroClassId | null {
  if (id in HERO_CLASSES) return id as HeroClassId;
  if (id === 'battle' || id === 'chef_samurai') return 'battle_chef';
  return null;
}

export function loadProgress(): PersistentProgress {
  const def = getDefaultProgress();
  if (typeof window === 'undefined' || !window.localStorage) return def;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw) as Partial<PersistentProgress> & { selectedHero?: string; unlockedHeroes?: string[] };

    const unlockedHeroesRaw = Array.isArray(parsed.unlockedHeroes)
      ? parsed.unlockedHeroes.map(normalizeHeroId).filter((h): h is HeroClassId => h !== null)
      : ['berserker' as HeroClassId];
    const unlockedHeroes = Array.from(new Set<HeroClassId>(['berserker', ...unlockedHeroesRaw]));

    const unlockedPets: PetId[] = Array.isArray(parsed.unlockedPets)
      ? parsed.unlockedPets.filter((p): p is PetId => p in PET_CONFIGS)
      : ['wolf'];
    if (!unlockedPets.includes('wolf')) unlockedPets.unshift('wolf');

    const mappedSelected = parsed.selectedHero ? normalizeHeroId(parsed.selectedHero) : null;
    const selectedHero =
      mappedSelected && unlockedHeroes.includes(mappedSelected) ? mappedSelected : 'berserker';

    const selectedPet =
      parsed.selectedPet && (parsed.selectedPet === 'none' || unlockedPets.includes(parsed.selectedPet))
        ? parsed.selectedPet
        : 'wolf';

    const rawUpgrades = (parsed.upgrades ?? {}) as Partial<UpgradeLevels>;
    const upgrades: UpgradeLevels = {
      hp: clampInt(rawUpgrades.hp, MAX_STAT_UPGRADE_LEVEL),
      mana: clampInt(rawUpgrades.mana, MAX_STAT_UPGRADE_LEVEL),
      manaRegen: clampInt(rawUpgrades.manaRegen, MAX_STAT_UPGRADE_LEVEL),
      hpRegen: clampInt(rawUpgrades.hpRegen, MAX_STAT_UPGRADE_LEVEL),
    };

    return {
      bankCoins: typeof parsed.bankCoins === 'number' && parsed.bankCoins >= 0 ? Math.floor(parsed.bankCoins) : 0,
      unlockedHeroes,
      unlockedPets,
      selectedHero,
      selectedPet,
      bestScore: typeof parsed.bestScore === 'number' && parsed.bestScore >= 0 ? Math.floor(parsed.bestScore) : 0,
      upgrades,
    };
  } catch {
    return def;
  }
}

function clampInt(val: unknown, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) return 0;
  return Math.min(max, Math.floor(val));
}

export function saveProgress(progress: PersistentProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function tryUnlockHero(progress: PersistentProgress, heroId: HeroClassId): PersistentProgress | null {
  if (progress.unlockedHeroes.includes(heroId)) {
    return { ...progress, selectedHero: heroId };
  }
  const cost = HERO_CLASSES[heroId].unlockCost;
  if (progress.bankCoins < cost) return null;
  return {
    ...progress,
    bankCoins: progress.bankCoins - cost,
    unlockedHeroes: [...progress.unlockedHeroes, heroId],
    selectedHero: heroId,
  };
}

export function tryUnlockPet(progress: PersistentProgress, petId: PetId): PersistentProgress | null {
  if (petId === 'none' || progress.unlockedPets.includes(petId)) {
    return { ...progress, selectedPet: petId };
  }
  const cost = PET_CONFIGS[petId].unlockCost;
  if (progress.bankCoins < cost) return null;
  return {
    ...progress,
    bankCoins: progress.bankCoins - cost,
    unlockedPets: [...progress.unlockedPets, petId],
    selectedPet: petId,
  };
}
