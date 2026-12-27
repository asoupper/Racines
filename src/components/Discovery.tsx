import React from 'react';
import {
  getZoneAt,
  getRootCommandPoint,
  getTargetableRootIds,
  getWaterStatus,
} from '../engine/rules';
import { nextLesson } from './tutorial';
import { solveFromState } from '../engine/solver';
import type { ActionLogEntry, ControlMode, GameState, LevelDef } from '../engine/types';

type Gesture = ActionLogEntry['action'] | 'dry' | 'blocked' | 'fall' | 'preview' | 'enter';
type Prompt = { keycap?: string; firstSteps?: boolean; button?: string; instruction?: string; thought?: string; seed?: string; delay?: number };
const storageKey = 'racines.discovery.1';
function learnedGestures(): Gesture[] {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(data)) return data;
  } catch {
    /* Private session */
  }
  return [];
}

export function useDiscovery(
  level: LevelDef,
  state: GameState,
  target: string | null,
  mode: ControlMode,
  locked: boolean,
  active: boolean,
  canUndo: boolean,
  risky: boolean,
  guided: boolean,
  dryZone?: string
) {
  const enabled = React.useRef(active);
  enabled.current = active;
  const [seen, setSeen] = React.useState(learnedGestures);
  const [event, setEvent] = React.useState({ action: 'enter' as Gesture, count: 0 });
  const [mature, setMature] = React.useState<typeof event | null>(null);
  const [answer, setAnswer] = React.useState('');
  const report = React.useCallback((action: Gesture) => {
    setEvent((old) => ({ action, count: old.action === action ? old.count + 1 : 1 }));
    setAnswer('');
    if (enabled.current && !['enter', 'fall', 'blocked', 'dry'].includes(action))
      setSeen((old) => (old.includes(action) ? old : [...old, action]));
  }, []);
  React.useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(seen));
    } catch {
      /* Session only */
    }
  }, [seen]);
  React.useEffect(() => setAnswer(''), [level, state, mode]);

  const { x, y } = state.creaturePos;
  const n = level.index;
  const tutorial = active && guided && n >= 1 && n <= 3;
  const route = React.useMemo(
    () => tutorial ? solveFromState(level, state, mode, 4500) : null,
    [tutorial, level, state, mode]
  );
  const length = (id: string) => state.rootLengths[id] ?? 0;
  const empty =
    level.zones.length === 1 && getWaterStatus(level, state)[level.zones[0].id].remainingDrops === 0;
  const multiple = getTargetableRootIds(level, state, mode).length > 1;
  const { action, count } = event;
  const mistake = action === 'blocked' || action === 'dry';
  const later = mature === event;
  const undo = { button: 'Annuler', instruction: 'U · Annuler le dernier geste' };
  // Idle time alone never advances to a solution. Only explain a situation the player has reached.
  function choose(): Prompt {
    if (!active) return {};
    if (route && !route.hitLimit)
      return nextLesson(n, state, target, route.path[0], canUndo) ?? {};
    if (n !== 1 && (action === 'reset' || action === 'undo')) return {};
    if (action === 'fall')
      return { ...(!seen.includes('undo') ? undo : {}), thought: 'La pierre m’a ramenée à l’abri.' };
    if (locked && canUndo)
      return count >= 2 && mistake
        ? { button: 'Recommencer', instruction: 'R · Recommencer la salle, ou U pour annuler' }
        : { ...undo, thought: 'Je ne peux plus passer par ici…' };
    if (n === 5 && state.latchedPlates.p1 && action === 'retract' && length('C') === 0)
      return { thought: 'Cette pierre se souvient.' };
    if (action === 'dry' || (n === 5 && empty && state.latchedPlates.p1)) {
      const root = level.roots.find((r) =>
        r.path
          .slice(0, length(r.id))
          .some((pt) => action !== 'dry' || getZoneAt(level, pt.x, pt.y) === dryZone)
      );
      return {
        seed: root?.id,
        button: root && target === root.id ? 'Rétracter' : undefined,
        thought: count > 1 || later ? 'L’eau est encore dans les tiges…' : undefined,
        instruction:
          action === 'dry' && count >= 3 ? '↓ · Rétracte une tige pour récupérer son eau' : undefined,
      };
    }
    if (mistake && count >= 3)
      return { button: 'Aide', instruction: '? · Demande un indice si tu le souhaites' };
    if (multiple && !seen.includes('switch_target'))
      return { button: 'Cible', instruction: 'Tab · Changer de graine', delay: 800 };
    if (n >= 3 && risky && !seen.includes('preview') && action !== 'retract')
      return { button: 'Aperçu', instruction: 'Maintiens Maj pour voir ce qui tombera', delay: 1200 };
    return {};
  }
  const prompt = choose();
  if (prompt.thought && prompt.instruction) prompt.delay = 1800;
  React.useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => setMature(event), 4200);
    return () => clearTimeout(timer);
  }, [event, active]);
  function requestHint() {
    const result = solveFromState(level, state, mode, 35000);
    const step = result.path[0];
    if (!step) {
      setAnswer(
        result.hitLimit
          ? 'La recherche n’a pas abouti. Essaie l’aperçu avant de rétracter.'
          : result.solvable
            ? 'La sortie est atteinte.'
            : 'Aucun passage depuis cette position. Annule un geste ou recommence.'
      );
      return;
    }
    if (step.action === 'left' || step.action === 'right') {
      setAnswer('Avance d’une case vers la ' + (step.action === 'left' ? 'gauche.' : 'droite.'));
      return;
    }
    const id = step.action.slice(step.action.indexOf(':') + 1);
    const pt = getRootCommandPoint(level, state, id);
    const horizontal = pt.x === x ? '' : Math.abs(pt.x - x) + ' à ' + (pt.x > x ? 'droite' : 'gauche');
    const vertical = pt.y === y ? '' : Math.abs(pt.y - y) + (pt.y > y ? ' au-dessus' : ' en dessous');
    const where = [horizontal, vertical].filter(Boolean).join(', ') || 'ici';
    const ids = getTargetableRootIds(level, state, mode);
    const turns = (ids.indexOf(id) - ids.indexOf(target ?? '') + ids.length) % ids.length;
    const select = turns ? 'Appuie ' + turns + ' fois sur Tab. ' : '';
    const verb = step.action.startsWith('grow:') ? 'Fais pousser' : 'Rétracte';
    setAnswer(
      select +
        verb +
        ' la plante (' +
        where +
        ') de ' +
        step.segments +
        ' case' +
        (step.segments === 1 ? '' : 's') +
        '.'
    );
  }
  return { prompt, event, report, answer, requestHint };
}
