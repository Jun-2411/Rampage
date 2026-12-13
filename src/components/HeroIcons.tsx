import type { HeroClassId, PetId } from '../game/types';

export const HERO_SPRITE_URLS: Record<HeroClassId, string> = {
  berserker: '/src/assets/images/hero_berserker.png',
  ranger: '/src/assets/images/hero_ranger.png',
  sorcerer: '/src/assets/images/hero_sorcerer.png',
  battle_chef: '/src/assets/images/hero_battle_chef.png',
};

export function HeroEmblemSvg({ heroId, className = 'w-10 h-10' }: { heroId: HeroClassId; className?: string }) {
  return (
    <img
      src={HERO_SPRITE_URLS[heroId]}
      alt={heroId}
      draggable={false}
      className={`${className} object-contain select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]`}
    />
  );
}

export function WeaponEmblemSvg({ heroId, className = 'w-5 h-5' }: { heroId: HeroClassId; className?: string }) {
  switch (heroId) {
    case 'berserker':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M5 19L17 7" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M12 5c4-2 8 1 8 6l-4 1-5-5 1-2z" fill="#94a3b8" stroke="#f8fafc" strokeWidth="1" />
          <path d="M15 3l3 1 1 3" stroke="#e2e8f0" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'ranger':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M6 19C6 10 10 5 19 5" stroke="#92400e" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M6 19L19 5" stroke="#e2e8f0" strokeWidth="1" />
          <path d="M8 16L19 5m0 0l-4 1m4-1l-1 4" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'sorcerer':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M5 20L15 10" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M13 8l2 4 4-2" stroke="#fbbf24" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="17.5" cy="6.5" r="3.8" fill="#38bdf8" stroke="#c084fc" strokeWidth="1.4" />
          <circle cx="17" cy="6" r="1.4" fill="#ffffff" />
        </svg>
      );
    case 'battle_chef':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4 19l4-4" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
          <path d="M8 14L17 4l4 4-9 10-4-4z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
          <path d="M12 18l9-10" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="17" cy="7.5" r="1" fill="#18181b" />
        </svg>
      );
  }
}

export function PetEmblemSvg({ petId, className = 'w-5 h-5' }: { petId: PetId; className?: string }) {
  if (petId === 'wolf') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M5 17l2-9 3 3h4l3-3 2 9-7 3-7-3z" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (petId === 'rhino') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M4 15c0-4 3-7 8-7h4l4-4-1 7 1 5H4v-1z" fill="#78716c" stroke="#fde68a" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (petId === 'dragon') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M4 14l4-6 4 3 4-3 4 6-8 5-8-5z" fill="#ef4444" stroke="#fbbf24" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="7" stroke="#64748b" strokeWidth="1.8" strokeDasharray="3 3" />
    </svg>
  );
}
