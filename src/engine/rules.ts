import {
  ControlMode,
  GameState,
  GrowOutcome,
  LevelDef,
  Point,
  RetractOutcome,
  RetractionPreview,
  RootDef,
  WaterStatus,
} from './types';

export function cloneState(state: GameState): GameState {
  return {
    creaturePos: { ...state.creaturePos },
    lastSafePos: { ...state.lastSafePos },
    facing: state.facing,
    rootLengths: { ...state.rootLengths },
    blocks: Object.fromEntries(
      Object.entries(state.blocks).map(([k, v]) => [k, { ...v }])
    ),
    latchedPlates: { ...state.latchedPlates },
    brokenSlabs: { ...state.brokenSlabs },
  };
}

export function createInitialState(level: LevelDef): GameState {
  const rootLengths: Record<string, number> = {};
  for (const r of level.roots) {
    rootLengths[r.id] = r.startLength ?? 0;
  }
  const latchedPlates: Record<string, boolean> = {};
  for (const p of level.plates) {
    if (p.type !== 'latch') continue;
    const covered = level.roots.some((r) =>
      r.path
        .slice(0, r.startLength ?? 0)
        .some((pt) => pt.x === p.pos.x && pt.y === p.pos.y)
    );
    if (covered) latchedPlates[p.id] = true;
  }
  const blocks: Record<string, Point> = {};
  for (const b of level.blocks) {
    blocks[b.id] = { ...b.startPos };
  }
  return {
    creaturePos: { ...level.startPos },
    lastSafePos: { ...level.startPos },
    facing: 1,
    rootLengths,
    blocks,
    latchedPlates,
    brokenSlabs: {},
  };
}

export function getZoneAt(level: LevelDef, x: number, y: number): string {
  for (const z of level.zones) {
    if (z.contains(x, y)) return z.id;
  }
  return level.zones[0].id;
}

export function getActiveSegmentsMap(
  level: LevelDef,
  state: GameState
): Map<string, { rootId: string; index: number; zoneId: string }> {
  const map = new Map<string, { rootId: string; index: number; zoneId: string }>();
  for (const root of level.roots) {
    const len = state.rootLengths[root.id] ?? 0;
    for (let i = 0; i < len; i++) {
      const pt = root.path[i];
      map.set(`${pt.x},${pt.y}`, {
        rootId: root.id,
        index: i,
        zoneId: getZoneAt(level, pt.x, pt.y),
      });
    }
  }
  return map;
}

export function getWaterStatus(
  level: LevelDef,
  state: GameState
): Record<string, WaterStatus> {
  const used: Record<string, number> = {};
  const bonus: Record<string, number> = {};
  for (const z of level.zones) {
    used[z.id] = 0;
    bonus[z.id] = 0;
  }
  for (const b of level.blocks) {
    if (b.kind === 'water') {
      const pos = state.blocks[b.id];
      if (pos) {
        const zid = getZoneAt(level, pos.x, pos.y);
        bonus[zid] = (bonus[zid] ?? 0) + 1;
      }
    }
  }
  for (const root of level.roots) {
    const len = state.rootLengths[root.id] ?? 0;
    for (let i = 0; i < len; i++) {
      const pt = root.path[i];
      const zid = getZoneAt(level, pt.x, pt.y);
      used[zid] = (used[zid] ?? 0) + 1;
    }
  }
  const result: Record<string, WaterStatus> = {};
  for (const z of level.zones) {
    const maxD = z.maxDrops + (bonus[z.id] ?? 0);
    const u = used[z.id] ?? 0;
    result[z.id] = {
      maxDrops: maxD,
      usedDrops: u,
      remainingDrops: Math.max(0, maxD - u),
    };
  }
  return result;
}

export function isPlateActive(
  level: LevelDef,
  state: GameState,
  plateId: string,
  segments?: Map<string, { rootId: string; index: number; zoneId: string }>
): boolean {
  const plate = level.plates.find((p) => p.id === plateId);
  if (!plate) return false;
  if (plate.type === 'latch') {
    return Boolean(state.latchedPlates[plate.id]);
  }
  if (plate.type === 'dry') {
    const zid = plate.zoneId ?? getZoneAt(level, plate.pos.x, plate.pos.y);
    const water = getWaterStatus(level, state);
    return (water[zid]?.remainingDrops ?? 1) === 0;
  }
  if (plate.type === 'full') {
    const zid = plate.zoneId ?? getZoneAt(level, plate.pos.x, plate.pos.y);
    return getWaterStatus(level, state)[zid]?.usedDrops === 0;
  }
  if (plate.type === 'weight') {
    return (
      (state.creaturePos.x === plate.pos.x && state.creaturePos.y === plate.pos.y) ||
      getBlockAt(state, plate.pos.x, plate.pos.y) !== null
    );
  }
  const segMap = segments ?? getActiveSegmentsMap(level, state);
  return segMap.has(`${plate.pos.x},${plate.pos.y}`);
}

export function isDoorOpen(
  level: LevelDef,
  state: GameState,
  doorId: string,
  segments?: Map<string, { rootId: string; index: number; zoneId: string }>
): boolean {
  const door = level.doors.find((d) => d.id === doorId);
  if (!door) return false;
  return isPlateActive(level, state, door.linkedPlateId, segments);
}

export function getBlockAt(
  state: GameState,
  x: number,
  y: number
): string | null {
  for (const [id, pos] of Object.entries(state.blocks)) {
    if (pos.x === x && pos.y === y) return id;
  }
  return null;
}

export function isInBounds(level: LevelDef, x: number, y: number): boolean {
  return x >= 0 && x < level.width && y >= 0 && y < level.height;
}

/** Dalle fendue encore en place. */
export function isIntactSlab(level: LevelDef, state: GameState, x: number, y: number): boolean {
  return (
    !state.brokenSlabs[`${x},${y}`] &&
    Boolean(level.slabs?.some((p) => p.x === x && p.y === y))
  );
}

export function isSolidForSupport(
  level: LevelDef,
  state: GameState,
  x: number,
  y: number,
  segments?: Map<string, { rootId: string; index: number; zoneId: string }>
): boolean {
  if (!isInBounds(level, x, y)) return false;
  const cell = level.cells[y][x];
  if (cell === 'stone') return true;
  if (isIntactSlab(level, state, x, y)) return true;
  const door = level.doors.find((d) => d.pos.x === x && d.pos.y === y);
  if (door && !isDoorOpen(level, state, door.id, segments)) return true;
  const segMap = segments ?? getActiveSegmentsMap(level, state);
  if (segMap.has(`${x},${y}`)) return true;
  if (getBlockAt(state, x, y) !== null) return true;
  return false;
}

export function isPassableForCreature(
  level: LevelDef,
  state: GameState,
  x: number,
  y: number,
  segments?: Map<string, { rootId: string; index: number; zoneId: string }>
): boolean {
  if (!isInBounds(level, x, y)) return false;
  const cell = level.cells[y][x];
  if (cell === 'stone') return false;
  if (isIntactSlab(level, state, x, y)) return false;
  const door = level.doors.find((d) => d.pos.x === x && d.pos.y === y);
  if (door && !isDoorOpen(level, state, door.id, segments)) return false;
  const segMap = segments ?? getActiveSegmentsMap(level, state);
  if (segMap.has(`${x},${y}`)) return false;
  if (getBlockAt(state, x, y) !== null) return false;
  return true;
}

export function isGoalAt(
  level: LevelDef,
  state: GameState,
  x: number,
  y: number,
  segments?: Map<string, { rootId: string; index: number; zoneId: string }>
): boolean {
  if (!isInBounds(level, x, y)) return false;
  if (level.cells[y][x] === 'exit') return true;
  const door = level.doors.find((d) => d.pos.x === x && d.pos.y === y);
  if (door && door.isExit !== false && isDoorOpen(level, state, door.id, segments)) return true;
  return false;
}

export function isGoalReached(level: LevelDef, state: GameState): boolean {
  return isGoalAt(level, state, state.creaturePos.x, state.creaturePos.y);
}

export function applyBlockGravity(level: LevelDef, state: GameState): void {
  const segments = getActiveSegmentsMap(level, state);
  // Sort blocks bottom-to-top so stacked blocks settle correctly
  const ids = Object.keys(state.blocks).sort(
    (a, b) => state.blocks[a].y - state.blocks[b].y
  );
  for (const id of ids) {
    let pos = { ...state.blocks[id] };
    while (pos.y > 0) {
      const belowY = pos.y - 1;
      const belowCell = level.cells[belowY][pos.x];
      if (belowCell === 'void') {
        // Keep block above void? In practice blocks land on stone/pillars.
        break;
      }
      // `pos` suit la chute dans l'état lui-même : les pédales et les portes la voient.
      if (isSolidForSupport(level, state, pos.x, belowY, segments)) {
        break;
      }
      if (state.creaturePos.x === pos.x && state.creaturePos.y === belowY) {
        break;
      }
      pos = { x: pos.x, y: belowY };
      state.blocks[id] = pos;
    }
  }
}

export function applyCreatureGravity(level: LevelDef, state: GameState): void {
  const segments = getActiveSegmentsMap(level, state);
  let pos = { ...state.creaturePos };
  for (let steps = 0; steps < level.height + 2; steps++) {
    if (isGoalAt(level, state, pos.x, pos.y, segments)) {
      state.creaturePos = pos;
      return;
    }
    if (level.cells[pos.y][pos.x] === 'void') {
      // Fell into void -> return to last safe support
      state.creaturePos = { ...state.lastSafePos };
      return;
    }
    if (pos.y === 0) {
      // Bottom of map without solid ground below
      state.creaturePos = { ...state.lastSafePos };
      return;
    }
    if (isSolidForSupport(level, state, pos.x, pos.y - 1, segments)) {
      state.creaturePos = pos;
      state.lastSafePos = { ...pos };
      return;
    }
    pos = { x: pos.x, y: pos.y - 1 };
    if (level.cells[pos.y][pos.x] === 'void') {
      state.creaturePos = { ...state.lastSafePos };
      return;
    }
  }
  state.creaturePos = { ...state.lastSafePos };
}

/**
 * Fait tomber ce qui n'est plus porté. Une chute peut enfoncer ou relâcher une pédale,
 * donc ouvrir une porte qui portait autre chose : on recommence jusqu'à l'équilibre.
 */
function settle(level: LevelDef, state: GameState): void {
  const key = () =>
    `${state.creaturePos.x},${state.creaturePos.y}|` +
    Object.values(state.blocks).map((p) => `${p.x},${p.y}`).join(';');
  for (let i = 0; i < 8; i++) {
    const before = key();
    applyBlockGravity(level, state);
    applyCreatureGravity(level, state);
    if (key() === before) return;
  }
}

/** La dalle fendue que la créature vient de quitter tombe, puis tout se repose. */
function finishAction(level: LevelDef, before: GameState, state: GameState): void {
  settle(level, state);
  const from = before.creaturePos;
  if (
    (state.creaturePos.x !== from.x || state.creaturePos.y !== from.y) &&
    isIntactSlab(level, state, from.x, from.y - 1)
  ) {
    state.brokenSlabs[`${from.x},${from.y - 1}`] = true;
    settle(level, state);
  }
}

export function moveCreature(
  level: LevelDef,
  state: GameState,
  dx: -1 | 1
): { state: GameState; moved: boolean; fellToVoid: boolean } {
  const next = cloneState(state);
  next.facing = dx;
  const targetX = next.creaturePos.x + dx;
  const targetY = next.creaturePos.y;
  const segments = getActiveSegmentsMap(level, next);

  if (!isPassableForCreature(level, next, targetX, targetY, segments)) {
    return { state: next, moved: false, fellToVoid: false };
  }

  const prevSafe = { ...next.lastSafePos };
  next.creaturePos = { x: targetX, y: targetY };
  finishAction(level, state, next);

  const fellToVoid =
    next.creaturePos.x === prevSafe.x &&
    next.creaturePos.y === prevSafe.y &&
    (targetX !== prevSafe.x || targetY !== prevSafe.y);

  return { state: next, moved: true, fellToVoid };
}

/**
 * Returns the visual command point for a root:
 * if grown and tip is within halo (or in global mode), returns tip;
 * if grown and tip is outside halo while seed is inside halo, returns seed.
 */
export function getRootCommandPoint(level: LevelDef, state: GameState, rootId: string): Point {
  const root = level.roots.find((r) => r.id === rootId);
  if (!root) return { x: -99, y: -99 };
  const len = state.rootLengths[rootId] ?? 0;
  const seed = root.conduitPos ?? root.seedPos;
  if (len === 0) return seed;
  const tip = root.path[len - 1];
  if (chebyshevDistance(state.creaturePos, tip) <= 2) return tip;
  if (chebyshevDistance(state.creaturePos, seed) <= 2) return seed;
  return tip;
}

export function chebyshevDistance(a: Point, b: Point): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

export function isGraftFed(
  level: LevelDef,
  state: GameState,
  root: RootDef,
  segments?: Map<string, { rootId: string; index: number; zoneId: string }>
): boolean {
  if (!root.isGraft) return true;
  const segMap = segments ?? getActiveSegmentsMap(level, state);
  const seg = segMap.get(`${root.seedPos.x},${root.seedPos.y}`);
  return Boolean(seg && seg.rootId !== root.id);
}

function isSingleRootInRange(
  level: LevelDef,
  state: GameState,
  rootId: string,
  mode: ControlMode
): boolean {
  const root = level.roots.find((r) => r.id === rootId);
  if (!root) return false;
  if (!isGraftFed(level, state, root)) return false;
  if (mode === 'global') return true;
  if (chebyshevDistance(state.creaturePos, root.conduitPos ?? root.seedPos) <= 2) return true;
  const len = state.rootLengths[rootId] ?? 0;
  if (len > 0 && chebyshevDistance(state.creaturePos, root.path[len - 1]) <= 2) {
    return true;
  }
  return false;
}

/** Une plante jumelle répond dès que l'une des deux est à portée. */
export function isRootInRange(
  level: LevelDef,
  state: GameState,
  rootId: string,
  mode: ControlMode
): boolean {
  if (isSingleRootInRange(level, state, rootId, mode)) return true;
  const twinId = level.roots.find((r) => r.id === rootId)?.twinId;
  return twinId !== undefined && isSingleRootInRange(level, state, twinId, mode);
}

export function getTargetableRootIds(
  level: LevelDef,
  state: GameState,
  mode: ControlMode
): string[] {
  return level.roots
    // Deux jumelles ne font qu'une cible : la première déclarée.
    .filter(
      (r, i) =>
        !r.twinId || level.roots.findIndex((t) => t.id === r.twinId) > i
    )
    .filter((r) => isRootInRange(level, state, r.id, mode))
    .map((r) => r.id);
}

export function pickPreferredTarget(
  level: LevelDef,
  state: GameState,
  mode: ControlMode,
  currentTargetId: string | null
): string | null {
  const inRange = getTargetableRootIds(level, state, mode);
  if (inRange.length === 0) return null;
  if (currentTargetId && inRange.includes(currentTargetId)) {
    return currentTargetId;
  }
  // Sort by: in facing direction preference, then closest Chebyshev, then closest Manhattan
  const sorted = [...inRange].sort((a, b) => {
    const ptA = getRootCommandPoint(level, state, a);
    const ptB = getRootCommandPoint(level, state, b);
    const dirMatchA =
      (ptA.x - state.creaturePos.x) * state.facing >= 0 ? 0 : 1;
    const dirMatchB =
      (ptB.x - state.creaturePos.x) * state.facing >= 0 ? 0 : 1;
    if (dirMatchA !== dirMatchB) return dirMatchA - dirMatchB;

    const chebA = chebyshevDistance(state.creaturePos, ptA);
    const chebB = chebyshevDistance(state.creaturePos, ptB);
    if (chebA !== chebB) return chebA - chebB;

    const manA =
      Math.abs(state.creaturePos.x - ptA.x) +
      Math.abs(state.creaturePos.y - ptA.y);
    const manB =
      Math.abs(state.creaturePos.x - ptB.x) +
      Math.abs(state.creaturePos.y - ptB.y);
    return manA - manB;
  });
  return sorted[0];
}

export function growRoot(
  level: LevelDef,
  state: GameState,
  rootId: string,
  mode: ControlMode
): { state: GameState; outcome: GrowOutcome } {
  const root = level.roots.find((r) => r.id === rootId);
  if (!root) return { state, outcome: { status: 'blocked', tipPos: { x: 0, y: 0 } } };

  if (!isRootInRange(level, state, rootId, mode)) {
    return { state, outcome: { status: 'out_of_range' } };
  }
  const first = extendRoot(level, state, root);
  if (first.outcome.status !== 'ok') return { state, outcome: first.outcome };
  const outcome = { ...first.outcome };
  let next = first.state;

  const twin = level.roots.find((r) => r.id === root.twinId);
  if (twin) {
    const second = extendRoot(level, next, twin);
    if (second.outcome.status !== 'ok') return { state, outcome: second.outcome };
    next = second.state;
    outcome.pushedBlock ||= second.outcome.pushedBlock;
    outcome.latchedPlate ||= second.outcome.latchedPlate;
    outcome.carriedCreature ||= second.outcome.carriedCreature;
  }

  finishAction(level, state, next);

  // Une pierre d'eau ne quitte pas une veine qui a besoin de sa goutte.
  if (outcome.pushedBlock && level.blocks.some((b) => b.kind === 'water')) {
    const water = getWaterStatus(level, next);
    if (level.zones.some((z) => water[z.id].usedDrops > water[z.id].maxDrops)) {
      const len = state.rootLengths[rootId] ?? 0;
      return {
        state,
        outcome: {
          status: 'blocked',
          tipPos: len === 0 ? root.seedPos : root.path[len - 1],
        },
      };
    }
  }

  return { state: next, outcome };
}

/** Ajoute un segment sans faire retomber quoi que ce soit. */
function extendRoot(
  level: LevelDef,
  state: GameState,
  root: RootDef
): { state: GameState; outcome: GrowOutcome } {
  const rootId = root.id;

  const len = state.rootLengths[rootId] ?? 0;
  if (len >= root.path.length) {
    return { state, outcome: { status: 'max' } };
  }

  const nextCell = root.path[len];
  const prevCell = len === 0 ? root.seedPos : root.path[len - 1];
  const water = getWaterStatus(level, state);
  const zoneId = getZoneAt(level, nextCell.x, nextCell.y);

  if (water[zoneId].remainingDrops <= 0) {
    return { state, outcome: { status: 'dry', zoneId, tipPos: prevCell } };
  }

  const nextState = cloneState(state);
  const segments = getActiveSegmentsMap(level, nextState);

  if (!isInBounds(level, nextCell.x, nextCell.y)) {
    return { state, outcome: { status: 'blocked', tipPos: prevCell } };
  }
  const cellKind = level.cells[nextCell.y][nextCell.x];
  if (
    cellKind === 'stone' ||
    cellKind === 'void' ||
    isIntactSlab(level, state, nextCell.x, nextCell.y)
  ) {
    return { state, outcome: { status: 'blocked', tipPos: prevCell } };
  }
  const doorAtNext = level.doors.find(
    (d) => d.pos.x === nextCell.x && d.pos.y === nextCell.y
  );
  if (doorAtNext && !isDoorOpen(level, nextState, doorAtNext.id, segments)) {
    return { state, outcome: { status: 'blocked', tipPos: prevCell } };
  }
  if (segments.has(`${nextCell.x},${nextCell.y}`)) {
    return { state, outcome: { status: 'blocked', tipPos: prevCell } };
  }

  // Check if creature occupies nextCell
  let carriedCreature = false;
  if (
    nextState.creaturePos.x === nextCell.x &&
    nextState.creaturePos.y === nextCell.y
  ) {
    const isGrowingUpFromUnderCreature =
      prevCell.x === nextState.creaturePos.x &&
      prevCell.y === nextState.creaturePos.y - 1 &&
      nextCell.x === prevCell.x &&
      nextCell.y === prevCell.y + 1;

    if (!isGrowingUpFromUnderCreature) {
      return { state, outcome: { status: 'blocked', tipPos: prevCell } };
    }
    const liftY = nextCell.y + 1;
    if (!isPassableForCreature(level, nextState, nextCell.x, liftY, segments)) {
      return { state, outcome: { status: 'blocked', tipPos: prevCell } };
    }
    nextState.creaturePos = { x: nextCell.x, y: liftY };
    nextState.lastSafePos = { x: nextCell.x, y: liftY };
    carriedCreature = true;
  }

  // Check if a block occupies nextCell
  let pushedBlock = false;
  const blockId = getBlockAt(nextState, nextCell.x, nextCell.y);
  if (blockId) {
    const dx = nextCell.x - prevCell.x;
    const dy = nextCell.y - prevCell.y;
    const pushTo = { x: nextCell.x + dx, y: nextCell.y + dy };
    if (!isInBounds(level, pushTo.x, pushTo.y)) {
      return { state, outcome: { status: 'blocked', tipPos: prevCell } };
    }
    const destKind = level.cells[pushTo.y][pushTo.x];
    if (destKind === 'stone' || isIntactSlab(level, state, pushTo.x, pushTo.y)) {
      return { state, outcome: { status: 'blocked', tipPos: prevCell } };
    }
    const doorAtPush = level.doors.find(
      (d) => d.pos.x === pushTo.x && d.pos.y === pushTo.y
    );
    if (doorAtPush && !isDoorOpen(level, nextState, doorAtPush.id, segments)) {
      return { state, outcome: { status: 'blocked', tipPos: prevCell } };
    }
    if (segments.has(`${pushTo.x},${pushTo.y}`)) {
      return { state, outcome: { status: 'blocked', tipPos: prevCell } };
    }
    if (getBlockAt(nextState, pushTo.x, pushTo.y) !== null) {
      return { state, outcome: { status: 'blocked', tipPos: prevCell } };
    }
    if (
      nextState.creaturePos.x === pushTo.x &&
      nextState.creaturePos.y === pushTo.y
    ) {
      return { state, outcome: { status: 'blocked', tipPos: prevCell } };
    }
    nextState.blocks[blockId] = pushTo;
    pushedBlock = true;
  }

  // Commit segment growth
  nextState.rootLengths[rootId] = len + 1;

  // Check latching plate
  let latchedPlate = false;
  const plate = level.plates.find(
    (p) => p.pos.x === nextCell.x && p.pos.y === nextCell.y
  );
  if (plate && plate.type === 'latch' && !nextState.latchedPlates[plate.id]) {
    nextState.latchedPlates[plate.id] = true;
    latchedPlate = true;
  }

  return {
    state: nextState,
    outcome: { status: 'ok', pushedBlock, latchedPlate, carriedCreature },
  };
}

export function retractRoot(
  level: LevelDef,
  state: GameState,
  rootId: string,
  mode: ControlMode
): { state: GameState; outcome: RetractOutcome } {
  const root = level.roots.find((r) => r.id === rootId);
  if (!root) return { state, outcome: { status: 'min' } };

  const len = state.rootLengths[rootId] ?? 0;
  if (len === 0) return { state, outcome: { status: 'min' } };

  if (!isRootInRange(level, state, rootId, mode)) {
    return { state, outcome: { status: 'out_of_range' } };
  }

  const removedCell = root.path[len - 1];
  const freedZoneId = getZoneAt(level, removedCell.x, removedCell.y);

  const nextState = cloneState(state);
  nextState.rootLengths[rootId] = len - 1;
  if (root.twinId) {
    nextState.rootLengths[root.twinId] = Math.max(0, (nextState.rootLengths[root.twinId] ?? 0) - 1);
  }

  // Cascade-wilt any graft roots that are no longer fed by an active segment
  let wilted = true;
  while (wilted) {
    wilted = false;
    const segs = getActiveSegmentsMap(level, nextState);
    for (const r of level.roots) {
      if (r.isGraft && (nextState.rootLengths[r.id] ?? 0) > 0) {
        if (!isGraftFed(level, nextState, r, segs)) {
          nextState.rootLengths[r.id] = 0;
          wilted = true;
        }
      }
    }
  }

  finishAction(level, state, nextState);

  return { state: nextState, outcome: { status: 'ok', freedZoneId } };
}

export function getRetractionPreview(
  level: LevelDef,
  state: GameState,
  rootId: string | null
): RetractionPreview | null {
  if (!rootId) return null;
  const root = level.roots.find((r) => r.id === rootId);
  if (!root) return null;
  const len = state.rootLengths[rootId] ?? 0;
  if (len === 0) return null;

  const segmentPos = root.path[len - 1];
  const zoneId = getZoneAt(level, segmentPos.x, segmentPos.y);

  // Simulate post-retraction lengths to identify any cascading wilted graft segments
  const simState = cloneState(state);
  simState.rootLengths[rootId] = len - 1;
  const cascadingSegments: Point[] = [];
  const twin = level.roots.find((r) => r.id === root.twinId);
  if (twin && (state.rootLengths[twin.id] ?? 0) > 0) {
    simState.rootLengths[twin.id] -= 1;
    cascadingSegments.push(twin.path[simState.rootLengths[twin.id]]);
  }
  let wilted = true;
  while (wilted) {
    wilted = false;
    const segs = getActiveSegmentsMap(level, simState);
    for (const r of level.roots) {
      const rLen = simState.rootLengths[r.id] ?? 0;
      if (r.isGraft && rLen > 0 && !isGraftFed(level, simState, r, segs)) {
        for (let i = 0; i < rLen; i++) {
          cascadingSegments.push(r.path[i]);
        }
        simState.rootLengths[r.id] = 0;
        wilted = true;
      }
    }
  }

  const allRemoved = [segmentPos, ...cascadingSegments];
  const removedZones = new Set(
    allRemoved.map((pt) => getZoneAt(level, pt.x, pt.y))
  );

  const affectedCreature = allRemoved.some(
    (pt) =>
      state.creaturePos.x === pt.x &&
      state.creaturePos.y === pt.y + 1
  );

  const affectedBlockIds: string[] = [];
  for (const [id, bPos] of Object.entries(state.blocks)) {
    if (allRemoved.some((pt) => bPos.x === pt.x && bPos.y === pt.y + 1)) {
      affectedBlockIds.push(id);
    }
  }

  const deactivatingPlateIds: string[] = [];
  const closingDoorIds: string[] = [];
  for (const plate of level.plates) {
    const heldAffected =
      plate.type === 'held' &&
      allRemoved.some((pt) => plate.pos.x === pt.x && plate.pos.y === pt.y);
    const dryZoneId =
      plate.type === 'dry'
        ? plate.zoneId ?? getZoneAt(level, plate.pos.x, plate.pos.y)
        : null;
    const dryAffected =
      dryZoneId !== null &&
      removedZones.has(dryZoneId) &&
      isPlateActive(level, state, plate.id);
    if (heldAffected || dryAffected) {
      deactivatingPlateIds.push(plate.id);
      for (const door of level.doors) {
        if (door.linkedPlateId === plate.id) {
          closingDoorIds.push(door.id);
        }
      }
    }
  }

  return {
    rootId,
    segmentPos,
    zoneId,
    cascadingSegments,
    affectedCreature,
    affectedBlockIds,
    deactivatingPlateIds,
    closingDoorIds,
  };
}
