import { nextWalkBeat } from './components/bruineMotion';
import { beginInvocation, segmentMs, timing, waitForWater, type Invocation } from './components/invocation';
import { useDiscovery } from './components/Discovery';
import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Eye,
  CircleHelp,
  Maximize,
  Minimize,
  Pause,
  X,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameCanvas } from './components/GameCanvas';
import { PlaytestDrawer, RoomSelect } from './components/PlaytestDrawer';
import { soundEngine } from './engine/audio';
import { getChapterForLevel, LEVELS } from './engine/levels';
import {
  createInitialState,
  getRetractionPreview,
  getTargetableRootIds,
  growRoot,
  isGoalReached,
  isPlateActive,
  moveCreature,
  pickPreferredTarget,
  retractRoot,
} from './engine/rules';
import { isSoftLocked, SolverStep } from './engine/solver';
import { ActionLogEntry, ControlMode, GameState, Point } from './engine/types';
import { EPILOGUE, getStoryLine } from './story';
import { loadProgress, RoomStats, saveProgress } from './progress';

export default function App() {
  const [savedProgress] = React.useState(() => loadProgress(LEVELS.map((l) => l.id)));
  const [levelIdx, setLevelIdx] = React.useState(() =>
    Math.max(
      0,
      LEVELS.findIndex((l) => l.id === savedProgress.levelId)
    )
  );
  const level = LEVELS[levelIdx];
  const season = levelIdx / Math.max(1, LEVELS.length - 1);
  React.useEffect(() => {
    soundEngine.setProgress(season);
  }, [season]);

  React.useEffect(() => {
    const start = () => soundEngine.unlock();
    window.addEventListener('pointerdown', start, true);
    window.addEventListener('keydown', start, true);
    return () => {
      window.removeEventListener('pointerdown', start, true);
      window.removeEventListener('keydown', start, true);
      soundEngine.stopScene();
    };
  }, []);

  const [drawerOpen, setDrawerOpen] = React.useState(
    () => new URLSearchParams(location.search).get('debug') === '1'
  );
  const [debugMode, setMode] = React.useState<ControlMode>('halo');
  const mode = drawerOpen ? debugMode : 'halo';
  const [state, setState] = React.useState<GameState>(() => createInitialState(level));
  const switchOn = level.plates.length === 1 && isPlateActive(level, state, level.plates[0].id);
  const roomHints: Record<number, string> = {
    3: switchOn
      ? 'Porte ouverte tant que la racine reste sur le losange.'
      : 'Fais pousser une racine sur le losange et laisse-la en place.',
    4: 'Si Bruine tombe sur les pieux, elle revient au dernier endroit sûr.',
    5: switchOn
      ? 'Déclic ! La porte reste ouverte, même si tu rétractes la racine.'
      : 'Touche le croissant avec une racine. La porte restera ouverte.',
  };
  const [undoStack, setUndoStack] = React.useState<GameState[]>([]);
  const [selectedTargetId, setSelectedTargetId] = React.useState<string | null>(() =>
    pickPreferredTarget(level, createInitialState(level), 'halo', null)
  );
  const [volume, setVolume] = React.useState(() => {
    try {
      const saved = Number(localStorage.getItem('racines.volume') ?? 70);
      if (Number.isInteger(saved) && saved >= 0 && saved <= 100) return saved;
    } catch {
      /* Private browsing may disable storage. */
    }
    return 70;
  });
  const [muted, setMuted] = React.useState(false);
  React.useEffect(() => {
    soundEngine.setVolume(volume / 100);
    try {
      localStorage.setItem('racines.volume', String(volume));
    } catch {
      /* Session only */
    }
  }, [volume]);
  const [grid, setGrid] = React.useState(false);
  const [coords, setCoords] = React.useState(false);
  const [menu, setMenu] = React.useState<'pause' | 'help' | null>(null);
  const [soundOpen, setSoundOpen] = React.useState(false);
  const soundPanel = React.useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = React.useState(Boolean(document.fullscreenElement));
  const [notice, setNotice] = React.useState('');
  const [destination, setDestination] = React.useState(levelIdx);
  const stage = React.useRef<HTMLDivElement>(null);
  const dialog = React.useRef<HTMLDialogElement>(null);
  const [showRetractPreview, setShowRetractPreview] = React.useState(false);
  const [dryPulse, setDryPulse] = React.useState<{
    zoneId: string;
    tipPos: Point;
    key: number;
  } | null>(null);
  const [inspectedMechanism, setInspectedMechanism] = React.useState<string | null>(null);

  const [logs, setLogs] = React.useState<ActionLogEntry[]>([]);
  const [roomStats, setRoomStats] = React.useState<Record<string, RoomStats>>(savedProgress.roomStats);

  React.useEffect(() => {
    saveProgress({ levelId: level.id, roomStats });
  }, [level.id, roomStats]);

  // Refs for hold-to-grow / hold-to-retract intervals (0.2s per segment)
  const stateRef = React.useRef(state);
  stateRef.current = state;
  const levelRef = React.useRef(level);
  levelRef.current = level;
  const modeRef = React.useRef(mode);
  modeRef.current = mode;
  const targetRef = React.useRef(selectedTargetId);
  targetRef.current = selectedTargetId;

  const [invocation, setInvocation] = React.useState<Invocation | null>(null);
  React.useEffect(() => {
    if (!invocation || invocation.release === undefined) return;
    const delay = invocation.start + timing(invocation).end - performance.now();
    const timer = window.setTimeout(() => {
      setInvocation(current => current === invocation ? null : current);
    }, Math.max(0,delay));
    return () => window.clearTimeout(timer);
  }, [invocation]);

  const holdPointer = React.useRef<number | null>(null);
  const holdIntervalRef = React.useRef<number | null>(null);
  const holdActiveRef = React.useRef<'grow' | 'retract' | null>(null);
  const pending = React.useRef<ReturnType<typeof waitForWater> | null>(null);
  const cancelPending = React.useCallback(() => {
    pending.current?.cancel();
    pending.current = null;
  }, []);
  React.useLayoutEffect(() => () => {
    cancelPending();
    if (holdIntervalRef.current !== null) window.clearInterval(holdIntervalRef.current);
  }, [cancelPending]);
  const roomStartTimeRef = React.useRef<number>(Date.now());
  const wonSoundPlayedRef = React.useRef<boolean>(false);

  const won = isGoalReached(level, state);

  const retractionPreview = React.useMemo(
    () => getRetractionPreview(level, state, selectedTargetId),
    [level, state, selectedTargetId]
  );

  const softLocked = React.useMemo(() => isSoftLocked(level, state, mode), [level, state, mode]);

  const [guided, setGuided] = React.useState(() => {
    try { return localStorage.getItem('racines.tutorial') !== 'off'; }
    catch { return true; }
  });
  const showGuide = guided && level.index >= 1 && level.index <= 3;
  const { prompt, event, report, answer, requestHint } = useDiscovery(
    level,
    state,
    selectedTargetId,
    mode,
    softLocked,
    !won && !drawerOpen && !menu && (showGuide || !roomStats[level.id]?.solved),
    undoStack.length > 0,
    Boolean(
      retractionPreview &&
      (retractionPreview.affectedCreature ||
        retractionPreview.affectedBlockIds.length ||
        retractionPreview.closingDoorIds.length)
    ),
    showGuide,
    dryPulse?.zoneId
  );

  React.useEffect(() => {
    if (event.action !== 'undo' && event.action !== 'reset') return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const board = stage.current?.querySelector('.puzzle');
    board?.animate(
      event.action === 'undo'
        ? [
            { transform: 'translateX(0)' },
            { transform: 'translateX(-5px)', opacity: 0.7 },
            { transform: 'translateX(0)' },
          ]
        : [{ opacity: 0.15 }, { opacity: 1 }],
      { duration: event.action === 'undo' ? 180 : 360 }
    );
  }, [event]);

  const controls = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    const button = Array.from(controls.current?.querySelectorAll('button') ?? []).find(
      (b) => b.getAttribute('aria-label') === prompt.button
    );
    if (!button) return;
    const timer = window.setTimeout(() => button.setAttribute('data-cue', ''), prompt.delay ?? 0);
    return () => {
      window.clearTimeout(timer);
      button.removeAttribute('data-cue');
    };
  }, [prompt.button, prompt.delay]);

  const appendLog = React.useCallback(
    (action: ActionLogEntry['action'], detail?: string) => {
      report(action);
      setLogs((prev) => [
        ...prev.slice(-240),
        {
          timestamp: Date.now(),
          levelId: levelRef.current.id,
          mode: modeRef.current,
          action,
          detail,
        },
      ]);
    },
    [report]
  );

  // Keep selectedTargetId valid whenever creature/roots/mode change
  React.useEffect(() => {
    const preferred = pickPreferredTarget(level, state, mode, selectedTargetId);
    if (preferred !== selectedTargetId) {
      setSelectedTargetId(preferred);
    }
  }, [level, state, mode, selectedTargetId]);

  // Held-plate sustained harmonic audio feedback
  React.useEffect(() => {
    if (won) {
      soundEngine.setHeldPlateActive(false);
      return;
    }
    const anyHeldActive = level.plates.some((p) => p.type === 'held' && isPlateActive(level, state, p.id));
    soundEngine.setHeldPlateActive(anyHeldActive);
  }, [level, state, won, muted]);

  // Victory detection & timing
  React.useEffect(() => {
    if (won && !wonSoundPlayedRef.current) {
      wonSoundPlayedRef.current = true;
      soundEngine.playWin();
      stopHold();
      const elapsed = Date.now() - roomStartTimeRef.current;
      setRoomStats((prev) => ({
        ...prev,
        [level.id]: {
          ...prev[level.id],
          elapsedMs: Math.max(prev[level.id]?.elapsedMs ?? 0, elapsed),
          solved: true,
        },
      }));
      appendLog('win', `${(elapsed / 1000).toFixed(1)}s`);
    }
  }, [won, level.id, appendLog]);

  const stopRepeat = React.useCallback(() => {
    if (holdIntervalRef.current !== null) window.clearInterval(holdIntervalRef.current);
    holdIntervalRef.current = null;
  }, []);

  const stopHold = React.useCallback(() => {
    const release = Math.max(performance.now(), pending.current?.lastArrival ?? 0);
    setInvocation(prev => prev && prev.release === undefined ? {...prev,release} : prev);
    stopRepeat();
    if (holdActiveRef.current === 'retract') {
      setShowRetractPreview(false);
    }
    holdPointer.current = null;
    holdActiveRef.current = null;
  }, [stopRepeat]);

  const interrupt = React.useCallback(() => {
    cancelPending();
    stopHold();
    setInvocation(null);
  }, [cancelPending, stopHold]);

  const animateWater = React.useCallback(() => levelRef.current.index >= 1 &&
    new URLSearchParams(window.location.search).get('art') !== 'classic' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  // Le dernier segment peut désactiver le bouton avant le pointerup.
  React.useEffect(() => {
    const release = (event: PointerEvent) => {
      if (event.pointerId === holdPointer.current) stopHold();
    };
    window.addEventListener('pointerup',release,true);
    window.addEventListener('pointercancel',release,true);
    return () => {
      window.removeEventListener('pointerup',release,true);
      window.removeEventListener('pointercancel',release,true);
    };
  },[stopHold]);

  const loadLevel = React.useCallback(
    (idx: number) => {
      interrupt();
      report('enter');
      const nextLvl = LEVELS[idx];
      const initial = createInitialState(nextLvl);
      setLevelIdx(idx);
      setState(initial);
      setUndoStack([]);
      setSelectedTargetId(pickPreferredTarget(nextLvl, initial, modeRef.current, null));
      setDryPulse(null);
      setShowRetractPreview(false);
      roomStartTimeRef.current = Date.now();
      wonSoundPlayedRef.current = false;
    },
    [interrupt, report]
  );

  const handleReset = React.useCallback(() => {
    interrupt();
    const initial = createInitialState(levelRef.current);
    setUndoStack((prev) => [...prev, stateRef.current]);
    setState(initial);
    setDryPulse(null);
    wonSoundPlayedRef.current = false;
    setRoomStats((prev) => ({
      ...prev,
      [levelRef.current.id]: {
        ...prev[levelRef.current.id],
        resets: (prev[levelRef.current.id]?.resets ?? 0) + 1,
      },
    }));
    appendLog('reset');
  }, [interrupt, appendLog]);

  const handleUndo = React.useCallback(() => {
    const waiting = pending.current;
    interrupt();
    if (waiting) return;
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setState(last);
      setDryPulse(null);
      wonSoundPlayedRef.current = false;
      return prev.slice(0, -1);
    });
    setRoomStats((prev) => ({
      ...prev,
      [levelRef.current.id]: {
        ...prev[levelRef.current.id],
        undos: (prev[levelRef.current.id]?.undos ?? 0) + 1,
      },
    }));
    appendLog('undo');
  }, [interrupt, appendLog]);

  const walkBeat = React.useRef({ direction: 0, due: 0 });
  const handleMove = React.useCallback(
    (dx: -1 | 1) => {
      if (isGoalReached(levelRef.current, stateRef.current)) return;
      const prev = stateRef.current;
      const res = moveCreature(levelRef.current, prev, dx);
      interrupt();
      if (res.moved) {
        setUndoStack((stack) => [...stack, prev]);
        setState(res.state);
        soundEngine.playStep();
        appendLog(dx === -1 ? 'move_left' : 'move_right');
        if (res.fellToVoid) {
          report('fall');
          soundEngine.playBlockThud();
        }
      } else {
        report('blocked');
        setState(res.state); // update facing
      }
    },
    [appendLog, report, interrupt]
  );

  const handleSwitchTarget = React.useCallback(() => {
    const ids = getTargetableRootIds(levelRef.current, stateRef.current, modeRef.current);
    if (ids.length <= 1) return;
    const currIdx = targetRef.current ? ids.indexOf(targetRef.current) : -1;
    const nextId = ids[(currIdx + 1) % ids.length];
    interrupt();
    setSelectedTargetId(nextId);
    appendLog('switch_target', nextId);
  }, [appendLog, interrupt]);

  const executeGrowStep = React.useCallback(
    (rootId: string, isContinuation: boolean): boolean => {
      const curr = stateRef.current;
      if (isGoalReached(levelRef.current, curr)) return false;
      const { state: next, outcome } = growRoot(levelRef.current, curr, rootId, modeRef.current);

      if (outcome.status === 'ok') {
        if (!isContinuation) {
          setUndoStack((stack) => [...stack, curr]);
        }
        setState(next);
        const newLen = next.rootLengths[rootId] ?? 1;
        soundEngine.playGrow(newLen - 1);
        if (outcome.latchedPlate) {
          soundEngine.playLatchSnap();
        }
        if (outcome.pushedBlock) {
          soundEngine.playBlockThud();
        }
        const drop = curr.creaturePos.y - next.creaturePos.y;
        if (drop > 0) setInvocation(null);
        appendLog('grow', rootId);
        return true;
      }

      if (outcome.status === 'dry') {
        report('dry');
        soundEngine.playDryCrack();
        setDryPulse({ zoneId: outcome.zoneId, tipPos: outcome.tipPos, key: Date.now() });
        return false;
      }

      if (outcome.status === 'blocked' && !isContinuation) {
        report('blocked');
        soundEngine.playBlocked();
      }
      return false;
    },
    [appendLog, report]
  );

  const executeRetractStep = React.useCallback(
    (rootId: string, isContinuation: boolean): boolean => {
      const curr = stateRef.current;
      if (isGoalReached(levelRef.current, curr)) return false;
      const prevLen = curr.rootLengths[rootId] ?? 0;
      const { state: next, outcome } = retractRoot(levelRef.current, curr, rootId, modeRef.current);

      if (outcome.status === 'ok') {
        if (!isContinuation) {
          setUndoStack((stack) => [...stack, curr]);
        }
        setState(next);
        soundEngine.playRetract(Math.max(0, prevLen - 1));
        const drop = curr.creaturePos.y - next.creaturePos.y;
        if (drop > 1) setInvocation(null);
        appendLog('retract', rootId);
        return true;
      }
      return false;
    },
    [appendLog, report]
  );

  const startHold = React.useCallback((kind: Invocation['kind']) => {
    if (holdActiveRef.current === kind) return;
    stopHold();
    const level = levelRef.current;
    const state = stateRef.current;
    const mode = modeRef.current;
    const rootId = targetRef.current ?? pickPreferredTarget(level, state, mode, null);
    if (!rootId || isGoalReached(level, state)) return;

    holdActiveRef.current = kind;
    if (kind === 'retract') setShowRetractPreview(true);
    const waiting = pending.current;
    if (waiting && waiting.action.release === undefined && waiting.action.rootId === rootId && waiting.action.kind === kind) {
      waiting.addTap();
      setInvocation(waiting.action);
      return;
    }
    cancelPending();
    const execute = kind === 'grow' ? executeGrowStep : executeRetractStep;
    const apply = (last: boolean) => {
      const ok = execute(rootId, false);
      if (last || !ok) pending.current = null;
      if (!ok) stopHold();
      else if (last && holdActiveRef.current === kind) {
        holdIntervalRef.current = window.setInterval(() => {
          if (!execute(rootId, true)) stopRepeat();
        }, segmentMs);
      }
      return ok;
    };

    // Tester la légalité sans modifier le tableau. Les collisions, l'eau,
    // le son et l'historique basculent ensemble à l'arrivée du premier filet.
    const check = kind === 'grow' ? growRoot : retractRoot;
    if (check(level, state, rootId, mode).outcome.status !== 'ok') {
      setInvocation(null);
      apply(true);
      return;
    }
    const action = beginInvocation(invocation, kind, rootId, performance.now());
    setInvocation(action);
    if (animateWater()) pending.current = waitForWater(action, apply);
    else apply(true);
  }, [animateWater, invocation, cancelPending, executeGrowStep, executeRetractStep, stopHold, stopRepeat]);

  const startHoldGrow = React.useCallback(() => startHold('grow'), [startHold]);
  const startHoldRetract = React.useCallback(() => startHold('retract'), [startHold]);

  // Dismiss quick audio controls without consuming the next game action.
  React.useEffect(() => {
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !soundPanel.current?.contains(event.target)) {
        setSoundOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (soundOpen && e.key === 'Escape') {
        e.preventDefault();
        setSoundOpen(false);
        stage.current?.focus({ preventScroll: true });
        return;
      }
      if (menu) return; // Native modal handles Escape and focus.
      if (e.key === 'F2' || e.key === 'Escape') {
        e.preventDefault();
        if (!e.repeat) {
          interrupt();
          setShowRetractPreview(false);
          if (e.key === 'F2') setDrawerOpen((open) => !open);
          else setMenu('pause');
        }
        return;
      }
      if (e.target instanceof HTMLElement && e.target.closest('select, input, [role="separator"]')) return;
      if (e.key === 'Tab' && (e.shiftKey || e.target instanceof HTMLButtonElement)) return;
      if (e.key === 'Shift') {
        if (!e.repeat && retractionPreview) report('preview');
        setShowRetractPreview(true);
        return;
      }
      // Laisser au navigateur ses raccourcis (Cmd/Ctrl+R, Ctrl+W, Alt+←…), sauf l'annulation.
      const withModifier = e.ctrlKey || e.metaKey || e.altKey;
      const isUndoShortcut = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z';
      if (withModifier && !isUndoShortcut) return;
      const left = e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a';
      if (left || e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        const direction = left ? -1 : 1;
        const beat = walkBeat.current;
        const due = nextWalkBeat(performance.now(), beat.due,
          e.repeat && beat.direction === direction, levelRef.current.index > 4);
        if (due === null) return;
        walkBeat.current = {direction, due};
        handleMove(direction);
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        if (!e.repeat) startHoldGrow();
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        if (!e.repeat) startHoldRetract();
        return;
      }
      if (e.key === 'Tab' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        handleSwitchTarget();
        return;
      }
      if (e.key === 'Backspace' || e.key === 'u' || e.key === 'U' || isUndoShortcut) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
        return;
      }
      if (
        e.key === 'Enter' &&
        !(e.target instanceof HTMLElement && e.target.closest('.dock, .stage button')) &&
        isGoalReached(levelRef.current, stateRef.current)
      ) {
        e.preventDefault();
        if (levelIdx < LEVELS.length - 1) {
          loadLevel(levelIdx + 1);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        if (holdActiveRef.current !== 'retract') {
          setShowRetractPreview(false);
        }
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (holdActiveRef.current === 'grow') stopHold();
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        if (holdActiveRef.current === 'retract') stopHold();
      }
    };

    const onBlur = () => {
      stopHold();
      setShowRetractPreview(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    menu,
    soundOpen,
    handleMove,
    handleReset,
    handleSwitchTarget,
    handleUndo,
    levelIdx,
    loadLevel,
    report,
    retractionPreview,
    startHoldGrow,
    startHoldRetract,
    interrupt,
    stopHold,
  ]);

  const toggleMute = () => {
    if (volume === 0) setVolume(70);
    const next = volume > 0 && !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const volumeControls = (
    <div className="sound">
      <button
        onClick={toggleMute}
        aria-label={muted || !volume ? 'Activer le son' : 'Couper le son'}
      >
        {muted || !volume ? <VolumeX /> : <Volume2 />}
      </button>
      <input
        type="range"
        aria-label="Volume général"
        min="0"
        max="100"
        value={muted ? 0 : volume}
        onChange={(e) => {
          if (muted) {
            setMuted(false);
            soundEngine.setMuted(false);
          }
          setVolume(e.currentTarget.valueAsNumber);
        }}
      />
      <output>{muted ? 0 : volume} %</output>
    </div>
  );

  const targetableIds = getTargetableRootIds(level, state, mode);
  const activeTarget = selectedTargetId
    ? (level.roots.find((r) => r.id === selectedTargetId) ?? null)
    : null;
  const activeLen = activeTarget ? (state.rootLengths[activeTarget.id] ?? 0) : 0;
  const canGrowTarget = Boolean(activeTarget && activeLen < activeTarget.path.length);
  const canRetractTarget = Boolean(activeTarget && activeLen > 0);

  const currentChapter = React.useMemo(() => getChapterForLevel(level.id), [level.id]);
  const nextLevel = levelIdx < LEVELS.length - 1 ? LEVELS[levelIdx + 1] : null;
  const isChapterEnd = Boolean(nextLevel && getChapterForLevel(nextLevel.id).id !== currentChapter.id);

  const paused = !!menu;
  React.useEffect(() => {
    if (!paused) return;
    interrupt();
    setShowRetractPreview(false);
    const started = Date.now();
    const originalStart = roomStartTimeRef.current;
    setDestination(LEVELS.indexOf(levelRef.current));
    const modal = dialog.current!;
    modal.showModal();
    return () => {
      modal.close();
      if (roomStartTimeRef.current === originalStart) roomStartTimeRef.current += Date.now() - started;
    };
  }, [paused, interrupt]);

  React.useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setNotice('Plein écran indisponible dans cette fenêtre.');
    }
  }

  React.useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  function playStep(step: SolverStep) {
    interrupt();
    if (step.action === 'left' || step.action === 'right') {
      handleMove(step.action === 'left' ? -1 : 1);
      return;
    }
    const growing = step.action.startsWith('grow:');
    const id = step.action.slice(step.action.indexOf(':') + 1);
    const apply = growing ? growRoot : retractRoot;
    let next = state;
    for (let i = 0; i < (step.segments ?? 1); i++) {
      const result = apply(level, next, id, mode);
      if (result.outcome.status !== 'ok') return;
      next = result.state;
    }
    setSelectedTargetId(id);
    const applyStep = () => {
      pending.current = null;
      setUndoStack((stack) => [...stack, state]);
      setState(next);
      appendLog(growing ? 'grow' : 'retract', step.label);
      return true;
    };
    const start = performance.now();
    const action: Invocation = {kind:growing?'grow':'retract',rootId:id,start,release:start};
    setInvocation(action);
    if (animateWater()) pending.current = waitForWater(action, applyStep);
    else applyStep();
  }

  const story = getStoryLine(level.index);
  return (
    <div className="racines">
      <main className="player">
        <div className="stage" ref={stage} tabIndex={-1}>
          <GameCanvas
            invocation={invocation}
            gesture={event.action}
            firstSteps={prompt.firstSteps}
            thought={prompt.thought}
            highlight={prompt.seed}
            season={season}
            level={level}
            state={state}
            mode={mode}
            selectedTargetId={selectedTargetId}
            retractionPreview={retractionPreview}
            showRetractPreview={showRetractPreview}
            dryPulse={dryPulse}
            showSeedLabels={drawerOpen}
            showMechanismLinks={drawerOpen}
            grid={drawerOpen && grid}
            coords={drawerOpen && coords}
            onSelectTarget={(id) => {
              if (id !== selectedTargetId) { interrupt(); report('switch_target'); }
              setSelectedTargetId(id);
            }}
            onStepDirection={handleMove}
            onInspectMechanism={setInspectedMechanism}
          />

          {/* Room Cleared Overlay Card */}
          {won && (
            <div
              className={`${
                nextLevel ? 'absolute rounded-xl' : 'fixed z-50'
              } inset-0 flex items-center justify-center bg-[#111518]/78 backdrop-blur-[3px] p-4`}
            >
              <div className="w-full max-w-md max-h-full overflow-y-auto rounded-xl bg-[#171C20] border border-white/12 p-6 text-center shadow-2xl flex flex-col gap-4">
                <div>
                  <p className="text-xs text-[#5EEAD4]">{nextLevel ? 'Salle franchie' : 'Fin'}</p>
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#EDE7DC] mt-1">
                    {level.title}
                  </h2>
                </div>
                {!nextLevel && (
                  <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-[#D9D0C1]">
                    {EPILOGUE.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                )}
                {nextLevel && (
                  <div className="flex items-center justify-center gap-4 text-xs text-[#9CA3AF] tabular-nums">
                    <span>{((roomStats[level.id]?.elapsedMs ?? 0) / 1000).toFixed(1)} s</span>
                    <span aria-hidden="true">·</span>
                    <span>{roomStats[level.id]?.undos ?? 0} retours</span>
                  </div>
                )}
                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => loadLevel(levelIdx)}
                    className="px-4 py-2 text-xs font-medium rounded-lg border border-white/12 text-[#D6C6A5] hover:bg-white/6 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Rejouer
                  </button>
                  {levelIdx < LEVELS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => loadLevel(levelIdx + 1)}
                      className="px-5 py-2 text-xs font-medium rounded-lg bg-[#EDE7DC] text-[#111518] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isChapterEnd ? 'Chapitre suivant' : 'Salle suivante'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => loadLevel(0)}
                      className="px-5 py-2 text-xs font-medium rounded-lg bg-[#5EEAD4] text-[#111518] hover:bg-[#99F6E4] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Revenir au début
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="hud">
          <div ref={soundPanel} className="quick-sound">
            <button
              aria-label="Régler le son"
              title={`Volume · ${muted ? 0 : volume} %`}
              aria-expanded={soundOpen}
              onClick={() => {
                if (soundOpen) stage.current?.focus({ preventScroll: true });
                setSoundOpen(!soundOpen);
              }}
            >
              {muted || !volume ? <VolumeX /> : <Volume2 />}
            </button>
            {soundOpen && volumeControls}
          </div>
          {document.fullscreenEnabled && (
            <button
              aria-label={fullscreen ? 'Quitter le plein écran' : 'Plein écran'}
              onClick={toggleFullscreen}
            >
              {fullscreen ? <Minimize /> : <Maximize />}
            </button>
          )}
          <button aria-label="Pause" title="Pause (Échap)" onClick={() => setMenu('pause')}>
            <Pause />
          </button>
        </div>
        {!won && (
          <div key={level.id} className="story" hidden={Boolean(prompt.thought)}>
            {story}
          </div>
        )}
        {showGuide && !won && !drawerOpen && (
          <div className="tutorial" role="status" aria-live="polite" aria-atomic="true">
            {!notice && !inspectedMechanism && prompt.keycap && <>
              <kbd>{prompt.keycap}</kbd>
              <span>{prompt.instruction}</span>
            </>}
          </div>
        )}
        {!prompt.keycap && !notice && !inspectedMechanism && prompt.instruction && (
          <div
            key={prompt.instruction}
            className="lesson"
            role="status"
            style={{ animationDelay: (prompt.delay ?? 0) + 'ms' }}
          >
            {prompt.instruction}
          </div>
        )}
        {(notice || inspectedMechanism) && (
          <div className="hint" role="status">
            {notice || inspectedMechanism}
          </div>
        )}
        <nav
          className="bar"
          ref={controls}
          aria-label="Commandes"
          onPointerDownCapture={(event) => {
            // Keep Tab bound to the game after a pointer click, without trapping keyboard focus.
            if (event.button !== 0) return;
            event.preventDefault();
            stage.current?.focus({ preventScroll: true });
          }}
        >
          <h1>
            {String(level.index).padStart(2, '0')} · {level.title}
          </h1>
          <button aria-label="Marcher à gauche" title="Gauche (← / A)" onClick={() => handleMove(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Marcher à droite" title="Droite (→ / D)" onClick={() => handleMove(1)}>
            <ArrowRight />
          </button>
          <button
            disabled={!canGrowTarget || won}
            className={(showGuide || (level.index===1 && prompt.seed)) && prompt.button!=='Faire pousser' ? undefined : 'mint'}
            aria-label="Faire pousser"
            title="Maintenir pour faire pousser (↑ / W)"
            onPointerDown={(e) => {
              e.preventDefault();
              startHoldGrow();
              holdPointer.current = e.pointerId;
            }}
            onPointerUp={stopHold}
            onPointerCancel={stopHold}
            onPointerLeave={stopHold}
            onClick={(e) => {
              if (!e.detail) {
                startHoldGrow();
                stopHold();
              }
            }}
          >
            <ArrowUp />
            <span>Faire pousser</span>
          </button>
          <button
            disabled={!canRetractTarget || won}
            aria-label="Rétracter"
            title="Maintenir pour rétracter (↓ / S)"
            onMouseEnter={() => canRetractTarget && setShowRetractPreview(true)}
            onPointerDown={(e) => {
              e.preventDefault();
              startHoldRetract();
              holdPointer.current = e.pointerId;
            }}
            onPointerUp={stopHold}
            onPointerCancel={stopHold}
            onPointerLeave={() => {
              stopHold();
              setShowRetractPreview(false);
            }}
            onClick={(e) => {
              if (!e.detail) {
                startHoldRetract();
                stopHold();
              }
            }}
          >
            <ArrowDown />
            <span>Rétracter</span>
          </button>
          <button
            disabled={targetableIds.length <= 1}
            title="Changer de cible (Tab / E)"
            aria-label="Cible"
            onClick={handleSwitchTarget}
          >
            <kbd>Tab</kbd>
            <span>Cible</span>
          </button>
          <button
            aria-label="Aperçu"
            title="Aperçu de rétraction (Maj)"
            disabled={!canRetractTarget}
            onPointerDown={() => {
              report('preview');
              setShowRetractPreview(true);
            }}
            onPointerUp={() => setShowRetractPreview(false)}
            onPointerCancel={() => setShowRetractPreview(false)}
            onPointerLeave={() => setShowRetractPreview(false)}
            onClick={(e) => {
              if (!e.detail) setShowRetractPreview((v) => !v);
            }}
            onBlur={() => setShowRetractPreview(false)}
          >
            <Eye />
            <span>Aperçu</span>
          </button>
          <button
            aria-label="Annuler"
            title="Annuler (U / ⌫)"
            disabled={!undoStack.length && !invocation}
            className={softLocked ? 'animate-undo-urgent' : ''}
            onClick={handleUndo}
          >
            <Undo2 />
            <span>Annuler</span>
          </button>
          <button aria-label="Recommencer" title="Recommencer la salle (R)" onClick={handleReset}>
            <RotateCcw />
            <span>Recommencer</span>
          </button>
          <button aria-label="Aide" title="Aide" onClick={() => setMenu('help')}>
            <CircleHelp />
          </button>
        </nav>
      </main>
      <PlaytestDrawer
        open={drawerOpen}
        onClose={() => { interrupt(); setDrawerOpen(false); }}
        level={level}
        state={state}
        mode={mode}
        onChangeMode={value => { interrupt(); setMode(value); }}
        logs={logs}
        roomStats={roomStats}
        onClearLogs={() => setLogs([])}
        loadLevel={loadLevel}
        playStep={playStep}
        grid={grid}
        coords={coords}
        setGrid={setGrid}
        setCoords={setCoords}
      />
      <dialog
        className="pause-box"
        ref={dialog}
        aria-label={menu === 'help' ? 'Aide' : 'Pause'}
        onCancel={(e) => {
          e.preventDefault();
          setMenu(null);
        }}
      >
        <button className="close" aria-label="Fermer" onClick={() => setMenu(null)}>
          <X />
        </button>
        <small>
          {currentChapter.roman} · {currentChapter.title}
        </small>
        <h2>
          {level.index} · {level.title}
        </h2>
        <p>
          <i>{story}</i>
        </p>
        {menu === 'help' ? (
          <>
            <p>
              {level.index === 1
                ? 'La plante peut te soulever si tu es sur la graine.'
                : level.index === 2
                  ? 'Rétracter rend les gouttes à la réserve. Annuler revient au geste précédent.'
                  : (roomHints[level.index] ?? currentChapter.newElement)}
            </p>
            <button
              aria-pressed={guided}
              onClick={() => {
                setGuided(!guided);
                try { localStorage.setItem('racines.tutorial', guided ? 'off' : 'on'); }
                catch { /* Le réglage reste actif pour cette session. */ }
                setMenu(null);
              }}
            >
              Guide des salles 1 à 3 · {guided ? 'activé' : 'désactivé'}
            </button>
            <button onClick={requestHint}>Révéler le prochain geste</button>
            {answer && (
              <p role="status" className="text-teal-200">
                {answer}
              </p>
            )}
            <p>
              Déplacement · ← → ou A D<br />
              Faire pousser · ↑ ou W<br />
              Rétracter pour récupérer l’eau · ↓ ou S<br />
              Maintiens la touche pour continuer.
              <br />
              Changer de cible · E ou Tab depuis le plateau
              <br />
              Aperçu de rétraction · Maj
              <br />
              Annuler · U ou ⌫<br />
              Recommencer · R<br />
              Pause · Échap
            </p>
            <button onClick={() => setMenu('pause')}>Menu de pause</button>
          </>
        ) : (
          <>
            <RoomSelect level={LEVELS[destination]} roomStats={roomStats} loadLevel={setDestination} />
            {destination !== levelIdx && (
              <button
                className="mint"
                onClick={() => {
                  setMenu(null);
                  loadLevel(destination);
                }}
              >
                Aller à la salle {LEVELS[destination].index}
              </button>
            )}
            {volumeControls}
            <button onClick={() => setMenu('help')}>Aide et commandes</button>
            <button
              onClick={() => {
                setMenu(null);
                handleReset();
              }}
            >
              <RotateCcw />
              Recommencer
            </button>
          </>
        )}
        <button className="mint" onClick={() => setMenu(null)}>
          Reprendre
        </button>
      </dialog>
    </div>
  );
}
