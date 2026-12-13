import { useCallback, useEffect, useRef, useState } from 'react';
import { GameModals } from './components/GameModals';
import { HudOverlay } from './components/HudOverlay';
import { TitleOverlay } from './components/TitleOverlay';
import { HERO_CLASSES, STAT_UPGRADE_CONFIGS } from './game/constants';
import { DungeonEngine } from './game/engine';
import { loadProgress, saveProgress, tryUnlockHero, tryUnlockPet, tryUpgradeStat } from './game/progress';
import type { HeroClassId, HudSnapshot, PersistentProgress, PetId, UpgradeStatId } from './game/types';

function createInitialHud(progress: PersistentProgress): HudSnapshot {
  const hero = HERO_CLASSES[progress.selectedHero];
  const maxHp = hero.maxHp + (progress.upgrades.hp ?? 0) * STAT_UPGRADE_CONFIGS.hp.gainPerLevel;
  const maxMana = hero.maxMana + (progress.upgrades.mana ?? 0) * STAT_UPGRADE_CONFIGS.mana.gainPerLevel;
  const hpRegen = hero.hpRegen + (progress.upgrades.hpRegen ?? 0) * STAT_UPGRADE_CONFIGS.hpRegen.gainPerLevel;
  const manaRegen = hero.manaRegen + (progress.upgrades.manaRegen ?? 0) * STAT_UPGRADE_CONFIGS.manaRegen.gainPerLevel;

  return {
    gameState: 'title',
    heroClass: progress.selectedHero,
    petId: progress.selectedPet,
    weapon: hero.weapons[0],
    hp: maxHp,
    maxHp,
    ghostHp: maxHp,
    defense: hero.defense,
    hpRegen,
    mana: maxMana,
    maxMana,
    manaRegen,
    skillName: hero.skillName,
    skillManaCost: hero.skillManaCost,
    skillReady: maxMana >= hero.skillManaCost,
    isHidden: true,
    buffTimer: 0,
    attackMode: 'auto',
    threatLevel: 1,
    dashReadyRatio: 1,
    floor: 1,
    maxFloors: 3,
    floorTheme: 'Forsaken Wasteland Roads',
    enemiesRemaining: 0,
    totalEnemies: 0,
    portalOpen: false,
    score: 0,
    bestScore: progress.bestScore,
    runCoins: 0,
    bankCoins: progress.bankCoins,
    combo: 0,
    maxCombo: 0,
    kills: 0,
    elapsedSeconds: 0,
    bossName: null,
    bossHp: 0,
    bossMaxHp: 1,
    muted: false,
    bannerText: null,
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<DungeonEngine | null>(null);

  const [progress, setProgress] = useState<PersistentProgress>(() => loadProgress());
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const [hud, setHud] = useState<HudSnapshot>(() => createInitialHud(progress));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new DungeonEngine(
      canvas,
      (snap) => {
        setHud(snap);
      },
      ({ coinsEarned, score }) => {
        setProgress((prev) => {
          const next: PersistentProgress = {
            ...prev,
            bankCoins: prev.bankCoins + coinsEarned,
            bestScore: Math.max(prev.bestScore, score),
          };
          saveProgress(next);
          return next;
        });
      }
    );

    engineRef.current = engine;
    const p = progressRef.current;
    engine.syncPersistentData(p.bankCoins, p.bestScore, p.selectedHero, p.selectedPet, p.upgrades);

    // Support ?autostart=1 for automated verification
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startNewRun(p.selectedHero, p.selectedPet);
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Attach minimap canvas whenever HUD mounts/updates
  useEffect(() => {
    engineRef.current?.setMinimapCanvas(hud.gameState === 'playing' ? minimapRef.current : null);
  }, [hud.gameState]);

  // Sync persistent progress changes into engine
  useEffect(() => {
    engineRef.current?.syncPersistentData(
      progress.bankCoins,
      progress.bestScore,
      progress.selectedHero,
      progress.selectedPet,
      progress.upgrades
    );
  }, [progress]);

  const handleSelectOrUnlockHero = useCallback((heroId: HeroClassId) => {
    setProgress((prev) => {
      const next = tryUnlockHero(prev, heroId);
      if (!next) return prev;
      saveProgress(next);
      return next;
    });
  }, []);

  const handleSelectOrUnlockPet = useCallback((petId: PetId) => {
    setProgress((prev) => {
      const next = tryUnlockPet(prev, petId);
      if (!next) return prev;
      saveProgress(next);
      return next;
    });
  }, []);

  const handleUpgradeStat = useCallback((statId: UpgradeStatId) => {
    setProgress((prev) => {
      const next = tryUpgradeStat(prev, statId);
      if (!next) return prev;
      saveProgress(next);
      return next;
    });
  }, []);

  const handleStart = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const p = progressRef.current;
    engineRef.current?.startNewRun(p.selectedHero, p.selectedPet);
    canvasRef.current?.focus();
  }, []);

  const handleResume = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    engineRef.current?.resumeGame();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pauseGame();
  }, []);

  const handleRestart = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const p = progressRef.current;
    engineRef.current?.startNewRun(p.selectedHero, p.selectedPet);
  }, []);

  const handleReturnTitle = useCallback(() => {
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleToggleAttackMode = useCallback(() => {
    engineRef.current?.toggleAttackMode();
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0e0c0f]">
      {/* Isolated full-viewport game canvas */}
      <div className="fixed inset-0">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          data-testid="game-canvas"
          aria-label="Dungeon Rampage isometric dungeon playfield"
          className="block w-full h-full outline-none cursor-crosshair"
        />
      </div>

      {hud.gameState === 'title' && (
        <TitleOverlay
          progress={progress}
          onSelectOrUnlockHero={handleSelectOrUnlockHero}
          onSelectOrUnlockPet={handleSelectOrUnlockPet}
          onUpgradeStat={handleUpgradeStat}
          onStart={handleStart}
        />
      )}

      {hud.gameState === 'playing' && (
        <HudOverlay
          hud={hud}
          minimapRef={minimapRef}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onRestart={handleRestart}
          onToggleAttackMode={handleToggleAttackMode}
        />
      )}

      <GameModals
        hud={hud}
        onResume={handleResume}
        onRestart={handleRestart}
        onReturnTitle={handleReturnTitle}
      />
    </main>
  );
}
