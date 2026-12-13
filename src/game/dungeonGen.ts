import { FLOOR_PALETTES, MAX_FLOORS } from './constants';
import type {
  DestructibleProp,
  DungeonFloorData,
  EnemyEntity,
  EnemyKind,
  PropKind,
  RoomRect,
  TileKind,
  TorchLight,
} from './types';

const GRID_W = 60;
const GRID_H = 60;

export interface Rng {
  next: () => number;
}

export function createSeededRng(seed: number): Rng {
  let s = (seed >>> 0) || 123456789;
  return {
    next: () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    },
  };
}

function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(rng.next() * (max - min + 1)) + min;
}

function pickOne<T>(rng: Rng, arr: T[]): T {
  return arr[Math.floor(rng.next() * arr.length)];
}

export function isWalkableTile(tile: TileKind): boolean {
  return tile === 'floor' || tile === 'spikes' || tile === 'portal';
}

/**
 * Checks clear line-of-sight across the tile grid; walls and pillars block vision.
 */
export function hasLineOfSight(tiles: TileKind[][], x1: number, y1: number, x2: number, y2: number): boolean {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  if (dist < 0.25) return true;
  const steps = Math.ceil(dist * 4);
  const dx = (x2 - x1) / steps;
  const dy = (y2 - y1) / steps;
  const h = tiles.length;
  const w = tiles[0]?.length ?? 0;

  for (let i = 1; i < steps; i++) {
    const tx = Math.floor(x1 + dx * i);
    const ty = Math.floor(y1 + dy * i);
    if (tx < 0 || ty < 0 || tx >= w || ty >= h) return false;
    const t = tiles[ty][tx];
    if (t === 'wall' || t === 'pillar' || t === 'void') {
      return false;
    }
  }
  return true;
}

export function createArenaEnemy(
  id: number,
  kind: EnemyKind,
  x: number,
  y: number,
  threatScale: number,
  roomId: number,
  rng: Rng,
  forceElite?: boolean
): EnemyEntity {
  const hpScale = 1 + (threatScale - 1) * 0.42;
  const dmgScale = 1 + (threatScale - 1) * 0.22;
  const spdBonus = Math.min(0.65, (threatScale - 1) * 0.08);
  const eliteChance = Math.min(0.5, 0.22 + (threatScale - 1) * 0.04);
  const isElite = kind !== 'boss' && (forceElite ?? rng.next() < eliteChance);
  const eliteHpMult = isElite ? 2.5 : 1.0;
  const eliteDmgMult = isElite ? 1.35 : 1.0;

  switch (kind) {
    case 'skeleton': {
      const hp = Math.round(135 * hpScale * eliteHpMult);
      return {
        id,
        kind,
        name: isElite ? 'Champion Bone Guard' : 'Crimson Marauder',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: rng.next() * Math.PI * 2,
        hp,
        maxHp: hp,
        radius: isElite ? 0.44 : 0.35,
        speed: (3.1 + spdBonus) * (isElite ? 1.12 : 1.0),
        damage: Math.round(20 * dmgScale * eliteDmgMult),
        state: 'idle',
        stateTimer: 0,
        windupDuration: isElite ? 0.3 : 0.35,
        attackCooldown: 0.35 + rng.next() * 0.3,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: rng.next() * 4,
        deathTimer: 0,
        hasToken: false,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 0,
        roomId,
        isElite,
        alerted: false,
        loseSightTimer: 0,
        slowTimer: 0,
        homeX: x,
        homeY: y,
      };
    }
    case 'goblin': {
      const hp = Math.round(105 * hpScale * eliteHpMult);
      return {
        id,
        kind,
        name: isElite ? 'Dread Skull Wisp' : 'Crypt Skull Fiend',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: rng.next() * Math.PI * 2,
        hp,
        maxHp: hp,
        radius: isElite ? 0.4 : 0.32,
        speed: (3.3 + spdBonus) * (isElite ? 1.14 : 1.0),
        damage: Math.round(22 * dmgScale * eliteDmgMult),
        state: 'idle',
        stateTimer: 0,
        windupDuration: isElite ? 0.42 : 0.48,
        attackCooldown: 0.55 + rng.next() * 0.4,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: rng.next() * 4,
        deathTimer: 0,
        hasToken: false,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 0,
        roomId,
        isElite,
        alerted: false,
        loseSightTimer: 0,
        slowTimer: 0,
        homeX: x,
        homeY: y,
      };
    }
    case 'orc': {
      const hp = Math.round(320 * hpScale * eliteHpMult);
      return {
        id,
        kind,
        name: isElite ? 'Plague Warlord' : 'Poison Hulk',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: rng.next() * Math.PI * 2,
        hp,
        maxHp: hp,
        radius: isElite ? 0.54 : 0.45,
        speed: (2.5 + spdBonus * 0.8) * (isElite ? 1.14 : 1.0),
        damage: Math.round(32 * dmgScale * eliteDmgMult),
        state: 'idle',
        stateTimer: 0,
        windupDuration: isElite ? 0.48 : 0.56,
        attackCooldown: 0.65 + rng.next() * 0.35,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: rng.next() * 4,
        deathTimer: 0,
        hasToken: false,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 0,
        roomId,
        isElite,
        alerted: false,
        loseSightTimer: 0,
        slowTimer: 0,
        homeX: x,
        homeY: y,
      };
    }
    case 'cultist': {
      const hp = Math.round(180 * hpScale * eliteHpMult);
      return {
        id,
        kind,
        name: isElite ? 'Arch-Pyromancer' : 'Hellfire Pyromancer',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: rng.next() * Math.PI * 2,
        hp,
        maxHp: hp,
        radius: isElite ? 0.43 : 0.35,
        speed: (2.6 + spdBonus * 0.7) * (isElite ? 1.1 : 1.0),
        damage: Math.round(28 * dmgScale * eliteDmgMult),
        state: 'idle',
        stateTimer: 0,
        windupDuration: isElite ? 0.52 : 0.62,
        attackCooldown: 0.9 + rng.next() * 0.4,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: rng.next() * 4,
        deathTimer: 0,
        hasToken: false,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 0,
        roomId,
        isElite,
        alerted: false,
        loseSightTimer: 0,
        slowTimer: 0,
        homeX: x,
        homeY: y,
      };
    }
    case 'boss': {
      // Very formidable Boss with high HP pool, heavy damage, multi-phase arsenal
      const hp = Math.round(3800 * hpScale);
      return {
        id,
        kind: 'boss',
        name: 'Lord Dinglepus',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: Math.PI * 0.75,
        hp,
        maxHp: hp,
        radius: 0.7,
        speed: 2.85 + Math.min(0.45, (threatScale - 1) * 0.06),
        damage: Math.round(44 * dmgScale),
        state: 'idle',
        stateTimer: 0,
        windupDuration: 0.55,
        attackCooldown: 0.75,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: 0,
        deathTimer: 0,
        hasToken: true,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 1,
        roomId,
        isElite: true,
        alerted: false,
        loseSightTimer: 0,
        slowTimer: 0,
        homeX: x,
        homeY: y,
      };
    }
  }
}

function carveRect(tiles: TileKind[][], x: number, y: number, w: number, h: number): void {
  for (let ty = y; ty < y + h; ty++) {
    for (let tx = x; tx < x + w; tx++) {
      if (tx > 1 && tx < GRID_W - 2 && ty > 1 && ty < GRID_H - 2) {
        tiles[ty][tx] = 'floor';
      }
    }
  }
}

function carveWideRoad(tiles: TileKind[][], x1: number, y1: number, x2: number, y2: number, halfWidth = 1): void {
  let x = Math.floor(x1);
  let y = Math.floor(y1);
  const tx = Math.floor(x2);
  const ty = Math.floor(y2);

  const paint = (cx: number, cy: number) => {
    for (let dy = -halfWidth; dy <= halfWidth; dy++) {
      for (let dx = -halfWidth; dx <= halfWidth; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx > 1 && nx < GRID_W - 2 && ny > 1 && ny < GRID_H - 2) {
          tiles[ny][nx] = 'floor';
        }
      }
    }
  };

  while (x !== tx) {
    paint(x, y);
    x += x < tx ? 1 : -1;
  }
  while (y !== ty) {
    paint(x, y);
    y += y < ty ? 1 : -1;
  }
  paint(tx, ty);
}

function addPropCluster(
  props: DestructibleProp[],
  nextPropIdRef: { val: number },
  tiles: TileKind[][],
  kind: PropKind,
  cx: number,
  cy: number,
  count: number,
  rng: Rng
): void {
  for (let i = 0; i < count; i++) {
    const ox = (i % 2) * 0.9 + (rng.next() - 0.5) * 0.25;
    const oy = Math.floor(i / 2) * 0.9 + (rng.next() - 0.5) * 0.25;
    const px = cx + ox;
    const py = cy + oy;
    const tx = Math.floor(px);
    const ty = Math.floor(py);
    if (tx >= 2 && tx < GRID_W - 2 && ty >= 2 && ty < GRID_H - 2 && tiles[ty][tx] === 'floor') {
      props.push({
        id: nextPropIdRef.val++,
        kind,
        x: px,
        y: py,
        hp: kind === 'chest' ? 999 : kind === 'barrel' ? 24 : 18,
        maxHp: kind === 'chest' ? 999 : kind === 'barrel' ? 24 : 18,
        hitFlash: 0,
        opened: false,
      });
    }
  }
}

export function generateEndlessArena(seed: number, includeBoss = true): DungeonFloorData {
  const rng = createSeededRng(seed + 7919);
  const palette = FLOOR_PALETTES[1];

  const tiles: TileKind[][] = Array.from({ length: GRID_H }, () =>
    Array.from({ length: GRID_W }, () => 'void' as TileKind)
  );
  const tileVariant: number[][] = Array.from({ length: GRID_H }, () =>
    Array.from({ length: GRID_W }, () => (rng.next() < 0.14 ? 3 : Math.floor(rng.next() * 3)))
  );
  // Pre-discover road silhouettes on minimap slightly or reveal as player explores;
  // keeping road outline clear on minimap helps navigation in a broad multi-road map!
  const discovered: boolean[][] = Array.from({ length: GRID_H }, () =>
    Array.from({ length: GRID_W }, () => true)
  );

  // Broad multi-road terrain sectors across a 60x60 battlefield!
  const rooms: RoomRect[] = [
    // 0: Safe Western Entry Sanctuary
    { id: 0, x: 4, y: 26, w: 8, h: 8, cx: 8, cy: 30, template: 'entry_courtyard', cleared: true, discovered: true },
    // 1: Grand Central War Plaza
    { id: 1, x: 22, y: 22, w: 14, h: 16, cx: 29, cy: 30, template: 'pillar_arena', cleared: false, discovered: true },
    // 2: Northern Highlands Crossroads
    { id: 2, x: 22, y: 4, w: 14, h: 10, cx: 29, cy: 9, template: 'ossuary_hall', cleared: false, discovered: true },
    // 3: Southern Canyon Crossroads
    { id: 3, x: 22, y: 46, w: 14, h: 10, cx: 29, cy: 51, template: 'cross_bridge', cleared: false, discovered: true },
    // 4: NW Ruined Watchpost
    { id: 4, x: 4, y: 5, w: 10, h: 9, cx: 9, cy: 9.5, template: 'vault_treasury', cleared: false, discovered: true },
    // 5: SW Ruined Watchpost
    { id: 5, x: 4, y: 46, w: 10, h: 9, cx: 9, cy: 50.5, template: 'vault_treasury', cleared: false, discovered: true },
    // 6: NE Crypt Crossing
    { id: 6, x: 44, y: 5, w: 11, h: 9, cx: 49.5, cy: 9.5, template: 'pillar_arena', cleared: false, discovered: true },
    // 7: SE Crypt Crossing
    { id: 7, x: 44, y: 46, w: 11, h: 9, cx: 49.5, cy: 50.5, template: 'pillar_arena', cleared: false, discovered: true },
    // 8: Eastern Boss War Citadel
    { id: 8, x: 43, y: 21, w: 14, h: 18, cx: 50, cy: 30, template: 'boss_sanctum', cleared: false, discovered: true },
    // 9 & 10: Wall-Shielded Hiding Bunkers (LOS-blocked side alcoves!)
    { id: 9, x: 15, y: 15, w: 5, h: 5, cx: 17.5, cy: 17.5, template: 'hideout', cleared: true, discovered: true },
    { id: 10, x: 15, y: 40, w: 5, h: 5, cx: 17.5, cy: 42.5, template: 'hideout', cleared: true, discovered: true },
    { id: 11, x: 38, y: 14, w: 5, h: 5, cx: 40.5, cy: 16.5, template: 'hideout', cleared: true, discovered: true },
    { id: 12, x: 38, y: 41, w: 5, h: 5, cx: 40.5, cy: 43.5, template: 'hideout', cleared: true, discovered: true },
  ];

  // Carve main sectors (excluding hideouts carved explicitly with dog-leg entry so sightlines stay blocked!)
  for (const r of rooms) {
    carveRect(tiles, r.x, r.y, r.w, r.h);
  }

  // Carve broad multi-road highway network (4-tile wide roads!)
  // Main Central East-West Highway
  carveWideRoad(tiles, 11, 30, 44, 30, 1);
  // Central North-South Highway
  carveWideRoad(tiles, 29, 13, 29, 47, 1);
  // Western Outer Road (SW <-> Entry <-> NW)
  carveWideRoad(tiles, 8, 13, 8, 47, 1);
  // Northern Outer Road (NW <-> North <-> NE)
  carveWideRoad(tiles, 13, 9, 45, 9, 1);
  // Southern Outer Road (SW <-> South <-> SE)
  carveWideRoad(tiles, 13, 51, 45, 51, 1);
  // Eastern Outer Road (NE <-> Boss Citadel <-> SE)
  carveWideRoad(tiles, 50, 13, 50, 47, 1);

  // Diagonal / secondary flanking trails connecting outer roads & crossroads
  // Optional slight randomized shortcut lane per seed
  const altY1 = 19 + randInt(rng, -1, 1);
  const altY2 = 41 + randInt(rng, -1, 1);
  carveWideRoad(tiles, 12, 27, 23, 27, 1);
  carveWideRoad(tiles, 35, 32, 44, 32, 1);
  carveWideRoad(tiles, 9, altY1, 14, altY1, 1);
  carveWideRoad(tiles, 9, altY2, 14, altY2, 1);

  // Connect the 4 Hideout Bunkers with 2-tile-wide dog-leg tunnels ONLY to their outer road side,
  // preserving thick rock wall barriers blocking LOS from the Central Plaza & Boss Citadel!
  // Bunker 9 (15..19, 15..19): connect west to x=12,y=17 (off NW road)
  carveRect(tiles, 12, 16, 4, 2);
  // Bunker 10 (15..19, 40..44): connect west to x=12,y=42 (off SW road)
  carveRect(tiles, 12, 41, 4, 2);
  // Bunker 11 (38..42, 14..18): connect north to x=40,y=11 (off North-East road)
  carveRect(tiles, 39, 11, 2, 4);
  // Bunker 12 (38..42, 41..45): connect south to x=40,y=45..49 (off South-East road)
  carveRect(tiles, 39, 45, 2, 5);

  // Place perimeter stone knight statues/pillars cleanly along edges of major plazas
  const pillarCoords = [
    [24, 24], [33, 24], [24, 35], [33, 35],
    [24, 6], [33, 6], [24, 53], [33, 53],
    [46, 23], [54, 23], [46, 36], [54, 36],
  ];
  for (const [px, py] of pillarCoords) {
    if (tiles[py]?.[px] === 'floor') {
      tiles[py][px] = 'pillar';
    }
  }

  // Wrap all walkable tiles & pillars with solid sandstone fortress walls
  for (let y = 1; y < GRID_H - 1; y++) {
    for (let x = 1; x < GRID_W - 1; x++) {
      if (tiles[y][x] === 'void') {
        let touchesFloor = false;
        for (let dy = -1; dy <= 1 && !touchesFloor; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nt = tiles[y + dy][x + dx];
            if (nt === 'floor' || nt === 'spikes' || nt === 'pillar') {
              touchesFloor = true;
              break;
            }
          }
        }
        if (touchesFloor) {
          tiles[y][x] = 'wall';
        }
      }
    }
  }

  const spawnX = rooms[0].cx;
  const spawnY = rooms[0].cy;
  const portalX = rooms[8].cx + 2.5;
  const portalY = rooms[8].cy;
  tiles[Math.floor(portalY)][Math.floor(portalX)] = 'portal';

  // Torches lighting plazas, road intersections & safe hideouts
  const torches: TorchLight[] = [];
  for (const r of rooms) {
    torches.push({ x: r.x + 1.2, y: r.y + 1.2, phase: rng.next() * Math.PI * 2 });
    if (r.w >= 10) {
      torches.push({ x: r.x + r.w - 1.2, y: r.y + r.h - 1.2, phase: rng.next() * Math.PI * 2 });
    }
  }

  // Place Treasure Chests with Health Packs (血包) along roads, outposts, and safe alcoves!
  const props: DestructibleProp[] = [];
  const nextPropId = { val: 1 };
  const chestSpots = [
    [9.5, 9.5],    // NW Outpost
    [9.5, 50.5],   // SW Outpost
    [29.0, 9.0],   // North Highlands
    [29.0, 51.0],  // South Canyon
    [49.5, 9.5],   // NE Crossing
    [49.5, 50.5],  // SE Crossing
    [17.5, 17.5],  // NW Hideout Chest
    [17.5, 42.5],  // SW Hideout Chest
    [40.5, 16.5],  // NE Hideout Chest
    [40.5, 43.5],  // SE Hideout Chest
  ];
  for (const [cx, cy] of chestSpots) {
    addPropCluster(props, nextPropId, tiles, 'chest', cx, cy, 1, rng);
  }

  // Barrel & crate props beside plazas & roads (cover flavor, no enemy item spam)
  addPropCluster(props, nextPropId, tiles, 'barrel', 23.5, 29.0, 3, rng);
  addPropCluster(props, nextPropId, tiles, 'crate', 34.5, 29.0, 3, rng);
  addPropCluster(props, nextPropId, tiles, 'barrel', 45.0, 26.5, 3, rng);
  addPropCluster(props, nextPropId, tiles, 'barrel', 45.0, 33.5, 3, rng);

  // Populate enemies across roads and arenas (NEVER inside entry sanctuary or hideouts!)
  const enemies: EnemyEntity[] = [];
  let nextEnemyId = 1;
  const enemyPool: EnemyKind[] = ['skeleton', 'skeleton', 'goblin', 'orc', 'cultist'];

  for (let i = 1; i <= 7; i++) {
    const r = rooms[i];
    const count = i === 1 ? 10 : 5 + randInt(rng, 0, 2);
    for (let k = 0; k < count; k++) {
      for (let attempt = 0; attempt < 20; attempt++) {
        const tx = randInt(rng, r.x + 1, r.x + r.w - 2);
        const ty = randInt(rng, r.y + 1, r.y + r.h - 2);
        if (tiles[ty]?.[tx] === 'floor') {
          const ex = tx + 0.5;
          const ey = ty + 0.5;
          const nearProp = props.some((p) => Math.hypot(p.x - ex, p.y - ey) < 1.1);
          if (!nearProp) {
            const kind = pickOne(rng, enemyPool);
            enemies.push(createArenaEnemy(nextEnemyId++, kind, ex, ey, 1.0, r.id, rng));
            break;
          }
        }
      }
    }
  }

  // Extra roaming road patrols along N/S/E lanes (strictly outside entry sight range!)
  const roadZones = [
    { x: 20, y: 29 }, { x: 39, y: 29 }, { x: 29, y: 18 }, { x: 29, y: 42 },
    { x: 18, y: 9 }, { x: 39, y: 9 }, { x: 18, y: 51 }, { x: 39, y: 51 },
    { x: 8, y: 18 }, { x: 8, y: 42 }, { x: 50, y: 18 }, { x: 50, y: 42 },
  ];
  for (let idx = 0; idx < roadZones.length; idx++) {
    const rz = roadZones[idx];
    if (tiles[rz.y]?.[rz.x] === 'floor') {
      enemies.push(createArenaEnemy(nextEnemyId++, pickOne(rng, enemyPool), rz.x + 0.5, rz.y + 0.5, 1.0, 1, rng));
    }
  }

  // Hard Boss + Elite Royal Guards in Boss Sanctum
  if (includeBoss) {
    const bossRoom = rooms[8];
    enemies.push(createArenaEnemy(nextEnemyId++, 'boss', bossRoom.cx, bossRoom.cy, 1.0, bossRoom.id, rng, true));
    enemies.push(createArenaEnemy(nextEnemyId++, 'orc', bossRoom.cx - 2.5, bossRoom.cy - 3.0, 1.0, bossRoom.id, rng, true));
    enemies.push(createArenaEnemy(nextEnemyId++, 'orc', bossRoom.cx - 2.5, bossRoom.cy + 3.0, 1.0, bossRoom.id, rng, true));
    enemies.push(createArenaEnemy(nextEnemyId++, 'cultist', bossRoom.cx + 2.5, bossRoom.cy - 2.5, 1.0, bossRoom.id, rng));
    enemies.push(createArenaEnemy(nextEnemyId++, 'cultist', bossRoom.cx + 2.5, bossRoom.cy + 2.5, 1.0, bossRoom.id, rng));
  }

  return {
    floorNumber: 1,
    themeName: palette.name,
    width: GRID_W,
    height: GRID_H,
    tiles,
    tileVariant,
    discovered,
    rooms,
    spawnX,
    spawnY,
    portalX,
    portalY,
    portalOpen: false,
    torches,
    props,
    enemies,
  };
}

export function generateDungeonFloor(floorNumber: number, seed: number): DungeonFloorData {
  const data = generateEndlessArena(seed + floorNumber * 131, floorNumber === MAX_FLOORS || floorNumber === 1);
  const palette = FLOOR_PALETTES[floorNumber] ?? FLOOR_PALETTES[1];
  return {
    ...data,
    floorNumber,
    themeName: palette.name,
  };
}
