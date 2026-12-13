import { useEffect } from 'react';
import {
  HERO_LIST,
  MAX_STAT_UPGRADE_LEVEL,
  PET_LIST,
  STAT_UPGRADE_CONFIGS,
  STAT_UPGRADE_LIST,
} from '../game/constants';
import { getStatUpgradeCost } from '../game/progress';
import type { HeroClassId, PersistentProgress, PetId, UpgradeStatId } from '../game/types';
import { HeroEmblemSvg, PetEmblemSvg, WeaponEmblemSvg } from './HeroIcons';

interface TitleOverlayProps {
  progress: PersistentProgress;
  onSelectOrUnlockHero: (heroId: HeroClassId) => void;
  onSelectOrUnlockPet: (petId: PetId) => void;
  onUpgradeStat: (statId: UpgradeStatId) => void;
  onStart: () => void;
}

export function TitleOverlay({
  progress,
  onSelectOrUnlockHero,
  onSelectOrUnlockPet,
  onUpgradeStat,
  onStart,
}: TitleOverlayProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  const selectedHero = HERO_LIST.find((h) => h.id === progress.selectedHero) ?? HERO_LIST[0];
  const bonusHp = (progress.upgrades.hp ?? 0) * STAT_UPGRADE_CONFIGS.hp.gainPerLevel;
  const bonusMana = (progress.upgrades.mana ?? 0) * STAT_UPGRADE_CONFIGS.mana.gainPerLevel;
  const bonusManaRegen = (progress.upgrades.manaRegen ?? 0) * STAT_UPGRADE_CONFIGS.manaRegen.gainPerLevel;
  const bonusHpRegen = (progress.upgrades.hpRegen ?? 0) * STAT_UPGRADE_CONFIGS.hpRegen.gainPerLevel;

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-7 pointer-events-none">
      {/* Atmospheric scrim preserving live arena behind lobby */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(14,12,15,0.45) 0%, rgba(14,12,15,0.82) 62%, rgba(14,12,15,0.94) 100%)',
        }}
      />

      {/* Top Row: Treasury Coins & Best Score */}
      <div className="relative flex items-center justify-between">
        <div className="text-xs tracking-widest uppercase text-[#a89f91]">
          Citadel of Lord Dinglepus · 战前整备营地
        </div>
        <div className="flex items-center gap-5 text-sm font-mono-num text-[#f5efe6] hud-stroke">
          <span>
            <span className="text-[#a89f91] mr-1.5">金币 COINS</span>
            <span className="text-[#fbbf24] font-bold">{progress.bankCoins}</span>
          </span>
          {progress.bestScore > 0 && (
            <span>
              <span className="text-[#a89f91] mr-1.5">最高分 BEST</span>
              <span className="font-bold">{progress.bestScore}</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Content Grid: Left Hero Roster + Right Outside Stat Upgrade Screen */}
      <div className="relative my-auto mx-auto w-full max-w-6xl flex flex-col gap-4 pointer-events-auto">
        {/* Title Lockup */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3.5">
            <svg viewBox="0 0 72 72" className="w-12 h-12 md:w-14 md:h-14 shrink-0" aria-hidden="true">
              <polygon
                points="36,4 64,18 64,54 36,68 8,54 8,18"
                fill="#1b161d"
                stroke="#b45309"
                strokeWidth="2.5"
              />
              <path d="M22 50L50 22M50 50L22 22" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="36" cy="36" r="6" fill="#fbbf24" stroke="#0e0c0f" strokeWidth="2" />
            </svg>
            <div>
              <h1 className="font-display text-3xl md:text-5xl font-extrabold tracking-wide text-[#f5efe6] hud-stroke leading-none">
                DUNGEON RAMPAGE
              </h1>
              <p className="mt-1 text-xs md:text-sm text-[#cfc6b8]">
                多路线广阔战域 · 逃进掩体可隐蔽回血回蓝 · 宝箱领血包 · 迎战强力 Boss
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="font-display px-7 py-3 text-base md:text-lg font-bold tracking-wide bg-[#d97706] hover:bg-[#b45309] active:translate-y-0.5 text-[#0e0c0f] rounded border border-[#fde68a]/60 shadow-lg transition-transform whitespace-nowrap cursor-pointer"
            >
              进入战场 Start
            </button>
          </div>
        </div>

        {/* Two-Column Lobby: Left Heroes & Pets · Right Outside Attribute Upgrades */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left 7 Cols: 4 Distinct Heroes & Companion Pets */}
          <div className="lg:col-span-7 bg-[#151218]/92 border border-[#3d342c] rounded-lg p-3.5 shadow-2xl flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider text-[#b8ae9e] font-semibold">
                  选择英雄 Heroes ({progress.unlockedHeroes.length}/4)
                </span>
                <span className="text-xs text-[#fbbf24] font-semibold">
                  {selectedHero.cnName} {selectedHero.name} · [{selectedHero.skillName}]
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {HERO_LIST.map((hero) => {
                  const unlocked = progress.unlockedHeroes.includes(hero.id);
                  const selected = progress.selectedHero === hero.id;
                  const canAfford = progress.bankCoins >= hero.unlockCost;
                  return (
                    <button
                      key={hero.id}
                      type="button"
                      onClick={() => onSelectOrUnlockHero(hero.id)}
                      disabled={!unlocked && !canAfford}
                      className={`flex items-start gap-3 p-2.5 rounded border text-left transition-colors ${
                        selected
                          ? 'bg-[#2a211b] border-[#f59e0b] text-[#fffbeb]'
                          : unlocked
                            ? 'bg-[#1c1820] border-[#352e3b] text-[#e7e0d6] hover:border-[#6b5c4d]'
                            : canAfford
                              ? 'bg-[#1b1a14] border-[#854d0e] text-[#fde68a] hover:bg-[#292315]'
                              : 'bg-[#141116] border-[#26212b] text-[#6d6673] opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="w-14 h-16 rounded bg-[#120f15] border border-[#3e332b] flex items-center justify-center shrink-0 overflow-hidden p-0.5">
                        <HeroEmblemSvg heroId={hero.id} className="w-full h-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold truncate flex items-center gap-1">
                            <span>{hero.cnName} {hero.name}</span>
                            <WeaponEmblemSvg heroId={hero.id} className="w-3.5 h-3.5 shrink-0 opacity-90" />
                          </span>
                          {!unlocked && (
                            <span className="text-[11px] font-mono-num text-[#fbbf24] shrink-0">
                              {hero.unlockCost}g
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#fbbf24]/90 font-medium truncate">
                          {hero.role}
                        </div>
                        <div className="mt-1 text-[10px] leading-tight text-[#b8ae9e] line-clamp-2">
                          {hero.summary}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Hero Base + Upgrade Preview Bar */}
            <div className="bg-[#1b161f] border border-[#322938] rounded px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num">
              <span className="text-[#fca5a5]">
                生命 {selectedHero.maxHp + bonusHp} <span className="text-[#a89f91]">(+{selectedHero.hpRegen + bonusHpRegen}/s)</span>
              </span>
              <span className="text-[#93c5fd]">
                防御 {selectedHero.defense}%
              </span>
              <span className="text-[#7dd3fc]">
                蓝值 {selectedHero.maxMana + bonusMana} <span className="text-[#a89f91]">(+{selectedHero.manaRegen + bonusManaRegen}/s)</span>
              </span>
              <span className="text-[#a7f3d0]">
                移速 {selectedHero.speed.toFixed(1)}
              </span>
            </div>

            {/* Companion Pets Row */}
            <div className="pt-2 border-t border-[#2d2633] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-wider text-[#b8ae9e] font-semibold">
                战宠 Pet
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {PET_LIST.map((pet) => {
                  const unlocked = progress.unlockedPets.includes(pet.id);
                  const selected = progress.selectedPet === pet.id;
                  const canAfford = progress.bankCoins >= pet.unlockCost;
                  return (
                    <button
                      key={pet.id}
                      type="button"
                      onClick={() => onSelectOrUnlockPet(pet.id)}
                      disabled={!unlocked && !canAfford}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs transition-colors ${
                        selected
                          ? 'bg-[#2a211b] border-[#f59e0b] text-[#fffbeb]'
                          : unlocked
                            ? 'bg-[#1c1820] border-[#352e3b] text-[#e7e0d6] hover:border-[#6b5c4d]'
                            : canAfford
                              ? 'bg-[#1b1a14] border-[#854d0e] text-[#fde68a]'
                              : 'bg-[#141116] border-[#26212b] text-[#6d6673] opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <PetEmblemSvg petId={pet.id} className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap">
                        {unlocked ? pet.name : `${pet.name} (${pet.unlockCost}g)`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Outside Permanent Attribute Upgrade Screen */}
          <div className="lg:col-span-5 bg-[#151218]/92 border border-[#4a3b2c] rounded-lg p-3.5 shadow-2xl flex flex-col justify-between gap-2.5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider text-[#fbbf24] font-bold">
                  界外属性升级 · Armory Upgrades
                </span>
                <span className="text-[11px] font-mono-num text-[#b8ae9e]">
                  金币 {progress.bankCoins}g
                </span>
              </div>
              <p className="text-[11px] text-[#a89f91] mb-2.5">
                战斗外永久加点强化，每升 1 级固定提升数值，下一级需要更多金币。
              </p>

              <div className="flex flex-col gap-2">
                {STAT_UPGRADE_LIST.map((stat) => {
                  const lv = progress.upgrades[stat.id] ?? 0;
                  const isMax = lv >= MAX_STAT_UPGRADE_LEVEL;
                  const cost = getStatUpgradeCost(stat.id, lv);
                  const canAfford = !isMax && progress.bankCoins >= cost;
                  const totalGain =
                    stat.gainPerLevel % 1 === 0 ? lv * stat.gainPerLevel : (lv * stat.gainPerLevel).toFixed(1);
                  const stepText =
                    stat.gainPerLevel % 1 === 0 ? `+${stat.gainPerLevel}` : `+${stat.gainPerLevel.toFixed(1)}`;

                  return (
                    <div
                      key={stat.id}
                      className="flex items-center justify-between gap-2 bg-[#1c1721] border border-[#322938] rounded px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#f5efe6]">
                            {stat.name}
                          </span>
                          <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#120f15] border border-[#3d342c] text-[#fbbf24]">
                            Lv {lv}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] font-mono-num">
                          <span style={{ color: stat.color }}>
                            每级 {stepText} {stat.unit}
                          </span>
                          <span className="text-[#8e8596] ml-2">
                            (已加成 +{totalGain} {stat.unit})
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        data-upgrade={stat.id}
                        onClick={() => onUpgradeStat(stat.id)}
                        disabled={!canAfford}
                        className={`shrink-0 px-2.5 py-1.5 rounded border text-xs font-mono-num font-bold transition-colors ${
                          isMax
                            ? 'bg-[#26202b] border-[#3d342c] text-[#7c7385] cursor-default'
                            : canAfford
                              ? 'bg-[#b45309] hover:bg-[#d97706] border-[#fbbf24] text-[#fef3c7] cursor-pointer shadow'
                              : 'bg-[#17131a] border-[#2e2634] text-[#6d6673] cursor-not-allowed opacity-75'
                        }`}
                      >
                        {isMax ? 'MAX' : `升级 ${cost}g`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-[11px] text-[#9b90a1] bg-[#1a151e] border border-[#2c2432] rounded px-2.5 py-1.5">
              击杀敌军与Boss直接获得金币结算；局内宝箱提供血包回复生命值。
            </div>
          </div>
        </div>
      </div>

      {/* Bottom control hint */}
      <div className="relative text-center text-xs md:text-sm text-[#b8ae9e] tracking-wide">
        WASD 移动 · Q 自动/手动 · 鼠标/J 攻击 · Space 闪避 · K 释放蓝量技能 · Esc 暂停
      </div>
    </div>
  );
}
