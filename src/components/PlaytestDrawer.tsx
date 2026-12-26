import React from 'react';
import { X, FlaskConical, PanelRight, PanelBottom } from 'lucide-react';
import { LEVELS, CHAPTERS, getChapterForLevel } from '../engine/levels';
import { getWaterStatus } from '../engine/rules';
import { GameState } from '../engine/types';
import { solveFromState, SolveResult, SolverStep } from '../engine/solver';
import { ActionLogEntry, ControlMode, LevelDef } from '../engine/types';
import { RoomStats } from '../progress';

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

interface SelectorProps {
  level: LevelDef;
  roomStats: Record<string, RoomStats>;
  loadLevel: (index: number) => void;
}

export function RoomSelect({ level, roomStats, loadLevel }: SelectorProps) {
  const chapter = getChapterForLevel(level.id);
  const index = LEVELS.indexOf(level);
  return (
    <div className="room-select">
      <select
        aria-label="Chapitre"
        value={chapter.id}
        onChange={(e) => {
          const first = CHAPTERS.find((c) => c.id === e.target.value)?.levelIds[0];
          const idx = LEVELS.findIndex((l) => l.id === first);
          if (idx >= 0) loadLevel(idx);
        }}
      >
        {CHAPTERS.map((c) => (
          <option key={c.id} value={c.id}>
            {c.roman} · {c.title}
          </option>
        ))}
      </select>
      <div>
        <button aria-label="Salle précédente" disabled={!index} onClick={() => loadLevel(index - 1)}>
          ‹
        </button>
        <select aria-label="Salle" value={index} onChange={(e) => loadLevel(+e.target.value)}>
          {LEVELS.map(
            (l, i) =>
              chapter.levelIds.includes(l.id) && (
                <option value={i} key={l.id}>
                  {l.index} · {l.title}
                  {roomStats[l.id]?.solved ? ' ✓' : ''}
                </option>
              )
          )}
        </select>
        <button
          aria-label="Salle suivante"
          disabled={index === LEVELS.length - 1}
          onClick={() => loadLevel(index + 1)}
        >
          ›
        </button>
      </div>
    </div>
  );
}

interface Props extends SelectorProps {
  open: boolean;
  onClose: () => void;
  state: GameState;
  mode: ControlMode;
  onChangeMode: (mode: ControlMode) => void;
  logs: ActionLogEntry[];
  onClearLogs: () => void;
  grid: boolean;
  coords: boolean;
  setGrid: (value: boolean) => void;
  setCoords: (value: boolean) => void;
  playStep: (step: SolverStep) => void;
}

const tabs = ['Salle', 'Solveur', 'État', 'Journal', 'Affichage'];
const storageKey = 'racines.dock.v1';
function initialDock() {
  const defaults = { bottom: false, width: 330, height: 200 };
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (Number.isFinite(data?.width) && Number.isFinite(data?.height)) {
      return { bottom: !!data.bottom, width: Number(data.width), height: Number(data.height) };
    }
  } catch {
    /* Session privée */
  }
  return defaults;
}

export function PlaytestDrawer(props: Props) {
  const { open, level, state, mode, roomStats, logs, onClose } = props;
  const [dock, setDock] = React.useState(initialDock);
  const [tab, setTab] = React.useState(tabs[0]);
  const [copy, setCopy] = React.useState('Copier');
  const [result, setResult] = React.useState<Record<ControlMode, SolveResult> | null>(null);
  React.useEffect(() => {
    setResult(null);
  }, [level, state]);
  React.useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(dock));
    } catch {
      /* Session privée */
    }
  }, [dock]);
  const [narrow, setNarrow] = React.useState(() => window.innerWidth < 810);
  React.useEffect(() => {
    const sync = () => setNarrow(window.innerWidth < 810);
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);
  if (!open) return null;
  const bottom = narrow || dock.bottom;
  const size = bottom ? dock.height : dock.width;
  function resize(value: number) {
    const limit = (bottom ? innerHeight : innerWidth) * 0.55;
    setDock({
      ...dock,
      [bottom ? 'height' : 'width']: Math.round(Math.min(limit, Math.max(bottom ? 140 : 300, value))),
    });
  }

  function calculate() {
    setResult({
      halo: solveFromState(level, state, 'halo', 50000),
      global: solveFromState(level, state, 'global', 50000),
    });
  }

  async function copyLogs() {
    try {
      await navigator.clipboard.writeText(JSON.stringify({ roomStats, logs }, null, 2));
      setCopy('Copié');
    } catch {
      setCopy('Copie impossible');
    }
    setTimeout(() => setCopy('Copier'), 1800);
  }

  const stats = roomStats[level.id];
  const first = result?.[mode].path[0];
  return (
    <aside
      className={bottom ? 'dock bottom' : 'dock right'}
      aria-label="Debug"
      style={{ flexBasis: size }}
    >
      <div
        className="grip"
        role="separator"
        aria-label="Dimension du panneau"
        tabIndex={0}
        aria-orientation={bottom ? 'horizontal' : 'vertical'}
        aria-valuenow={size}
        aria-valuemax={bottom ? innerHeight : innerWidth}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            resize(bottom ? innerHeight - e.clientY : innerWidth - e.clientX);
        }}
        onKeyDown={(e) => {
          if (!e.key.startsWith('Arrow')) return;
          e.preventDefault();
          resize(size + (['ArrowUp', 'ArrowLeft'].includes(e.key) ? 20 : -20));
        }}
      />
      <header>
        <FlaskConical color="#f4ae51" />
        <strong>DEBUG</strong>
        {!narrow && (
          <button
            aria-label={bottom ? 'Ancrer à droite' : 'Ancrer en bas'}
            title={bottom ? 'Ancrer à droite' : 'Ancrer en bas'}
            onClick={() => setDock({ ...dock, bottom: !bottom })}
          >
            {bottom ? <PanelRight /> : <PanelBottom />}
          </button>
        )}
        <button aria-label="Fermer le debug" onClick={onClose}>
          <kbd>F2</kbd>
          <X />
        </button>
      </header>
      <nav aria-label="Outils de test">
        {tabs.map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
      <section key={tab}>
        {tab === 'Salle' && (
          <>
            <RoomSelect {...props} />
            <select
              aria-label="Portée"
              value={mode}
              onChange={(e) => props.onChangeMode(e.target.value as ControlMode)}
            >
              <option value="halo">Halo · 2 cases</option>
              <option value="global">Commande globale</option>
            </select>
          </>
        )}
        {tab === 'Solveur' && (
          <div>
            <div className="tools">
              <button className="mint" onClick={calculate}>
                Calculer
              </button>
              <button
                disabled={result !== null && !first}
                onClick={() => {
                  const step = first ?? solveFromState(level, state, mode, 50000).path[0];
                  if (step) props.playStep(step);
                  else calculate();
                }}
              >
                Pas à pas
              </button>
            </div>
            <p>Depuis la position actuelle · {mode}</p>
            {result &&
              (['halo', 'global'] as const).map((m) => {
                const r = result[m];
                return (
                  <div key={m}>
                    <b>{m}</b> · {r.exploredStates} états ·{' '}
                    {r.solvable
                      ? r.minSteps + ' actions'
                      : r.hitLimit
                        ? 'Limite atteinte'
                        : 'Sans solution'}
                    <p>{formatSolverPath(r.path)}</p>
                  </div>
                );
              })}
          </div>
        )}
        {tab === 'État' && (
          <div>
            <p>
              {stats?.undos ?? 0} annulations · {stats?.resets ?? 0} reprises ·{' '}
              {((stats?.elapsedMs ?? 0) / 1000).toFixed(1)} s
            </p>
            <pre>{JSON.stringify({ eau: getWaterStatus(level, state), ...state }, null, 2)}</pre>
          </div>
        )}
        {tab === 'Journal' && (
          <div>
            <div className="tools">
              <button onClick={copyLogs}>{copy}</button>
              <button onClick={props.onClearLogs}>Effacer</button>
            </div>
            {!logs.length && 'Aucune action enregistrée.'}
            {logs.map((l, i) => (
              <div key={i}>
                {l.levelId} · {l.action} {l.detail} · {new Date(l.timestamp).toLocaleTimeString()}
              </div>
            ))}
          </div>
        )}
        {tab === 'Affichage' && (
          <>
            <label>
              <input
                type="checkbox"
                checked={props.grid}
                onChange={(e) => props.setGrid(e.target.checked)}
              />{' '}
              Grille
            </label>
            <label>
              <input
                type="checkbox"
                checked={props.coords}
                onChange={(e) => props.setCoords(e.target.checked)}
              />{' '}
              Coordonnées
            </label>
          </>
        )}
      </section>
    </aside>
  );
}
