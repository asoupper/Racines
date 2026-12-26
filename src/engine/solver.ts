import {
  getTargetableRootIds,
  growRoot,
  isGoalReached,
  moveCreature,
  retractRoot,
} from './rules';
import { ControlMode, GameState, LevelDef } from './types';

export interface SolverStep {
  segments?: number;
  action: 'left' | 'right' | `grow:${string}` | `retract:${string}`;
  label: string;
}

export interface SolveResult {
  solvable: boolean;
  minSteps: number | null;
  path: SolverStep[];
  exploredStates: number;
  hitLimit: boolean;
}

export function serializeState(level: LevelDef, state: GameState): string {
  const roots = level.roots.map((r) => state.rootLengths[r.id] ?? 0).join(',');
  const blocks = level.blocks
    .map((b) => {
      const p = state.blocks[b.id];
      return `${p.x},${p.y}`;
    })
    .join(';');
  const latches = level.plates
    .filter((p) => p.type === 'latch')
    .map((p) => (state.latchedPlates[p.id] ? '1' : '0'))
    .join('');
  const slabs = (level.slabs ?? [])
    .map((p) => (state.brokenSlabs[`${p.x},${p.y}`] ? '1' : '0'))
    .join('');
  return `${state.creaturePos.x},${state.creaturePos.y}|${roots}|${blocks}|${latches}|${slabs}`;
}

export function solveFromState(
  level: LevelDef,
  initialState: GameState,
  mode: ControlMode,
  maxStates = 35000
): SolveResult {
  if (isGoalReached(level, initialState)) {
    return {
      solvable: true,
      minSteps: 0,
      path: [],
      exploredStates: 1,
      hitLimit: false,
    };
  }

  interface Node {
    state: GameState;
    steps: number;
    parentIdx: number;
    step: SolverStep | null;
  }

  const queue: Node[] = [
    { state: initialState, steps: 0, parentIdx: -1, step: null },
  ];
  const visited = new Set<string>([serializeState(level, initialState)]);

  let head = 0;
  while (head < queue.length && visited.size < maxStates) {
    const current = queue[head];
    const s = current.state;

    // 1. Try walking left and right
    for (const dx of [-1, 1] as const) {
      const moved = moveCreature(level, s, dx);
      if (moved.moved) {
        const key = serializeState(level, moved.state);
        if (!visited.has(key)) {
          visited.add(key);
          const step: SolverStep = {
            action: dx === -1 ? 'left' : 'right',
            label: dx === -1 ? '←' : '→',
          };
          if (isGoalReached(level, moved.state)) {
            return reconstruct(queue, head, step, visited.size);
          }
          queue.push({
            state: moved.state,
            steps: current.steps + 1,
            parentIdx: head,
            step,
          });
        }
      }
    }

    // 2. Try growing / retracting targetable roots
    // Both step-by-step and hold share the exact same tether rule while standing still.
    const targetIds = getTargetableRootIds(level, s, mode);
    for (const rootId of targetIds) {
      const rootDef = level.roots.find((r) => r.id === rootId)!;

      // Grow 1..k segments
      let growState = s;
      for (let count = 1; count <= rootDef.path.length; count++) {
        const res = growRoot(level, growState, rootId, mode);
        if (res.outcome.status !== 'ok') break;
        growState = res.state;
        const key = serializeState(level, growState);
        if (!visited.has(key)) {
          visited.add(key);
          const step: SolverStep = {
            action: `grow:${rootId}`,
            segments: count,
            label: count === 1 ? `+${rootId}` : `+${rootId}×${count}`,
          };
          if (isGoalReached(level, growState)) {
            return reconstruct(queue, head, step, visited.size);
          }
          queue.push({
            state: growState,
            steps: current.steps + 1,
            parentIdx: head,
            step,
          });
        }
      }

      // Retract 1..k segments
      let retState = s;
      for (let count = 1; count <= rootDef.path.length; count++) {
        const res = retractRoot(level, retState, rootId, mode);
        if (res.outcome.status !== 'ok') break;
        retState = res.state;
        const key = serializeState(level, retState);
        if (!visited.has(key)) {
          visited.add(key);
          const step: SolverStep = {
            action: `retract:${rootId}`,
            segments: count,
            label: count === 1 ? `-${rootId}` : `-${rootId}×${count}`,
          };
          if (isGoalReached(level, retState)) {
            return reconstruct(queue, head, step, visited.size);
          }
          queue.push({
            state: retState,
            steps: current.steps + 1,
            parentIdx: head,
            step,
          });
        }
      }
    }

    head++;
  }

  return {
    solvable: false,
    minSteps: null,
    path: [],
    exploredStates: visited.size,
    hitLimit: visited.size >= maxStates,
  };
}

function reconstruct(
  queue: Array<{ parentIdx: number; step: SolverStep | null }>,
  lastParentIdx: number,
  finalStep: SolverStep,
  exploredStates: number
): SolveResult {
  const path: SolverStep[] = [finalStep];
  let idx = lastParentIdx;
  while (idx >= 0) {
    const node = queue[idx];
    if (node.step) path.push(node.step);
    idx = node.parentIdx;
  }
  path.reverse();
  return {
    solvable: true,
    minSteps: path.length,
    path,
    exploredStates,
    hitLimit: false,
  };
}

/**
 * Checks Rule 5:
 * "Si aucune commande n'est atteignable et qu'aucune sortie n'est accessible, l'icône de retour arrière pulse."
 * Also returns false if the puzzle is still solvable from current state.
 */
export function isSoftLocked(
  level: LevelDef,
  state: GameState,
  mode: ControlMode
): boolean {
  if (isGoalReached(level, state)) return false;

  // Quick check: walk/fall BFS without root actions to see if any command or goal is reachable
  const walkVisited = new Set<string>();
  const walkQueue: GameState[] = [state];
  walkVisited.add(`${state.creaturePos.x},${state.creaturePos.y}`);

  let hasAnyUsefulCommand = false;
  let head = 0;
  while (head < walkQueue.length) {
    const curr = walkQueue[head++];
    if (isGoalReached(level, curr)) return false;

    const targets = getTargetableRootIds(level, curr, mode);
    for (const tid of targets) {
      if (growRoot(level, curr, tid, mode).outcome.status === 'ok') {
        hasAnyUsefulCommand = true;
        break;
      }
      if (retractRoot(level, curr, tid, mode).outcome.status === 'ok') {
        hasAnyUsefulCommand = true;
        break;
      }
    }
    if (hasAnyUsefulCommand) break;

    for (const dx of [-1, 1] as const) {
      const m = moveCreature(level, curr, dx);
      if (m.moved) {
        const k = `${m.state.creaturePos.x},${m.state.creaturePos.y}`;
        if (!walkVisited.has(k)) {
          walkVisited.add(k);
          walkQueue.push(m.state);
        }
      }
    }
  }

  if (!hasAnyUsefulCommand) return true;

  // Bounded solvability check to detect subtle resource dead-ends
  const check = solveFromState(level, state, mode, 4500);
  return !check.solvable && !check.hitLimit;
}
