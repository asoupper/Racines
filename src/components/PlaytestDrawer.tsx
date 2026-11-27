import React from 'react';
import { X, Play, RotateCcw, Copy, Check } from 'lucide-react';
import { createInitialState } from '../engine/rules';
import { solveFromState, SolveResult, SolverStep } from '../engine/solver';
import { ActionLogEntry, ControlMode, LevelDef } from '../engine/types';

function formatSolverPath(steps: SolverStep[]): string {
  const parts: string[] = [];
  let i = 0;
  while (i < steps.length) {
    const s = steps[i];
    if (s.action === 'left' || s.action === 'right') {
      let count = 1;
      while (i + count < steps.length && steps[i + count].action === s.action) {
        count++;
      }
      parts.push(count > 1 ? `${s.label}×${count}` : s.label);
      i += count;
    } else {
      parts.push(s.label);
      i++;
    }
  }
  return parts.join(' · ');
}

interface RoomStats {
  elapsedMs: number;
  undos: number;
  resets: number;
  solved: boolean;
}

interface PlaytestDrawerProps {
  open: boolean;
  onClose: () => void;
  level: LevelDef;
  mode: ControlMode;
  onChangeMode: (mode: ControlMode) => void;
  roomStats: Record<string, RoomStats>;
  logs: ActionLogEntry[];
  onClearLogs: () => void;
}

export const PlaytestDrawer: React.FC<PlaytestDrawerProps> = ({
  open,
  onClose,
  level,
  mode,
  onChangeMode,
  roomStats,
  logs,
  onClearLogs,
}) => {
  const [solverResults, setSolverResults] = React.useState<{
    halo: SolveResult;
    global: SolveResult;
  } | null>(null);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    setSolverResults(null);
  }, [level.id]);

  if (!open) return null;

  const runSolver = () => {
    const initial = createInitialState(level);
    const halo = solveFromState(level, initial, 'halo', 50000);
    const global = solveFromState(level, initial, 'global', 50000);
    setSolverResults({ halo, global });
  };

  const handleCopyLogs = async () => {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify({ roomStats, logs }, null, 2)
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const currentStats = roomStats[level.id] ?? {
    elapsedMs: 0,
    undos: 0,
    resets: 0,
    solved: false,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#171C20] border-l border-white/10 p-6 overflow-y-auto flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
        aria-label="Outils de test et solveur"
      >
        <div className="flex items-center justify-between border-b border-white/8 pb-4">
          <div>
            <h2 className="text-lg font-medium text-[#EDE7DC]">
              Protocole de test & solveur
            </h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              Salle {level.index} · {level.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#EDE7DC] hover:bg-white/6 transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Control mode switch for Risk 1 evaluation */}
        <section className="flex flex-col gap-2.5">
          <h3 className="text-sm font-medium text-[#EDE7DC]">
            Variante de commande (Risque 1)
          </h3>
          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            Compare la portée locale au corps (halo de 2 cases) avec la commande globale à distance.
          </p>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#111518] rounded-lg border border-white/8">
            <button
              type="button"
              onClick={() => onChangeMode('halo')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'halo'
                  ? 'bg-[#264645] text-[#EDE7DC]'
                  : 'text-[#9CA3AF] hover:text-[#EDE7DC]'
              }`}
            >
              Halo (2 cases)
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('global')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'global'
                  ? 'bg-[#6C4725] text-[#EDE7DC]'
                  : 'text-[#9CA3AF] hover:text-[#EDE7DC]'
              }`}
            >
              Commande globale
            </button>
          </div>
        </section>

        {/* Exhaustive BFS Solver */}
        <section className="flex flex-col gap-3 border-t border-white/8 pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-[#EDE7DC]">
              Solveur exhaustif
            </h3>
            <button
              type="button"
              onClick={runSolver}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#EDE7DC] text-[#111518] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Vérifier la salle
            </button>
          </div>

          {solverResults && (
            <div className="flex flex-col gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#111518] border border-white/8 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#9CA3AF]">Halo (2 cases)</span>
                  <span className="font-mono tabular-nums text-[#5EEAD4]">
                    {solverResults.halo.solvable
                      ? `${solverResults.halo.minSteps} actions · ${solverResults.halo.exploredStates} états`
                      : 'Insoluble'}
                  </span>
                </div>
                {solverResults.halo.solvable && (
                  <p className="font-mono text-[11px] text-[#D6C6A5] leading-relaxed break-words">
                    {formatSolverPath(solverResults.halo.path)}
                  </p>
                )}
              </div>

              <div className="p-3 rounded-lg bg-[#111518] border border-white/8 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#9CA3AF]">Commande globale</span>
                  <span className="font-mono tabular-nums text-[#FCD34D]">
                    {solverResults.global.solvable
                      ? `${solverResults.global.minSteps} actions · ${solverResults.global.exploredStates} états`
                      : 'Insoluble'}
                  </span>
                </div>
                {solverResults.global.solvable && (
                  <p className="font-mono text-[11px] text-[#D6C6A5] leading-relaxed break-words">
                    {formatSolverPath(solverResults.global.path)}
                  </p>
                )}
              </div>

              <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                Légende : <span className="text-[#D6C6A5] font-mono">A, B, C…</span> = graines (affichées sur la grille tant que ce panneau est ouvert) ·{' '}
                <span className="text-[#5EEAD4] font-mono">+</span> = pousser ·{' '}
                <span className="text-[#F87171] font-mono">-</span> = rétracter ·{' '}
                <span className="text-[#D6C6A5] font-mono">← / →</span> = marcher ·{' '}
                <span className="text-[#D6C6A5] font-mono">×N</span> = nombre de segments ou de pas.
              </p>
            </div>
          )}
        </section>

        {/* Session Telemetry Log */}
        <section className="flex flex-col gap-3 border-t border-white/8 pt-5 flex-1 min-h-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-[#EDE7DC]">
              Journal de session
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyLogs}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md text-[#D6C6A5] hover:bg-white/6 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copié' : 'Copier'}
              </button>
              <button
                type="button"
                onClick={onClearLogs}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md text-[#9CA3AF] hover:text-[#EDE7DC] hover:bg-white/6 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Vider
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs p-3 rounded-lg bg-[#111518] border border-white/8">
            <div>
              <div className="text-[#9CA3AF]">Temps</div>
              <div className="font-mono tabular-nums text-[#EDE7DC] mt-0.5">
                {(currentStats.elapsedMs / 1000).toFixed(1)} s
              </div>
            </div>
            <div>
              <div className="text-[#9CA3AF]">Retours</div>
              <div className="font-mono tabular-nums text-[#EDE7DC] mt-0.5">
                {currentStats.undos}
              </div>
            </div>
            <div>
              <div className="text-[#9CA3AF]">Remises à zéro</div>
              <div className="font-mono tabular-nums text-[#EDE7DC] mt-0.5">
                {currentStats.resets}
              </div>
            </div>
          </div>

          <div className="flex-1 min-h-[160px] max-h-64 overflow-y-auto rounded-lg bg-[#111518] border border-white/8 p-3 font-mono text-[11px] text-[#9CA3AF] flex flex-col gap-1">
            {logs.length === 0 ? (
              <span>Aucune action enregistrée.</span>
            ) : (
              logs
                .slice(-50)
                .reverse()
                .map((entry, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2">
                    <span className="text-[#D6C6A5]">
                      {entry.levelId} · {entry.action}
                      {entry.detail ? ` (${entry.detail})` : ''}
                    </span>
                    <span className="tabular-nums opacity-60">
                      {entry.mode}
                    </span>
                  </div>
                ))
            )}
          </div>
        </section>
      </aside>
    </div>
  );
};
