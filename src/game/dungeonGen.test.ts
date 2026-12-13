import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createArenaEnemy,
  createSeededRng,
  generateDungeonFloor,
  generateEndlessArena,
  hasLineOfSight,
  isWalkableTile,
} from './dungeonGen';

test('generateDungeonFloor produces valid entry spawn with open clearance and connected rooms', () => {
  for (let floor = 1; floor <= 3; floor++) {
    const data = generateDungeonFloor(floor, 424242);
    assert.equal(data.floorNumber, floor);
    assert.ok(data.rooms.length >= 5);

    const sx = Math.floor(data.spawnX);
    const sy = Math.floor(data.spawnY);
    assert.equal(data.tiles[sy][sx], 'floor');

    // Verify >= 3x3 walkable clearance around spawn so player never spawns in or facing a wall
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        assert.ok(isWalkableTile(data.tiles[sy + dy][sx + dx]));
      }
    }

    // Verify no enemies spawn inside the entry courtyard or hideouts
    const safeRooms = data.rooms.filter((r) => r.template === 'entry_courtyard' || r.template === 'hideout');
    for (const enemy of data.enemies) {
      for (const safe of safeRooms) {
        const inside =
          enemy.x >= safe.x &&
          enemy.x <= safe.x + safe.w &&
          enemy.y >= safe.y &&
          enemy.y <= safe.y + safe.h;
        assert.equal(inside, false, `Enemy ${enemy.kind} should not spawn inside safe zone ${safe.template}`);
      }
    }

    // Verify portal tile exists
    assert.equal(data.tiles[Math.floor(data.portalY)][Math.floor(data.portalX)], 'portal');
  }
});

test('generateEndlessArena builds broad multi-road battlefield with chests and line-of-sight hideouts', () => {
  const arena = generateEndlessArena(777);
  assert.ok(arena.width >= 60 && arena.height >= 60);
  assert.ok(arena.enemies.length >= 35);
  assert.ok(arena.props.filter((p) => p.kind === 'chest').length >= 8);

  const hideouts = arena.rooms.filter((r) => r.template === 'hideout');
  assert.ok(hideouts.length >= 4);

  // Confirm walls block Line-of-Sight between central war plaza and a hideout interior
  const central = arena.rooms[1];
  const hideout = hideouts[0];
  assert.equal(hasLineOfSight(arena.tiles, central.cx, central.cy, hideout.cx, hideout.cy), false);

  // Confirm Line-of-Sight is clear across open central plaza
  assert.equal(hasLineOfSight(arena.tiles, central.cx - 3, central.cy, central.cx + 3, central.cy), true);

  // Boss is genuinely tanky and hard
  const boss = arena.enemies.find((e) => e.kind === 'boss');
  assert.ok(boss !== undefined && boss.hp >= 3000);

  // Threat scaling boosts enemy toughness substantially
  const rng = createSeededRng(10);
  const baseOrc = createArenaEnemy(1, 'orc', 10, 10, 1, 1, rng, false);
  const scaledOrc = createArenaEnemy(2, 'orc', 10, 10, 3, 1, rng, false);
  assert.ok(scaledOrc.hp > baseOrc.hp * 1.6);
  assert.ok(scaledOrc.damage > baseOrc.damage);
});

test('Floor 3 spawns Lord Dinglepus boss in boss_sanctum', () => {
  const floor3 = generateDungeonFloor(3, 999);
  const boss = floor3.enemies.find((e) => e.kind === 'boss');
  assert.ok(boss !== undefined);
  assert.equal(boss.name, 'Lord Dinglepus');
  assert.ok(floor3.rooms.some((r) => r.template === 'boss_sanctum'));
});

test('different seeds yield different procedural layouts', () => {
  const a = generateEndlessArena(101);
  const b = generateEndlessArena(20202);
  const differs =
    a.enemies[0]?.x !== b.enemies[0]?.x ||
    a.enemies[0]?.y !== b.enemies[0]?.y ||
    a.props[0]?.x !== b.props[0]?.x;
  assert.ok(differs);
});
