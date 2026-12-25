import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Eye,
  FlaskConical,
  RefreshCw,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameCanvas } from './components/GameCanvas';
import { PlaytestDrawer } from './components/PlaytestDrawer';
import { soundEngine } from './engine/audio';
import { CHAPTERS, getChapterForLevel, LEVELS } from './engine/levels';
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
import { isSoftLocked } from './engine/solver';
import { ActionLogEntry, ControlMode, GameState, Point } from './engine/types';
import { EPILOGUE, getStoryLine } from './story';
import { loadProgress, RoomStats, saveProgress } from './progress';

export default function App() {
  const [savedProgress] = React.useState(() =>
    loadProgress(LEVELS.map((l) => l.id))
  );
  const [levelIdx, setLevelIdx] = React.useState(() =>
    Math.max(0, LEVELS.findIndex((l) => l.id === savedProgress.levelId))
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

  const [mode, setMode] = React.useState<ControlMode>('halo');
  const [state, setState] = React.useState<GameState>(() =>
    createInitialState(level)
  );
  const switchOn = level.plates.length === 1 && isPlateActive(level, state, level.plates[0].id);
  const roomHints: Record<number, string> = {
    2: 'Maintiens une racine sur le bouton pour ouvrir la porte de même symbole.',
    3: switchOn ? 'Porte ouverte tant que la racine reste sur le losange.' : 'Fais pousser une racine sur le losange et laisse-la en place.',
    4: 'Si Bruine tombe sur les pieux, elle revient au dernier endroit sûr.',
    5: switchOn ? 'Déclic ! La porte reste ouverte, même si tu rétractes la racine.' : 'Touche le croissant avec une racine. La porte restera ouverte.',
  };
  const [undoStack, setUndoStack] = React.useState<GameState[]>([]);
  const [selectedTargetId, setSelectedTargetId] = React.useState<string | null>(
    () => pickPreferredTarget(level, createInitialState(level), 'halo', null)
  );
  const [volume, setVolume] = React.useState(() => {
    try {
      const saved = Number(localStorage.getItem('racines.volume') ?? 70);
      if (Number.isInteger(saved) && saved >= 0 && saved <= 100) return saved;
    } catch { /* Private browsing may disable storage. */ }
    return 70;
  });
  const [muted, setMuted] = React.useState(false);
  React.useEffect(() => {
    soundEngine.setVolume(volume / 100);
    try { localStorage.setItem('racines.volume', String(volume)); } catch { /* Session only */ }
  }, [volume]);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [showRetractPreview, setShowRetractPreview] = React.useState(false);
  const [dryPulse, setDryPulse] = React.useState<{
    tipPos: Point;
    key: number;
  } | null>(null);
  const [inspectedMechanism, setInspectedMechanism] = React.useState<string | null>(null);

  const [logs, setLogs] = React.useState<ActionLogEntry[]>([]);
  const [roomStats, setRoomStats] = React.useState<Record<string, RoomStats>>(
    savedProgress.roomStats
  );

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

  const holdIntervalRef = React.useRef<number | null>(null);
  const holdActiveRef = React.useRef<'grow' | 'retract' | null>(null);
  const holdRootIdRef = React.useRef<string | null>(null);
  const roomStartTimeRef = React.useRef<number>(Date.now());
  const wonSoundPlayedRef = React.useRef<boolean>(false);

  const won = isGoalReached(level, state);

  const appendLog = React.useCallback(
    (action: ActionLogEntry['action'], detail?: string) => {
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
    []
  );

  // Keep selectedTargetId valid whenever creature/roots/mode change
  React.useEffect(() => {
    const preferred = pickPreferredTarget(
      level,
      state,
      mode,
      selectedTargetId
    );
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
    const anyHeldActive = level.plates.some(
      (p) => p.type === 'held' && isPlateActive(level, state, p.id)
    );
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

  const stopHold = React.useCallback(() => {
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    if (holdActiveRef.current === 'retract') {
      setShowRetractPreview(false);
    }
    holdActiveRef.current = null;
    holdRootIdRef.current = null;
  }, []);

  const loadLevel = React.useCallback(
    (idx: number) => {
      stopHold();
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
    [stopHold]
  );

  const handleReset = React.useCallback(() => {
    stopHold();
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
  }, [stopHold, appendLog]);

  const handleUndo = React.useCallback(() => {
    stopHold();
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
  }, [stopHold, appendLog]);

  const handleMove = React.useCallback(
    (dx: -1 | 1) => {
      if (isGoalReached(levelRef.current, stateRef.current)) return;
      const prev = stateRef.current;
      const res = moveCreature(levelRef.current, prev, dx);
      if (res.moved) {
        setUndoStack((stack) => [...stack, prev]);
        setState(res.state);
        soundEngine.playStep();
        appendLog(dx === -1 ? 'move_left' : 'move_right');
      } else {
        setState(res.state); // update facing
      }
    },
    [appendLog]
  );

  const handleSwitchTarget = React.useCallback(() => {
    const ids = getTargetableRootIds(
      levelRef.current,
      stateRef.current,
      modeRef.current
    );
    if (ids.length <= 1) return;
    const currIdx = targetRef.current ? ids.indexOf(targetRef.current) : -1;
    const nextId = ids[(currIdx + 1) % ids.length];
    setSelectedTargetId(nextId);
    appendLog('switch_target', nextId);
  }, [appendLog]);

  const executeGrowStep = React.useCallback(
    (rootId: string, isContinuation: boolean): boolean => {
      const curr = stateRef.current;
      if (isGoalReached(levelRef.current, curr)) return false;
      const { state: next, outcome } = growRoot(
        levelRef.current,
        curr,
        rootId,
        modeRef.current
      );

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
        appendLog('grow', rootId);
        return true;
      }

      if (outcome.status === 'dry') {
        soundEngine.playDryCrack();
        setDryPulse({ tipPos: outcome.tipPos, key: Date.now() });
        return false;
      }

      if (outcome.status === 'blocked' && !isContinuation) {
        soundEngine.playBlocked();
      }
      return false;
    },
    [appendLog]
  );

  const executeRetractStep = React.useCallback(
    (rootId: string, isContinuation: boolean): boolean => {
      const curr = stateRef.current;
      if (isGoalReached(levelRef.current, curr)) return false;
      const prevLen = curr.rootLengths[rootId] ?? 0;
      const { state: next, outcome } = retractRoot(
        levelRef.current,
        curr,
        rootId,
        modeRef.current
      );

      if (outcome.status === 'ok') {
        if (!isContinuation) {
          setUndoStack((stack) => [...stack, curr]);
        }
        setState(next);
        soundEngine.playRetract(Math.max(0, prevLen - 1));
        appendLog('retract', rootId);
        return true;
      }
      return false;
    },
    [appendLog]
  );

  const startHoldGrow = React.useCallback(() => {
    if (holdActiveRef.current === 'grow') return;
    stopHold();
    const rootId =
      targetRef.current ??
      pickPreferredTarget(
        levelRef.current,
        stateRef.current,
        modeRef.current,
        null
      );
    if (!rootId) return;

    holdActiveRef.current = 'grow';
    holdRootIdRef.current = rootId;

    const ok = executeGrowStep(rootId, false);
    if (!ok) {
      stopHold();
      return;
    }

    holdIntervalRef.current = window.setInterval(() => {
      if (!holdRootIdRef.current) return;
      const contOk = executeGrowStep(holdRootIdRef.current, true);
      if (!contOk) stopHold();
    }, 200);
  }, [executeGrowStep, stopHold]);

  const startHoldRetract = React.useCallback(() => {
    if (holdActiveRef.current === 'retract') return;
    stopHold();
    const rootId =
      targetRef.current ??
      pickPreferredTarget(
        levelRef.current,
        stateRef.current,
        modeRef.current,
        null
      );
    if (!rootId) return;

    holdActiveRef.current = 'retract';
    holdRootIdRef.current = rootId;
    setShowRetractPreview(true);

    const ok = executeRetractStep(rootId, false);
    if (!ok) {
      stopHold();
      return;
    }

    holdIntervalRef.current = window.setInterval(() => {
      if (!holdRootIdRef.current) return;
      const contOk = executeRetractStep(holdRootIdRef.current, true);
      if (!contOk) stopHold();
    }, 200);
  }, [executeRetractStep, stopHold]);

  // Keyboard bindings
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement && e.target.type === 'range' &&
          (e.key.startsWith('Arrow') || ['Tab', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key))) return;
      if (drawerOpen) return;
      if (e.key === 'Shift') {
        setShowRetractPreview(true);
        return;
      }
      // Laisser au navigateur ses raccourcis (Cmd/Ctrl+R, Ctrl+W, Alt+←…), sauf l'annulation.
      const withModifier = e.ctrlKey || e.metaKey || e.altKey;
      const isUndoShortcut =
        (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z';
      if (withModifier && !isUndoShortcut) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleMove(-1);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleMove(1);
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
      if (
        e.key === 'Backspace' ||
        e.key === 'u' ||
        e.key === 'U' ||
        isUndoShortcut
      ) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
        return;
      }
      if (e.key === 'Enter' && isGoalReached(levelRef.current, stateRef.current)) {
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
    drawerOpen,
    handleMove,
    handleReset,
    handleSwitchTarget,
    handleUndo,
    levelIdx,
    loadLevel,
    startHoldGrow,
    startHoldRetract,
    stopHold,
  ]);

  const toggleMute = () => {
    if (volume === 0) setVolume(70);
    const next = volume > 0 && !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const targetableIds = getTargetableRootIds(level, state, mode);
  const activeTarget = selectedTargetId
    ? level.roots.find((r) => r.id === selectedTargetId) ?? null
    : null;
  const activeLen = activeTarget ? state.rootLengths[activeTarget.id] ?? 0 : 0;
  const canGrowTarget = Boolean(
    activeTarget && activeLen < activeTarget.path.length
  );
  const canRetractTarget = Boolean(activeTarget && activeLen > 0);

  const retractionPreview = React.useMemo(
    () => getRetractionPreview(level, state, selectedTargetId),
    [level, state, selectedTargetId]
  );

  const softLocked = React.useMemo(
    () => isSoftLocked(level, state, mode),
    [level, state, mode]
  );

  const currentChapter = React.useMemo(
    () => getChapterForLevel(level.id),
    [level.id]
  );
  const activeChapterRef = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    activeChapterRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [currentChapter.id]);
  const nextLevel = levelIdx < LEVELS.length - 1 ? LEVELS[levelIdx + 1] : null;
  const isChapterEnd = Boolean(
    nextLevel && getChapterForLevel(nextLevel.id).id !== currentChapter.id
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#111518] text-[#EDE7DC]"
      style={{ backgroundImage: `radial-gradient(ellipse at 50% 38%, hsl(${12 + 162 * season} 29% 23%), transparent 72%)` }}>
      {/* Top Bar (3-zone contract) */}
      <header className="game-header flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            loadLevel(0);
          }}
          className="font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-[#EDE7DC] whitespace-nowrap shrink-0"
        >
          Racines
        </a>

        <nav
          aria-label="Sélection des chapitres"
          className="flex items-center gap-0.5 p-1 rounded-lg bg-[#171C20] border border-white/8 overflow-x-auto min-w-0"
        >
          {CHAPTERS.map((chap) => {
            const active = chap.id === currentChapter.id;
            const chapSolved = chap.levelIds.every(
              (id) => roomStats[id]?.solved
            );
            const firstIdx = LEVELS.findIndex((l) => l.id === chap.levelIds[0]);
            return (
              <button
                key={chap.id}
                ref={active ? activeChapterRef : undefined}
                aria-current={active ? "step" : undefined}
                type="button"
                onClick={() => firstIdx !== -1 && loadLevel(firstIdx)}
                title={`Chapitre ${chap.roman} · ${chap.title} — ${chap.newElement}`}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#EDE7DC] text-[#111518]'
                    : chapSolved
                    ? 'text-[#5EEAD4] hover:bg-white/6'
                    : 'text-[#9CA3AF] hover:text-[#EDE7DC] hover:bg-white/6'
                }`}
              >
                {chap.roman}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#EDE7DC] hover:bg-white/6 transition-colors cursor-pointer"
            aria-label={muted || !volume ? 'Activer le son' : 'Couper le son'}
            title={muted || !volume ? 'Activer le son' : 'Couper le son'}
          >
            {muted || !volume ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>

          <input
            type="range" min="0" max="100" step="1"
            aria-label="Volume général" aria-valuetext={`${muted ? 0 : volume} %`}
            title={`Volume général · ${muted ? 0 : volume} %`}
            className="w-24 h-8 cursor-pointer accent-[#5EEAD4] max-[480px]:w-20"
            value={muted ? 0 : volume}
            onChange={event => {
              setVolume(event.currentTarget.valueAsNumber);
              if (muted) toggleMute();
            }}
          />
          <button
            type="button"
            aria-label="Test & Solveur"
            title="Test & Solveur"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-white/12 text-[#EDE7DC] hover:bg-white/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FlaskConical className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span className="max-[480px]:hidden">Test & Solveur</span>
          </button>
        </div>
      </header>

      {/* Main Centered Playfield */}
      <main className="playfield flex-1 flex flex-col items-center justify-center px-4 py-4 gap-3 max-w-[960px] w-full mx-auto">
        {/* Chapter and room selection */}
        <div className="w-full max-w-[780px] chapter-strip flex items-center justify-between gap-2 pb-2 border-b border-white/8">
          <div className="flex flex-col gap-0.5 text-xs min-h-[50px]">
            <span className="font-medium text-[#5EEAD4] whitespace-nowrap">
              Chapitre {currentChapter.roman} · {currentChapter.title}
            </span>
            <span className="text-[#9CA3AF]">
              {roomHints[level.index] ?? currentChapter.newElement}
            </span>
          </div>

          <div
            role="group"
            aria-label={`Salles du chapitre ${currentChapter.roman}`}
            className="flex shrink-0 items-center gap-1 p-1 rounded-lg bg-[#171C20] border border-white/8"
          >
            {currentChapter.levelIds.map((lvlId) => {
              const idx = LEVELS.findIndex((l) => l.id === lvlId);
              if (idx === -1) return null;
              const lvl = LEVELS[idx];
              const active = idx === levelIdx;
              const solved = roomStats[lvl.id]?.solved;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => loadLevel(idx)}
                  title={`Salle ${lvl.index} · ${lvl.title}`}
                  className={`w-8 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#EDE7DC] text-[#111518]'
                      : solved
                      ? 'text-[#5EEAD4] hover:bg-white/6'
                      : 'text-[#9CA3AF] hover:text-[#EDE7DC] hover:bg-white/6'
                  }`}
                >
                  {lvl.index}
                </button>
              );
            })}
          </div>
        </div>

        {/* Room Header */}
        <div className="w-full max-w-[780px] room-title flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h1 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-medium text-[#EDE7DC] text-balance">
              {level.index}. {level.title}
            </h1>
          </div>

          <div className="text-xs text-[#9CA3AF] whitespace-nowrap">
            {mode === 'global' ? 'Commande globale' : 'Portée : halo 2 cases'}
          </div>
        </div>

        <p className="w-full max-w-[780px] room-story -mt-2 text-sm leading-5 text-[#C9BFAE] italic">
          {getStoryLine(level.index)}
        </p>

        {/* Game Board */}
        <div className="board-frame relative w-full max-w-[780px]">
          <GameCanvas
            season={season}
            level={level}
            state={state}
            mode={mode}
            selectedTargetId={selectedTargetId}
            retractionPreview={retractionPreview}
            showRetractPreview={showRetractPreview}
            dryPulse={dryPulse}
            showSeedLabels={drawerOpen}
            onSelectTarget={(id) => setSelectedTargetId(id)}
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
                  <p className="text-xs text-[#5EEAD4]">
                    {nextLevel ? 'Salle franchie' : 'Fin'}
                  </p>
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
                    <span>
                      {((roomStats[level.id]?.elapsedMs ?? 0) / 1000).toFixed(1)} s
                    </span>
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

        {/* Tactile Controls & Action Bar */}
        <div className="w-full max-w-[780px] game-controls flex items-center justify-between gap-2 pt-1">
          {/* Movement + Root Growth Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleMove(-1)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#171C20] border border-white/10 text-[#EDE7DC] hover:bg-white/8 active:scale-95 transition-all cursor-pointer"
              aria-label="Marcher à gauche"
              title="Marcher à gauche (← / A)"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleMove(1)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#171C20] border border-white/10 text-[#EDE7DC] hover:bg-white/8 active:scale-95 transition-all cursor-pointer"
              aria-label="Marcher à droite"
              title="Marcher à droite (→ / D)"
            >
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="w-px h-6 bg-white/10 mx-1" aria-hidden="true" />

            <button
              type="button"
              disabled={!canGrowTarget}
              onPointerDown={(e) => {
                e.preventDefault();
                startHoldGrow();
              }}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                canGrowTarget
                  ? 'bg-[#264645] text-[#EDE7DC] border border-[#5EEAD4]/35 hover:bg-[#2E5554] active:scale-[0.98]'
                  : 'bg-[#171C20] text-[#6B7280] border border-white/6 cursor-not-allowed'
              }`}
              title="Maintenir pour faire pousser (↑ / W)"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              Pousser
            </button>

            <button
              type="button"
              disabled={!canRetractTarget}
              onMouseEnter={() => canRetractTarget && setShowRetractPreview(true)}
              onMouseLeave={() => {
                if (holdActiveRef.current !== 'retract') setShowRetractPreview(false);
              }}
              onPointerDown={(e) => {
                e.preventDefault();
                startHoldRetract();
              }}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                canRetractTarget
                  ? 'bg-[#171C20] text-[#EDE7DC] border border-white/15 hover:bg-white/8 active:scale-[0.98]'
                  : 'bg-[#171C20] text-[#6B7280] border border-white/6 cursor-not-allowed'
              }`}
              title="Maintenir pour rétracter (↓ / S)"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              Rétracter
            </button>

            <button
              type="button"
              disabled={targetableIds.length <= 1}
              onClick={handleSwitchTarget}
              className="inline-flex items-center gap-1.5 px-3 h-10 rounded-lg text-xs font-medium bg-[#171C20] border border-white/10 text-[#D6C6A5] hover:bg-white/8 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-default"
              title="Changer de graine ciblée (Tab / E)"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Cible
            </button>
          </div>

          {/* Preview, Undo (pulses on soft-lock!), Reset */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canRetractTarget}
              onPointerDown={() => canRetractTarget && setShowRetractPreview(true)}
              onPointerUp={() => setShowRetractPreview(false)}
              onPointerLeave={() => setShowRetractPreview(false)}
              className={`inline-flex items-center gap-1.5 px-3 h-10 rounded-lg text-xs transition-colors whitespace-nowrap cursor-pointer ${
                canRetractTarget
                  ? 'bg-[#171C20] border border-white/10 text-[#9CA3AF] hover:text-[#EDE7DC] hover:bg-white/6'
                  : 'bg-[#171C20] border border-white/5 text-[#4B5563] cursor-not-allowed'
              }`}
              title="Aperçu de rétraction (Shift)"
            >
              <Eye className="w-3.5 h-3.5" />
              Aperçu
            </button>

            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={handleUndo}
              className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                undoStack.length === 0
                  ? 'bg-[#171C20] border border-white/6 text-[#4B5563] cursor-not-allowed'
                  : softLocked
                  ? 'bg-[#F59E0B] text-[#111518] border border-[#FCD34D] animate-undo-urgent'
                  : 'bg-[#171C20] border border-white/12 text-[#EDE7DC] hover:bg-white/8'
              }`}
              title="Retour arrière (U / Retour / Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Annuler
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg text-xs font-medium bg-[#171C20] border border-white/10 text-[#9CA3AF] hover:text-[#EDE7DC] hover:bg-white/8 transition-colors whitespace-nowrap cursor-pointer"
              title="Remise à zéro de la salle (R)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Recommencer
            </button>
          </div>
        </div>

        {/* Concise Keyboard / Mechanism Legend */}
        <div className="w-full max-w-[780px] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7A828C] pt-1 min-h-[20px]">
          {inspectedMechanism ? (
            <span className="text-[#D6C6A5]">{inspectedMechanism}</span>
          ) : (
            <span>
              Déplacement : ← → ou A D · Racine : ↑ ↓ ou W S (graine ou pointe à ≤ 2 cases) · Cible : Tab · Retour : U / ⌫ · Zéro : R · Aperçu : Shift
            </span>
          )}
        </div>
      </main>

      {/* Playtest & Solver Drawer */}
      <PlaytestDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        level={level}
        mode={mode}
        onChangeMode={(nextMode) => setMode(nextMode)}
        roomStats={roomStats}
        logs={logs}
        onClearLogs={() => setLogs([])}
      />
    </div>
  );
}
