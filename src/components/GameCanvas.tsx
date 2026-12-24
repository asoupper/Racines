import React from 'react';
import { Landscape } from '../scene/Landscape';
import {
  getActiveSegmentsMap,
  getBlockAt,
  getRootCommandPoint,
  getTargetableRootIds,
  getWaterStatus,
  getZoneAt,
  isDoorOpen,
  isGraftFed,
  isIntactSlab,
  isPlateActive,
} from '../engine/rules';
import {
  ControlMode,
  GameState,
  LevelDef,
  PlateDef,
  Point,
  RetractionPreview,
  ZoneDef,
  ZonePalette,
} from '../engine/types';
import { getChapterForLevel } from '../engine/levels';
import { Bruine, BruinePose, BruineRegret } from './Bruine';
import { PlantSegment, PlantSpecies } from './PlantSegment';
import { soundEngine } from '../engine/audio';

interface GameCanvasProps {
  season: number;
  level: LevelDef;
  state: GameState;
  mode: ControlMode;
  selectedTargetId: string | null;
  retractionPreview: RetractionPreview | null;
  showRetractPreview: boolean;
  dryPulse: { tipPos: Point; key: number } | null;
  showSeedLabels?: boolean;
  onSelectTarget: (rootId: string) => void;
  onStepDirection: (dx: -1 | 1) => void;
  onInspectMechanism?: (label: string | null) => void;
}

/** Le chapitre des plantes déjà debout, où rien de nouveau ne pousse. */
const STANDING_CHAPTER_ID = 'chapitre-15';

const CELL = 56;
const PAD_X = 28;
const PAD_Y = 28;

const SPECIES: PlantSpecies[] = ['ronde', 'lance', 'fougere'];

/** À l'entrée d'une salle, Bruine touche la pierre et l'eau se révèle. Plus lent la première fois. */
const FIRST_LEVEL_ID = 'salle-1';
const AWAKENING_SLOW = { pauseMs: 1100, msPerCell: 95, dropDelayMs: 650, dropGapMs: 260 };
const AWAKENING_QUICK = { pauseMs: 420, msPerCell: 45, dropDelayMs: 260, dropGapMs: 90 };
/** Une attitude dure assez pour être vue ; tout nouveau geste l'interrompt. */
const REGRET_MS = 2200;
const JOY_MS = 1000;

interface ClosingSegment {
  key: string;
  rootId: string;
  idx: number;
}

/** Déduit l'attitude de Bruine et les segments en train de se refermer de deux états successifs. */
function useSceneMotion(level: LevelDef, state: GameState, regret: BruineRegret) {
  const [pose, setPose] = React.useState<BruinePose>('repos');
  const [fallCells, setFallCells] = React.useState(0);
  /** Côté vers lequel elle se tourne pendant une attitude ; `null` : sa direction de marche. */
  const [look, setLook] = React.useState<-1 | 1 | null>(null);
  const [beneath, setBeneath] = React.useState(false);
  const [closing, setClosing] = React.useState<ClosingSegment[]>([]);
  const prevRef = React.useRef({ levelId: level.id, state });
  const seqRef = React.useRef(0);
  const poseTimer = React.useRef<number | undefined>(undefined);
  const closeTimers = React.useRef<Set<number>>(new Set());

  React.useLayoutEffect(() => {
    const prev = prevRef.current;
    prevRef.current = { levelId: level.id, state };
    if (prev.levelId !== level.id) {
      window.clearTimeout(poseTimer.current);
      setPose('repos');
      setLook(null);
      setClosing([]);
      return;
    }
    if (prev.state === state) return;

    let grown = 0;
    const closed: ClosingSegment[] = [];
    for (const root of level.roots) {
      const before = prev.state.rootLengths[root.id] ?? 0;
      const after = state.rootLengths[root.id] ?? 0;
      grown += Math.max(0, after - before);
      for (let idx = after; idx < before; idx++) {
        closed.push({ key: `${root.id}-${idx}-${seqRef.current++}`, rootId: root.id, idx });
      }
    }
    if (closed.length > 0) {
      setClosing((list) => [...list, ...closed]);
      const keys = new Set(closed.map((c) => c.key));
      const timer = window.setTimeout(() => {
        closeTimers.current.delete(timer);
        setClosing((list) => list.filter((c) => !keys.has(c.key)));
      }, 340);
      closeTimers.current.add(timer);
    }

    const drop = prev.state.creaturePos.y - state.creaturePos.y;
    const walked = prev.state.creaturePos.x !== state.creaturePos.x;
    // Une rétraction d'une case la repose en douceur : ce n'est pas une chute.
    const fell = drop > 1 || (drop === 1 && closed.length === 0);
    let next: BruinePose | null = null;
    let duration = 0;
    if (fell) {
      setFallCells(drop);
      next = 'chute';
      duration = 200 + 75 * drop;
    } else if (grown > 0) {
      next = 'reveil';
      duration = 420;
    } else if (closed.length > 0) {
      next = 'referme';
      duration = REGRET_MS;
    } else if (walked) {
      next = 'marche';
      duration = 210;
    }
    if (next) {
      window.clearTimeout(poseTimer.current);
      setPose(next);
      let nextLook: -1 | 1 | null = null;
      if (next === 'referme') {
        const last = closed[closed.length - 1];
        const seg = level.roots.find((root) => root.id === last.rootId)!.path[last.idx];
        const toPlant = Math.sign(seg.x - state.creaturePos.x) as -1 | 0 | 1;
        setBeneath(toPlant === 0);
        if (regret === 'retient' || regret === 'regarde') nextLook = toPlant || null;
        else if (regret === 'detourne') nextLook = toPlant ? (-toPlant as -1 | 1) : null;
        else nextLook = exitSide(level, state);
      }
      setLook(nextLook);
      const rest = () => {
        setPose('repos');
        setLook(null);
      };
      poseTimer.current = window.setTimeout(() => {
        if (next === 'reveil' && regret === 'retient') {
          setPose('joie');
          poseTimer.current = window.setTimeout(rest, JOY_MS);
        } else {
          rest();
        }
      }, duration);
    }
  }, [level, state, regret]);

  React.useEffect(
    () => () => {
      window.clearTimeout(poseTimer.current);
      closeTimers.current.forEach((t) => window.clearTimeout(t));
    },
    []
  );

  return { pose, look, beneath, fallCells, closing };
}

/** Direction de la sortie, vue de Bruine. */
function exitSide(level: LevelDef, state: GameState): -1 | 1 {
  const door = level.doors.find((d) => d.isExit);
  let exitX = door?.pos.x ?? level.width - 1;
  level.cells.forEach((row) => {
    const x = row.indexOf('exit');
    if (x !== -1) exitX = x;
  });
  return exitX >= state.creaturePos.x ? 1 : -1;
}

type AwakeningPhase = 'endormie' | 'onde' | 'eveillee';

/**
 * La salle s'affiche sèche ; Bruine pose les mains, une onde part d'elle et révèle l'eau.
 * Purement visuel : jouer tout de suite déclenche l'onde sans attendre.
 */
function useAwakening(level: LevelDef, state: GameState) {
  const [phase, setPhase] = React.useState<AwakeningPhase>('endormie');
  const levelIdRef = React.useRef<string | null>(null);
  const firstStateRef = React.useRef(state);
  const timing = level.id === FIRST_LEVEL_ID ? AWAKENING_SLOW : AWAKENING_QUICK;

  React.useLayoutEffect(() => {
    if (levelIdRef.current !== level.id) {
      levelIdRef.current = level.id;
      firstStateRef.current = state;
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setPhase(still ? 'eveillee' : 'endormie');
    } else if (state !== firstStateRef.current) {
      setPhase((p) => (p === 'endormie' ? 'onde' : p));
    }
  }, [level.id, state]);

  React.useEffect(() => {
    if (phase === 'endormie') {
      const timer = window.setTimeout(() => setPhase('onde'), timing.pauseMs);
      return () => window.clearTimeout(timer);
    }
    if (phase === 'onde') {
      const drops = Math.max(...level.zones.map((z) => z.maxDrops));
      soundEngine.playAwakening(drops, timing.dropDelayMs, timing.dropGapMs);
      const waveMs = Math.hypot(level.width, level.height) * timing.msPerCell + 450;
      const dropsMs = timing.dropDelayMs + drops * timing.dropGapMs + 350;
      const timer = window.setTimeout(() => setPhase('eveillee'), Math.max(waveMs, dropsMs));
      return () => window.clearTimeout(timer);
    }
  }, [phase, level, timing]);

  return { phase, timing };
}

/** Teintes de chaque eau : pierre mouillée, gouttes, reflets. */
const WATER: Record<
  ZonePalette,
  { stone: string; stoneEdge: string; bevel: string; bright: string; mid: string; deep: string; moss: string; mossDry: string; air: string; halo: string }
> = {
  emerald: { stone: '#264645', stoneEdge: '#35605E', bevel: '#3B746E', bright: '#5EEAD4', mid: '#2DD4BF', deep: '#0F766E', moss: '#2D6A5E', mossDry: '#4E4B42', air: 'rgba(45, 94, 94, 0.06)', halo: 'rgba(45, 212, 191, 0.14)' },
  amber: { stone: '#6C4725', stoneEdge: '#8A5B30', bevel: '#A9733C', bright: '#FCD34D', mid: '#F59E0B', deep: '#B45309', moss: '#7D5C2B', mossDry: '#564E43', air: 'rgba(142, 91, 43, 0.06)', halo: 'rgba(245, 158, 11, 0.14)' },
  azure: { stone: '#2B3F6B', stoneEdge: '#3D5690', bevel: '#5273BD', bright: '#93C5FD', mid: '#60A5FA', deep: '#1D4ED8', moss: '#334E85', mossDry: '#4A4C52', air: 'rgba(59, 91, 160, 0.08)', halo: 'rgba(96, 165, 250, 0.16)' },
};

/**
 * Pousses nouvelles : là où une plante s'est entièrement refermée, quelque chose que
 * personne n'a appelé sort de la pierre. Indice de l'histoire, sans effet sur le jeu.
 */
function useSprouts(level: LevelDef, state: GameState): Set<string> {
  const levelIdRef = React.useRef(level.id);
  const grownRef = React.useRef(new Set<string>());
  if (levelIdRef.current !== level.id) {
    levelIdRef.current = level.id;
    grownRef.current = new Set();
  }
  const sprouts = new Set<string>();
  // Aucune dans le premier chapitre ; aucune non plus chez les plantes jamais refermées
  const chapter = getChapterForLevel(level.id);
  const barren = chapter.index < 2 || chapter.id === STANDING_CHAPTER_ID;
  for (const root of level.roots) {
    const len = state.rootLengths[root.id] ?? 0;
    if (len > 0) grownRef.current.add(root.id);
    else if (!barren && !root.isGraft && grownRef.current.has(root.id)) sprouts.add(root.id);
  }
  return sprouts;
}

function toPx(x: number, y: number, height: number): { cx: number; cy: number; left: number; top: number } {
  const left = PAD_X + x * CELL;
  const top = PAD_Y + (height - 1 - y) * CELL;
  return {
    left,
    top,
    cx: left + CELL / 2,
    cy: top + CELL / 2,
  };
}

function GlyphShape({
  glyph,
  cx,
  cy,
  size = 8,
  className = '',
  stroke = 'currentColor',
  fill = 'none',
}: {
  glyph: PlateDef['glyph'];
  cx: number;
  cy: number;
  size?: number;
  className?: string;
  stroke?: string;
  fill?: string;
}) {
  if (glyph === 'diamond') {
    const d = `M ${cx} ${cy - size} L ${cx + size} ${cy} L ${cx} ${cy + size} L ${cx - size} ${cy} Z`;
    return <path d={d} stroke={stroke} fill={fill} strokeWidth={1.75} strokeLinejoin="round" className={className} />;
  }
  if (glyph === 'triangle') {
    const h = size * 0.9;
    const d = `M ${cx} ${cy - h} L ${cx + size} ${cy + h * 0.8} L ${cx - size} ${cy + h * 0.8} Z`;
    return <path d={d} stroke={stroke} fill={fill} strokeWidth={1.75} strokeLinejoin="round" className={className} />;
  }
  if (glyph === 'square') {
    const h = size * 0.78;
    return <rect x={cx - h} y={cy - h} width={h * 2} height={h * 2} rx={1} stroke={stroke} fill={fill} strokeWidth={1.75} className={className} />;
  }
  // crescent (visually centered inside circular medallions)
  const r = size * 0.92;
  const xTip = cx + r * 0.42;
  const d = `M ${xTip} ${cy - r} A ${r} ${r} 0 1 0 ${xTip} ${cy + r} A ${r * 0.72} ${r * 0.72} 0 1 1 ${xTip} ${cy - r} Z`;
  return <path d={d} stroke={stroke} fill={fill} strokeWidth={1.55} strokeLinejoin="round" className={className} />;
}

const GLYPH_NAMES: Record<PlateDef['glyph'], string> = {
  diamond: 'Losange',
  crescent: 'Croissant',
  triangle: 'Triangle',
  square: 'Carré',
};

function ZoneDropletCluster({
  zone,
  maxDrops,
  remaining,
  anchorX,
  anchorY,
  illuminated,
  beading,
}: {
  zone: ZoneDef;
  maxDrops: number;
  remaining: number;
  anchorX: number;
  anchorY: number;
  illuminated: boolean;
  /** Les gouttes perlent une à une pendant l'éveil de la salle. */
  beading: { dropDelayMs: number; dropGapMs: number } | null;
}) {
  const water = WATER[zone.palette];
  const activeFill = water.bright;
  const activeStroke = water.deep;
  const mossFill = remaining > 0 ? water.moss : water.mossDry;
  const totalWidth = Math.max(1, maxDrops) * 16 + 14;

  return (
    <g transform={`translate(${anchorX}, ${anchorY})`}>
      {/* Mossy stone shelf carrying the droplets */}
      <rect
        x={-4}
        y={-8}
        width={totalWidth}
        height={22}
        rx={7}
        fill={mossFill}
        stroke={illuminated ? activeFill : 'rgba(255,255,255,0.12)'}
        strokeWidth={illuminated ? 2 : 1}
        style={{ transition: 'fill 220ms ease, stroke 180ms ease, width 200ms ease' }}
      />
      {/* Organic moss tufts */}
      <path
        d={`M 2 -8 Q 12 -13 22 -8 Q 34 -12 44 -8 Q ${totalWidth - 14} -12 ${totalWidth - 8} -8`}
        fill={mossFill}
        opacity={0.9}
      />
      {Array.from({ length: maxDrops }).map((_, idx) => {
        const isFull = idx < remaining;
        const isRecoveringSlot = illuminated && idx === remaining;
        const dx = 10 + idx * 16;
        const dy = 3;
        return (
          <g key={idx} transform={`translate(${dx}, ${dy})`}>
            {/* Teardrop shape */}
            <path
              className={beading && isFull ? 'drop-bead' : undefined}
              d="M 0 -7 C 3.2 -2.8, 4.8 0.5, 4.8 3 A 4.8 4.8 0 1 1 -4.8 3 C -4.8 0.5, -3.2 -2.8, 0 -7 Z"
              fill={isFull ? activeFill : isRecoveringSlot ? `${activeFill}66` : 'rgba(17,21,24,0.55)'}
              stroke={isFull ? activeStroke : isRecoveringSlot ? activeFill : 'rgba(255,255,255,0.16)'}
              strokeWidth={1.2}
              style={{
                transition: 'fill 180ms ease, stroke 180ms ease',
                animationDelay: beading ? `${beading.dropDelayMs + idx * beading.dropGapMs}ms` : undefined,
              }}
            />
            {isFull && !beading && (
              <circle cx={-1.3} cy={2.2} r={1.1} fill="#FFFFFF" opacity={0.65} />
            )}
          </g>
        );
      })}
    </g>
  );
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  season,
  level,
  state,
  mode,
  selectedTargetId,
  retractionPreview,
  showRetractPreview,
  dryPulse,
  showSeedLabels = false,
  onSelectTarget,
  onStepDirection,
  onInspectMechanism,
}) => {
  const [hoveredPlateId, setHoveredPlateId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setHoveredPlateId(null);
    onInspectMechanism?.(null);
  }, [level.id, onInspectMechanism]);

  const svgWidth = level.width * CELL + PAD_X * 2;
  const svgHeight = level.height * CELL + PAD_Y * 2;

  // Chapitres I-II, III-V, VI-XVII, puis le Seuil et le jardin : elle reste et regarde
  const chapter = getChapterForLevel(level.id).index;
  const regret: BruineRegret =
    chapter <= 2 ? 'retient' : chapter <= 5 ? 'detourne' : chapter <= 17 ? 'presse' : 'regarde';
  const { pose, look, beneath, fallCells, closing } = useSceneMotion(level, state, regret);
  const { phase, timing } = useAwakening(level, state);
  const sprouts = useSprouts(level, state);
  const asleep = phase === 'endormie';
  const waking = phase === 'onde';

  const waterStatus = getWaterStatus(level, state);
  const targetableIds = getTargetableRootIds(level, state, mode);
  const activeSegmentsMap = getActiveSegmentsMap(level, state);

  // Identify boundary y-level or x-level between 2 zones if applicable
  const zoneDividerY = React.useMemo(() => {
    if (level.zones.length !== 2) return null;
    for (let y = 1; y < level.height; y++) {
      const prevZ = getZoneAt(level, 0, y - 1);
      const currZ = getZoneAt(level, 0, y);
      if (prevZ !== currZ) {
        return PAD_Y + (level.height - y) * CELL;
      }
    }
    return null;
  }, [level]);

  const zoneDividerX = React.useMemo(() => {
    if (level.zones.length !== 2 || zoneDividerY !== null) return null;
    for (let x = 1; x < level.width; x++) {
      const prevZ = getZoneAt(level, x - 1, 0);
      const currZ = getZoneAt(level, x, 0);
      if (prevZ !== currZ) {
        return PAD_X + x * CELL;
      }
    }
    return null;
  }, [level, zoneDividerY]);

  // Frontière quelconque (zones en L, par ex. salle 29) : arêtes entre cases de zones différentes
  const zoneBoundaryPath = React.useMemo(() => {
    if (level.zones.length < 2 || zoneDividerY !== null || zoneDividerX !== null) {
      return null;
    }
    const edges: string[] = [];
    for (let y = 0; y < level.height; y++) {
      for (let x = 0; x < level.width; x++) {
        const zone = getZoneAt(level, x, y);
        const left = PAD_X + x * CELL;
        const top = PAD_Y + (level.height - 1 - y) * CELL;
        if (x > 0 && getZoneAt(level, x - 1, y) !== zone) {
          edges.push(`M ${left} ${top} v ${CELL}`);
        }
        if (y > 0 && getZoneAt(level, x, y - 1) !== zone) {
          edges.push(`M ${left} ${top + CELL} h ${CELL}`);
        }
      }
    }
    return edges.join(' ');
  }, [level, zoneDividerX, zoneDividerY]);

  // Compute zone droplet anchor positions along stone walls inside each zone
  const zoneAnchors = React.useMemo(() => {
    const anchors: Record<string, { x: number; y: number }> = {};
    for (const z of level.zones) {
      let bestX = PAD_X + 12;
      let bestY = PAD_Y + 14;
      if (level.zones.length > 1) {
        let minXCell = level.width;
        let maxYCell = -1;
        for (let y = 0; y < level.height; y++) {
          for (let x = 0; x < level.width; x++) {
            if (z.contains(x, y)) {
              if (x < minXCell) minXCell = x;
              if (y > maxYCell) maxYCell = y;
            }
          }
        }
        if (zoneDividerX !== null) {
          const isLeft = minXCell === 0;
          const maxD = waterStatus[z.id]?.maxDrops ?? z.maxDrops;
          const shelfW = Math.max(1, maxD) * 16 + 14;
          bestX = isLeft ? PAD_X + 12 : svgWidth - PAD_X - shelfW - 8;
          bestY = PAD_Y + 14;
        } else if (zoneDividerY === null) {
          // Zones en L : jauge sur la case la plus à gauche de la rangée haute de la zone
          let topRowX = 0;
          while (getZoneAt(level, topRowX, maxYCell) !== z.id) topRowX++;
          bestX = PAD_X + topRowX * CELL + 12;
          bestY = PAD_Y + (level.height - 1 - maxYCell) * CELL + 14;
        } else {
          const isUpper = maxYCell === level.height - 1;
          bestX = PAD_X + 12;
          bestY = isUpper
            ? PAD_Y + 14
            : PAD_Y + (level.height - 1) * CELL + CELL - 16;
        }
      }
      // Une graine, une bouche ou une autre veine sous la jauge ? On la décale vers la pierre libre la plus proche
      const shelf = (waterStatus[z.id]?.maxDrops ?? z.maxDrops) * 16 + 14;
      const span = Math.ceil((shelf + 12) / CELL);
      const isFree = (x: number, y: number) => {
        for (let i = 0; i < span; i++) {
          const cx = x + i;
          if (cx >= level.width || level.cells[y][cx] !== 'stone') return false;
          if (level.zones.length > 1 && getZoneAt(level, cx, y) !== z.id) return false;
          const taken = (p?: { x: number; y: number }) => p !== undefined && p.x === cx && p.y === y;
          if (level.roots.some((r) => taken(r.seedPos) || taken(r.conduitPos))) return false;
        }
        return true;
      };
      const homeX = Math.floor((bestX - PAD_X) / CELL);
      const homeY = level.height - 1 - Math.floor((bestY - PAD_Y) / CELL);
      const lastX = Math.floor((bestX + shelf - PAD_X) / CELL);
      const spills = level.zones.length > 1 && getZoneAt(level, lastX, homeY) !== z.id;
      const onStone = Array.from({ length: lastX - homeX + 1 }).every(
        (_, i) => level.cells[homeY]?.[homeX + i] === 'stone'
      );
      const covered =
        spills ||
        !onStone ||
        level.roots.some((r) =>
          [r.seedPos, r.conduitPos].some(
            (p) => p && p.y === homeY && p.x >= homeX && p.x <= lastX
          )
        );
      if (covered) {
        let nearest = Infinity;
        for (let y = 0; y < level.height; y++) {
          for (let x = 0; x < level.width; x++) {
            const distance = Math.abs(x - homeX) + 2 * Math.abs(y - homeY);
            if (distance < nearest && isFree(x, y)) {
              nearest = distance;
              bestX = PAD_X + x * CELL + 12;
              bestY = PAD_Y + (level.height - 1 - y) * CELL + 14;
            }
          }
        }
      }
      anchors[z.id] = { x: bestX, y: bestY };
    }
    return anchors;
  }, [level, zoneDividerX, zoneDividerY, svgWidth, waterStatus]);

  const creaturePx = toPx(state.creaturePos.x, state.creaturePos.y, level.height);
  const startPx = toPx(level.startPos.x, level.startPos.y, level.height);
  const creatureZone = level.zones.find(
    (z) => z.id === getZoneAt(level, state.creaturePos.x, state.creaturePos.y)
  );

  return (
    <div className="relative w-full flex items-center justify-center select-none">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="overflow-hidden w-full max-w-[780px] max-h-[68vh] h-auto rounded-xl bg-[#161B1E] border border-white/8 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        role="img"
        aria-label={`Salle ${level.index} : ${level.title}`}
        data-target={selectedTargetId ?? undefined}
      >
        <defs>
          <linearGradient id="valleyShadow" x2="0" y2="1">
            <stop stopColor="#1f1a35" stopOpacity=".03" />
            <stop offset=".6" stopColor="#211c35" stopOpacity=".25" />
            <stop offset="1" stopColor="#121829" stopOpacity=".48" />
          </linearGradient>
          <linearGradient id="exitMist" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EDE7DC" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0.48" />
          </linearGradient>
          <linearGradient id="voidAbyss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D1012" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#07090B" stopOpacity="0.98" />
          </linearGradient>
          <pattern id="dryCracks" width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 4 6 L 11 12 L 9 19 M 18 3 L 23 11 L 19 22"
              stroke="rgba(17,21,24,0.42)"
              strokeWidth="1.1"
              fill="none"
            />
          </pattern>
        </defs>

        {/* Backdrop */}
        <Landscape width={svgWidth} height={svgHeight} progress={season} room={level.index} />
        <rect width={svgWidth} height={svgHeight} fill="url(#valleyShadow)" pointerEvents="none" />

        {/* Subtle interior ruin grid */}
        {Array.from({ length: level.height }).map((_, y) =>
          Array.from({ length: level.width }).map((__, x) => {
            const cell = level.cells[y][x];
            const { left, top } = toPx(x, y, level.height);
            if (cell === 'void') {
              return (
                <rect
                  key={`bg-${x}-${y}`}
                  x={left}
                  y={top}
                  width={CELL}
                  height={CELL}
                  fill="url(#voidAbyss)"
                />
              );
            }
            if (cell !== 'stone') {
              const zoneId = getZoneAt(level, x, y);
              const z = level.zones.find((zn) => zn.id === zoneId)!;
              const tint = WATER[z.palette].air;
              return (
                <g key={`bg-${x}-${y}`}>
                  <rect
                    x={left}
                    y={top}
                    width={CELL}
                    height={CELL}
                    fill={tint}
                    stroke="rgba(255,255,255,0.025)"
                    strokeWidth={1}
                    onClick={() => {
                      if (x < state.creaturePos.x) onStepDirection(-1);
                      else if (x > state.creaturePos.x) onStepDirection(1);
                    }}
                    className="cursor-pointer"
                  />
                </g>
              );
            }
            return null;
          })
        )}

        {/* Zone mineral boundary line if multi-zone */}
        {zoneDividerY !== null && (
          <g>
            <line
              x1={PAD_X}
              y1={zoneDividerY}
              x2={svgWidth - PAD_X}
              y2={zoneDividerY}
              stroke="#EDE7DC"
              strokeOpacity={0.28}
              strokeWidth={1.5}
              strokeDasharray="6 6"
            />
          </g>
        )}
        {zoneDividerX !== null && (
          <g>
            <line
              x1={zoneDividerX}
              y1={PAD_Y}
              x2={zoneDividerX}
              y2={svgHeight - PAD_Y}
              stroke="#EDE7DC"
              strokeOpacity={0.28}
              strokeWidth={1.5}
              strokeDasharray="6 6"
            />
          </g>
        )}

        {zoneBoundaryPath && (
          <path
            d={zoneBoundaryPath}
            fill="none"
            stroke="#EDE7DC"
            strokeOpacity={0.28}
            strokeWidth={1.5}
            strokeDasharray="6 6"
          />
        )}

        {/* Stone cells with zone hydration tinting & dry cracks */}
        {Array.from({ length: level.height }).map((_, y) =>
          Array.from({ length: level.width }).map((__, x) => {
            if (level.cells[y][x] !== 'stone') return null;
            const { left, top } = toPx(x, y, level.height);
            const zoneId = getZoneAt(level, x, y);
            const zone = level.zones.find((z) => z.id === zoneId)!;
            const status = waterStatus[zoneId];
            const isDry = asleep || status.remainingDrops === 0;
            const wakeDelay = waking
              ? Math.hypot(x - level.startPos.x, y - level.startPos.y + 1) * timing.msPerCell
              : 0;
            const isIlluminated =
              showRetractPreview && retractionPreview?.zoneId === zoneId;

            const water = WATER[zone.palette];
            const fill = isDry ? '#4A443D' : water.stone;
            const edge = isDry ? '#5E564D' : water.stoneEdge;

            return (
              <g key={`stone-${x}-${y}`}>
                <rect
                  x={left + 0.5}
                  y={top + 0.5}
                  width={CELL - 1}
                  height={CELL - 1}
                  rx={3}
                  fill={fill}
                  stroke={isIlluminated ? water.bright : edge}
                  strokeWidth={isIlluminated ? 1.4 : 1}
                  style={{ transition: `fill ${waking ? 420 : 240}ms ease ${wakeDelay}ms, stroke 180ms ease ${wakeDelay}ms` }}
                />
                <g transform={`translate(${left} ${top})`} pointerEvents="none">
                  <path d="M1 55L10 46H46L55 55Z" fill="#111633" opacity=".19" />
                  <path d="M46 10L55 1V55L46 46Z" fill="#13142b" opacity=".24" />
                  <path d="M1 1H55L46 10H10Z" fill="#ffebc5" opacity=".13" />
                  <path d="M1 1L10 10V46L1 55Z" fill="#fff1d2" opacity=".06" />
                  {y + 1 < level.height && level.cells[y+1][x] !== 'stone' && (
                    <path d="M1 1H55L46 10H10Z" fill="#ffedbc" opacity=".32" />
                  )}
                  {!isDry && (x * 17 + y * 7 + level.index) % 5 === 0 && (
                    <path d="M15 18V15H41V18M28 18L34 28L28 38L22 28Z M15 38V41H41V38"
                      fill="none" stroke={water.bright} strokeWidth="1" opacity=".21" />
                  )}
                  {!isDry && season > .28 && y > 0 && level.cells[y-1][x] !== 'stone' && (
                    <g transform="translate(8 53)" opacity={season}>
                      <path className="valley-vine" d="M0 0Q2 9 0 17Q-7 12 0 8Q7 6 0 0M6 0Q17 2 11 10Z" fill="#86d4a6"/>
                    </g>
                  )}
                </g>
                {/* Bevel highlight on top edge of exposed stone */}
                {y + 1 < level.height && level.cells[y + 1][x] !== 'stone' && (
                  <rect
                    x={left + 2}
                    y={top + 1.5}
                    width={CELL - 4}
                    height={3.5}
                    rx={1.5}
                    fill={isDry ? '#786F63' : water.bevel}
                    opacity={0.75}
                    style={{ transition: `fill 240ms ease ${wakeDelay}ms` }}
                  />
                )}
                {/* Dry stone crack pattern */}
                {(isDry || phase !== 'eveillee') && (
                  <rect
                    x={left + 1}
                    y={top + 1}
                    width={CELL - 2}
                    height={CELL - 2}
                    fill="url(#dryCracks)"
                    rx={3}
                    opacity={isDry ? 1 : 0}
                    style={{ transition: `opacity 420ms ease ${wakeDelay}ms` }}
                  />
                )}
              </g>
            );
          })
        )}

        {/* Dalles fendues : elles tombent quand Bruine les quitte */}
        {(level.slabs ?? []).map((p) => {
          const { left, top } = toPx(p.x, p.y, level.height);
          const intact = isIntactSlab(level, state, p.x, p.y);
          return (
            <g key={`slab-${p.x}-${p.y}`} pointerEvents="none">
              <rect x={left + 2} y={top + 2} width={CELL - 4} height={CELL - 4} rx={3} fill="none" stroke="#B9A58A" strokeOpacity={intact ? 0 : 0.22} strokeWidth={1} strokeDasharray="3 6" />
              <g
                style={{
                  opacity: intact ? 1 : 0,
                  transform: intact ? 'none' : 'translateY(26px)',
                  transition: 'opacity 260ms ease-in, transform 260ms ease-in',
                }}
              >
                <title>Dalle fendue : elle tombe dès qu’on la quitte</title>
                <rect x={left + 1} y={top + 1} width={CELL - 2} height={CELL - 2} rx={3} fill="#8B7F70" stroke="#C9B99F" strokeWidth={1.4} />
                <path
                  d={`M ${left + 9} ${top + 1} L ${left + 21} ${top + 19} L ${left + 15} ${top + 33} L ${left + 27} ${top + CELL - 1} M ${left + 21} ${top + 19} L ${left + 39} ${top + 25} L ${left + CELL - 1} ${top + 17} M ${left + 39} ${top + 25} L ${left + 43} ${top + CELL - 1}`}
                  fill="none"
                  stroke="#2A251F"
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
              </g>
            </g>
          );
        })}

        {/* Engraved Plate-to-Door Conduit Filaments */}
        {level.doors.map((door) => {
          const plate = level.plates.find((p) => p.id === door.linkedPlateId);
          if (!plate) return null;
          const pPx = toPx(plate.pos.x, plate.pos.y, level.height);
          const dPx = toPx(door.pos.x, door.pos.y, level.height);
          const dx = dPx.cx - pPx.cx;
          const dy = dPx.cy - pPx.cy;
          const dist = Math.hypot(dx, dy) || 1;
          const arcOffset = Math.min(28, Math.max(12, dist * 0.12));
          const nx = -dy / dist;
          const ny = dx / dist;
          const rawCtrlY = (pPx.cy + dPx.cy) / 2 + ny * arcOffset;
          const ctrlX = Math.max(PAD_X + 10, Math.min(svgWidth - PAD_X - 10, (pPx.cx + dPx.cx) / 2 + nx * arcOffset));
          const ctrlY = Math.max(PAD_Y + 10, Math.min(svgHeight - PAD_Y - 10, rawCtrlY));

          const open = isDoorOpen(level, state, door.id);
          const isHovered = hoveredPlateId === plate.id;
          const isWarning =
            showRetractPreview && retractionPreview?.closingDoorIds.includes(door.id);
          const baseColor =
            plate.type === 'held'
              ? '#5EEAD4'
              : plate.type === 'latch'
              ? '#F59E0B'
              : '#FCD34D';
          const strokeColor = isWarning ? '#F87171' : baseColor;

          return (
            <path
              key={`conduit-${plate.id}-${door.id}`}
              d={`M ${pPx.cx} ${pPx.cy} Q ${ctrlX} ${ctrlY} ${dPx.cx} ${dPx.cy}`}
              fill="none"
              stroke={strokeColor}
              strokeOpacity={isHovered || isWarning ? 0.85 : open ? 0.36 : 0.14}
              strokeWidth={isHovered || isWarning ? 2.4 : open ? 1.8 : 1.2}
              strokeDasharray={open || isHovered || isWarning ? undefined : '3 5'}
              strokeLinecap="round"
              pointerEvents="none"
              style={{ transition: 'stroke-opacity 160ms ease, stroke-width 160ms ease' }}
            />
          );
        })}

        {/* Always-open Exit (>) */}
        {Array.from({ length: level.height }).map((_, y) =>
          Array.from({ length: level.width }).map((__, x) => {
            if (level.cells[y][x] !== 'exit') return null;
            const { left, top, cx, cy } = toPx(x, y, level.height);
            const archPath = `M ${left + 5} ${top + CELL - 3} L ${left + 5} ${top + 22} A 23 19 0 0 1 ${left + CELL - 5} ${top + 22} L ${left + CELL - 5} ${top + CELL - 3} Z`;
            return (
              <g key={`exit-${x}-${y}`}>
                <path d={archPath} fill="#513657" opacity=".78" />
                <title>Sortie ouverte — amener la lutine ici</title>
                <path
                  d={archPath}
                  fill="url(#exitMist)"
                  stroke="#FDE68A"
                  strokeOpacity={0.7}
                  strokeWidth={1.7}
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${cx - 5} ${cy - 4} L ${cx + 5} ${cy + 3} L ${cx - 5} ${cy + 10}`}
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })
        )}

        {/* Carved tracks ("Tracés gravés") for all roots */}
        {level.roots.map((root) => {
          const pts = [root.seedPos, ...root.path].map((p) =>
            toPx(p.x, p.y, level.height)
          );
          const polyPoints = pts.map((p) => `${p.cx},${p.cy}`).join(' ');
          return (
            <g key={`track-${root.id}`}>
              <polyline points={polyPoints} stroke="#25203d" strokeOpacity=".72" fill="none"
                strokeWidth={5} strokeLinecap="round" strokeDasharray="2 8" pointerEvents="none" />
              <polyline
                points={polyPoints}
                fill="none"
                stroke="#EDE7DC"
                strokeOpacity={0.85}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="2 8"
              />
              {root.path.map((p, idx) => {
                const { cx, cy } = toPx(p.x, p.y, level.height);
                return (
                  <circle
                    key={`node-${root.id}-${idx}`}
                    cx={cx}
                    cy={cy}
                    r={3.2}
                    fill="#161B1E"
                    stroke="#EDE7DC"
                    strokeOpacity={0.32}
                    strokeWidth={1.3}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Jumelles : un même fil relie les deux graines */}
        {level.roots.map((root, i) => {
          const j = level.roots.findIndex((t) => t.id === root.twinId);
          if (j <= i) return null;
          const a = toPx(root.seedPos.x, root.seedPos.y, level.height);
          const b = toPx(level.roots[j].seedPos.x, level.roots[j].seedPos.y, level.height);
          const lit = selectedTargetId === root.id;
          return (
            <g key={`twin-${root.id}`} pointerEvents="none">
              <path
                d={`M ${a.cx} ${a.cy} Q ${(a.cx + b.cx) / 2} ${(a.cy + b.cy) / 2 + 26} ${b.cx} ${b.cy}`}
                fill="none"
                stroke="#FB9FB1"
                strokeOpacity={lit ? 0.9 : 0.55}
                strokeWidth={lit ? 2.8 : 2.2}
                strokeDasharray="1 6"
                strokeLinecap="round"
              />
              {[a, b].map((p, k) => (
                <circle key={k} cx={p.cx} cy={p.cy} r={16} fill="none" stroke="#FB9FB1" strokeOpacity={lit ? 0.95 : 0.6} strokeWidth={1.8} />
              ))}
            </g>
          );
        })}

        {/* Conduits : la graine se commande depuis la bouche, pas depuis sa case */}
        {level.roots.map((root) => {
          if (!root.conduitPos) return null;
          const a = toPx(root.conduitPos.x, root.conduitPos.y, level.height);
          const b = toPx(root.seedPos.x, root.seedPos.y, level.height);
          const lit = selectedTargetId === root.id;
          const reachable = targetableIds.includes(root.id);
          return (
            <g
              key={`duct-${root.id}`}
              onClick={() => reachable && onSelectTarget(root.id)}
              className={reachable ? 'cursor-pointer' : undefined}
            >
              <title>Bouche de conduit : commande la graine à l’autre bout</title>
              <path
                d={`M ${a.cx} ${a.cy} L ${a.cx} ${b.cy} L ${b.cx} ${b.cy}`}
                fill="none"
                stroke="#A5B4FC"
                strokeOpacity={lit ? 0.85 : 0.34}
                strokeWidth={lit ? 4 : 3}
                strokeLinejoin="round"
                pointerEvents="none"
              />
              <rect x={a.cx - 13} y={a.cy - 13} width={26} height={26} rx={7} fill="#1E2233" stroke={lit ? '#FDE68A' : '#A5B4FC'} strokeWidth={lit ? 2.4 : 1.8} />
              <path d={`M ${a.cx - 6} ${a.cy - 3} Q ${a.cx - 3} ${a.cy - 7} ${a.cx} ${a.cy - 3} T ${a.cx + 6} ${a.cy - 3} M ${a.cx - 6} ${a.cy + 4} Q ${a.cx - 3} ${a.cy} ${a.cx} ${a.cy + 4} T ${a.cx + 6} ${a.cy + 4}`} fill="none" stroke="#C7D2FE" strokeWidth={1.8} strokeLinecap="round" />
              <circle cx={b.cx} cy={b.cy} r={16} fill="none" stroke="#A5B4FC" strokeOpacity={0.7} strokeWidth={1.8} strokeDasharray="4 3" pointerEvents="none" />
            </g>
          );
        })}

        {/* Plates / Locks (Socles & Verrous) */}
        {level.plates.map((plate) => {
          const { left, top, cx, cy } = toPx(plate.pos.x, plate.pos.y, level.height);
          const active = isPlateActive(level, state, plate.id);
          const blinking =
            showRetractPreview &&
            retractionPreview?.deactivatingPlateIds.includes(plate.id);
          const isHovered = hoveredPlateId === plate.id;
          const glyphLabel = GLYPH_NAMES[plate.glyph];

          const targetZoneId =
            plate.zoneId ?? getZoneAt(level, plate.pos.x, plate.pos.y);
          const targetZone = level.zones.find((z) => z.id === targetZoneId);

          const inspectText =
            plate.type === 'latch'
              ? `Verrou à déclic (${glyphLabel}) · ${
                  active
                    ? 'enclenché — reste actif même après rétraction'
                    : 'toucher avec une racine pour le verrouiller définitivement'
                }`
              : plate.type === 'dry'
              ? `Vanne à flotteur (${glyphLabel}) · ${
                  active
                    ? `veine ${targetZone?.name ?? ''} à sec — porte ouverte`
                    : `vider la veine ${targetZone?.name ?? ''} à 0 goutte pour ouvrir`
                }`
              : plate.type === 'full'
              ? `Vanne de trop-plein (${glyphLabel}) · ${
                  active
                    ? `${targetZone?.name ?? ''} pleine : porte ouverte`
                    : `rendre toutes les gouttes de la ${targetZone?.name ?? 'veine'} pour ouvrir`
                }`
              : plate.type === 'weight'
              ? `Pédale (${glyphLabel}) · ${
                  active
                    ? 'enfoncée : porte ouverte tant qu’un poids y reste'
                    : 'se tenir dessus, ou y poser une pierre, pour ouvrir'
                }`
              : `Socle maintenu (${glyphLabel}) · ${
                  active
                    ? 'maintenu par une racine — porte ouverte tant qu’elle y reste'
                    : 'laisser une racine sur ce socle pour maintenir la porte ouverte'
                }`;

          const handleEnter = () => {
            setHoveredPlateId(plate.id);
            onInspectMechanism?.(inspectText);
          };
          const handleLeave = () => {
            setHoveredPlateId((prev) => (prev === plate.id ? null : prev));
            onInspectMechanism?.(null);
          };

          if (plate.type === 'latch') {
            // Mechanical Snap-Clasp / Padlock Latch ("verrou à déclic mémorisé")
            return (
              <g
                key={plate.id}
                onMouseEnter={handleEnter}
                onMouseLeave={handleLeave}
                style={{ transition: 'opacity 160ms ease' }}
              >
                <title>{inspectText}</title>
                {isHovered && (
                  <rect
                    x={left + 2}
                    y={top + 2}
                    width={CELL - 4}
                    height={CELL - 4}
                    rx={10}
                    fill="none"
                    stroke="#FCD34D"
                    strokeWidth={1.6}
                    strokeOpacity={0.85}
                  />
                )}
                {/* Padlock U-shackle at top: open/lifted when unlatched, snapped closed when latched */}
                {active ? (
                  <path
                    d={`M ${cx - 8} ${top + 20} L ${cx - 8} ${top + 12} A 8 7 0 0 1 ${cx + 8} ${top + 12} L ${cx + 8} ${top + 20}`}
                    fill="none"
                    stroke="#FCD34D"
                    strokeWidth={2.8}
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d={`M ${cx - 8} ${top + 20} L ${cx - 8} ${top + 10} A 8 7 0 0 1 ${cx + 8} ${top + 9}`}
                    fill="none"
                    stroke="#B09872"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                )}
                {/* Heavy mechanical lock housing */}
                <rect
                  x={left + 11}
                  y={top + 19}
                  width={CELL - 22}
                  height={27}
                  rx={6}
                  fill={active ? '#3B2B13' : '#211D18'}
                  stroke={active ? '#FCD34D' : '#8F7B5E'}
                  strokeWidth={active ? 2 : 1.5}
                  strokeDasharray={active ? undefined : '4 2.5'}
                />
                {/* Clamped mechanical ratchet side jaws */}
                <path
                  d={
                    active
                      ? `M ${left + 7} ${top + 26} L ${left + 11} ${top + 26} M ${left + 7} ${top + 38} L ${left + 11} ${top + 38} M ${left + CELL - 11} ${top + 26} L ${left + CELL - 7} ${top + 26} M ${left + CELL - 11} ${top + 38} L ${left + CELL - 7} ${top + 38}`
                      : `M ${left + 5} ${top + 24} L ${left + 8} ${top + 28} L ${left + 5} ${top + 32} M ${left + CELL - 5} ${top + 24} L ${left + CELL - 8} ${top + 28} L ${left + CELL - 5} ${top + 32}`
                  }
                  fill="none"
                  stroke={active ? '#FCD34D' : '#9C8767'}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Central Glyph Seal */}
                <circle
                  cx={cx}
                  cy={top + 32.5}
                  r={10}
                  fill={active ? 'rgba(252,211,77,0.22)' : '#171410'}
                  stroke={active ? '#FDE68A' : '#8F7B5E'}
                  strokeWidth={1.2}
                />
                <GlyphShape
                  glyph={plate.glyph}
                  cx={cx}
                  cy={top + 32.5}
                  size={6}
                  stroke={active ? '#FDE68A' : '#D6C6A5'}
                  fill={active ? 'rgba(253,230,138,0.34)' : 'none'}
                />
              </g>
            );
          }

          if (plate.type === 'weight') {
            // Pédale : une dalle basse qui s'enfonce sous un poids
            const lift = active ? 0 : 7;
            const padTop = top + CELL - 9 - lift;
            return (
              <g key={plate.id} onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
                <title>{inspectText}</title>
                <rect x={left} y={top} width={CELL} height={CELL} fill="transparent" />
                {isHovered && (
                  <rect x={left + 2} y={top + 2} width={CELL - 4} height={CELL - 4} rx={8} fill="none" stroke="#FCA5A5" strokeWidth={1.6} strokeOpacity={0.85} />
                )}
                <rect x={left + 8} y={top + CELL - 6} width={CELL - 16} height={6} rx={1.5} fill="#1D1A16" stroke="#6B5F50" strokeWidth={1} />
                <rect
                  x={left + 5}
                  y={padTop}
                  width={CELL - 10}
                  height={8}
                  rx={2.5}
                  fill={active ? '#F9A8A8' : '#A4706B'}
                  stroke={active ? '#FEE2E2' : '#D9AAA4'}
                  strokeWidth={1.4}
                  style={{ transition: 'y 120ms ease, fill 160ms ease' }}
                />
                <circle cx={cx} cy={top + 20} r={10} fill="#171410" stroke={active ? '#FECACA' : '#A4706B'} strokeWidth={1.2} opacity={0.9} />
                <GlyphShape glyph={plate.glyph} cx={cx} cy={top + 20} size={5.6} stroke={active ? '#FECACA' : '#D9AAA4'} fill={active ? 'rgba(254,202,202,0.34)' : 'none'} />
              </g>
            );
          }

          if (plate.type === 'dry' || plate.type === 'full') {
            // Drought / 0-Drop Seal ("sceau de sécheresse", shows target zone droplet + empty slash)
            const zoneWater = WATER[targetZone?.palette ?? 'emerald'];
            const zoneAccent = zoneWater.bright;
            const zoneFill = zoneWater.mid;
            const isFull = plate.type === 'full';
            const strokeCol = blinking
              ? '#F87171'
              : active
              ? '#FCD34D'
              : zoneAccent;

            return (
              <g
                key={plate.id}
                opacity={blinking ? 0.45 : 1}
                onMouseEnter={handleEnter}
                onMouseLeave={handleLeave}
                style={{ transition: 'opacity 160ms ease' }}
              >
                <title>{inspectText}</title>
                {isHovered && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={25}
                    fill="none"
                    stroke={strokeCol}
                    strokeWidth={1.6}
                    strokeOpacity={0.85}
                  />
                )}
                {/* Solar drought rays when 0 drops active */}
                {active && !isFull &&
                  [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    return (
                      <line
                        key={deg}
                        x1={cx + Math.cos(rad) * 20}
                        y1={cy + Math.sin(rad) * 20}
                        x2={cx + Math.cos(rad) * 24.5}
                        y2={cy + Math.sin(rad) * 24.5}
                        stroke="#FDE68A"
                        strokeWidth={1.6}
                        strokeLinecap="round"
                      />
                    );
                  })}
                {/* Octagonal Stone Seal with Zone-Tinted Outer Bezel */}
                <polygon
                  points={`${cx - 8},${top + 6} ${cx + 8},${top + 6} ${left + CELL - 6},${cy - 8} ${left + CELL - 6},${cy + 8} ${cx + 8},${top + CELL - 6} ${cx - 8},${top + CELL - 6} ${left + 6},${cy + 8} ${left + 6},${cy - 8}`}
                  fill={active ? 'rgba(252,211,77,0.18)' : 'rgba(18,22,25,0.84)'}
                  stroke={strokeCol}
                  strokeOpacity={active ? 1 : 0.72}
                  strokeWidth={active ? 2 : 1.5}
                />
                {/* Top Droplet Gauge: filled in zone color while basin > 0; hollow & crossed when 0 */}
                <g transform={`translate(${cx}, ${top + 17})`}>
                  <path
                    d="M 0 -5.5 C 2.6 -2, 3.9 0.5, 3.9 2.4 A 3.9 3.9 0 1 1 -3.9 2.4 C -3.9 0.5, -2.6 -2, 0 -5.5 Z"
                    fill={active !== isFull ? 'rgba(17,21,24,0.65)' : zoneFill}
                    stroke={active ? '#FDE68A' : zoneAccent}
                    strokeWidth={1.2}
                  />
                  {isFull && (
                    // Deux vagues : la vanne attend un bassin plein, pas un bassin vide
                    <path
                      d="M -11 8 Q -8 5 -5.5 8 T 0 8 T 5.5 8 T 11 8"
                      fill="none"
                      stroke={active ? '#FDE68A' : zoneAccent}
                      strokeWidth={1.6}
                      strokeLinecap="round"
                    />
                  )}
                  {active && !isFull && (
                    <line
                      x1={-5.5}
                      y1={5}
                      x2={5.5}
                      y2={-5}
                      stroke="#FDE68A"
                      strokeWidth={1.7}
                      strokeLinecap="round"
                    />
                  )}
                </g>
                {/* Bottom Glyph Medallion */}
                <circle
                  cx={cx}
                  cy={top + 36}
                  r={8.5}
                  fill="#121619"
                  stroke={active ? '#FDE68A' : '#8C7E6A'}
                  strokeWidth={1.2}
                />
                <GlyphShape
                  glyph={plate.glyph}
                  cx={cx}
                  cy={top + 36}
                  size={5.2}
                  stroke={active ? '#FDE68A' : '#D6C6A5'}
                  fill={active ? 'rgba(253,230,138,0.34)' : 'none'}
                />
              </g>
            );
          }

          // Held Pressure Cradle ("socle maintenu")
          const heldStroke = blinking
            ? '#F87171'
            : active
            ? '#5EEAD4'
            : '#809591';
          const bracketInset = active ? 9 : 6;
          return (
            <g
              key={plate.id}
              opacity={blinking ? 0.42 : 1}
              onMouseEnter={handleEnter}
              onMouseLeave={handleLeave}
              style={{ transition: 'opacity 160ms ease' }}
            >
              <title>{inspectText}</title>
              {isHovered && (
                <rect
                  x={left + 3}
                  y={top + 3}
                  width={CELL - 6}
                  height={CELL - 6}
                  rx={11}
                  fill="none"
                  stroke={heldStroke}
                  strokeWidth={1.6}
                  strokeOpacity={0.85}
                />
              )}
              <rect
                x={left + 8}
                y={top + 8}
                width={CELL - 16}
                height={CELL - 16}
                rx={9}
                fill={active ? 'rgba(94,234,212,0.2)' : 'rgba(20,30,29,0.68)'}
                stroke={heldStroke}
                strokeWidth={active ? 2 : 1.5}
                strokeDasharray={active ? undefined : '4 3'}
              />
              {/* Spring pressure corner brackets (open when waiting, compressed inward when held) */}
              <path
                d={`M ${left + bracketInset} ${top + 14} L ${left + bracketInset} ${top + bracketInset} L ${left + 14} ${top + bracketInset}`}
                fill="none"
                stroke={heldStroke}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
              <path
                d={`M ${left + CELL - 14} ${top + bracketInset} L ${left + CELL - bracketInset} ${top + bracketInset} L ${left + CELL - bracketInset} ${top + 14}`}
                fill="none"
                stroke={heldStroke}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
              <path
                d={`M ${left + bracketInset} ${top + CELL - 14} L ${left + bracketInset} ${top + CELL - bracketInset} L ${left + 14} ${top + CELL - bracketInset}`}
                fill="none"
                stroke={heldStroke}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
              <path
                d={`M ${left + CELL - 14} ${top + CELL - bracketInset} L ${left + CELL - bracketInset} ${top + CELL - bracketInset} L ${left + CELL - bracketInset} ${top + CELL - 14}`}
                fill="none"
                stroke={heldStroke}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
              {/* Bottom contact plinth bar */}
              <line
                x1={left + 16}
                y1={top + CELL - 11}
                x2={left + CELL - 16}
                y2={top + CELL - 11}
                stroke={heldStroke}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={active ? 0.95 : 0.45}
              />
              {/* Central Glyph Socket */}
              <circle
                cx={cx}
                cy={cy - 1}
                r={10.5}
                fill="#13191B"
                stroke={heldStroke}
                strokeWidth={1.2}
              />
              <GlyphShape
                glyph={plate.glyph}
                cx={cx}
                cy={cy - 1}
                size={6.2}
                stroke={active ? '#99F6E4' : '#C5D1CE'}
                fill={active ? 'rgba(94,234,212,0.34)' : 'none'}
              />
            </g>
          );
        })}

        {/* Doors (Portes intérieures à herse & Portails de sortie) */}
        {level.doors.map((door) => {
          const { left, top, cx, cy } = toPx(door.pos.x, door.pos.y, level.height);
          const open = isDoorOpen(level, state, door.id);
          const isFinalExit = door.isExit !== false;
          const blinkingClose =
            showRetractPreview &&
            retractionPreview?.closingDoorIds.includes(door.id);
          const isHovered = hoveredPlateId === door.linkedPlateId;
          const glyphLabel = GLYPH_NAMES[door.glyph];

          const doorTitle = isFinalExit
            ? `Portail de sortie (${glyphLabel}) · ${
                open ? 'ouvert — amener la lutine ici' : 'scellé par le socle correspondant'
              }`
            : `Porte de passage (${glyphLabel}) · ${
                open ? 'herse levée — passage libre' : 'herse fermée — bloque le passage'
              }`;

          const handleEnter = () => {
            setHoveredPlateId(door.linkedPlateId);
            onInspectMechanism?.(doorTitle);
          };
          const handleLeave = () => {
            setHoveredPlateId((prev) =>
              prev === door.linkedPlateId ? null : prev
            );
            onInspectMechanism?.(null);
          };

          if (isFinalExit) {
            // EXIT PORTAL ("Portail de sortie / Arche sanctuaire")
            const archPath = `M ${left + 4} ${top + CELL - 2} L ${left + 4} ${top + 22} A 24 20 0 0 1 ${left + CELL - 4} ${top + 22} L ${left + CELL - 4} ${top + CELL - 2} Z`;
            return (
              <g
                key={door.id}
                onMouseEnter={handleEnter}
                onMouseLeave={handleLeave}
              >
                <title>{doorTitle}</title>
                {isHovered && (
                  <path
                    d={archPath}
                    fill="none"
                    stroke="#FDE68A"
                    strokeWidth={4}
                    strokeOpacity={0.35}
                  />
                )}
                {open ? (
                  <g opacity={blinkingClose ? 0.52 : 1}>
                    {/* Illuminated Sanctuary Portal */}
                    <path
                      d={archPath}
                      fill="url(#exitMist)"
                      stroke={blinkingClose ? '#F87171' : '#FDE68A'}
                      strokeWidth={blinkingClose ? 2.2 : 1.8}
                      strokeLinejoin="round"
                    />
                    {/* Parted door leaves tucked at inner jambs */}
                    <rect x={left + 5} y={top + 21} width={4} height={CELL - 24} rx={1.5} fill="#5C4D36" />
                    <rect x={left + CELL - 9} y={top + 21} width={4} height={CELL - 24} rx={1.5} fill="#5C4D36" />
                    {/* Unlocked Glyph in arch keystone */}
                    <circle cx={cx} cy={top + 11.5} r={6.5} fill="#171A1C" stroke="#FDE68A" strokeWidth={1.1} />
                    <GlyphShape
                      glyph={door.glyph}
                      cx={cx}
                      cy={top + 11.5}
                      size={3.8}
                      stroke="#FDE68A"
                      fill="rgba(253,230,138,0.28)"
                    />
                    {/* Clear Exit Chevron (>) */}
                    <path
                      d={`M ${cx - 5} ${cy - 2} L ${cx + 5} ${cy + 5} L ${cx - 5} ${cy + 12}`}
                      fill="none"
                      stroke={blinkingClose ? '#F87171' : '#FDE68A'}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : (
                  <g>
                    {/* Sealed Exit Portal: stone double-doors + golden light seam + > hint */}
                    <path
                      d={archPath}
                      fill="#2B251D"
                      stroke={isHovered ? '#FDE68A' : '#A68E5C'}
                      strokeWidth={1.8}
                      strokeLinejoin="round"
                    />
                    {/* Subtle carved wing panels */}
                    <rect x={left + 9} y={top + 22} width={16} height={CELL - 27} rx={2} fill="#362F25" stroke="#5A4D3B" strokeWidth={1} />
                    <rect x={cx + 3} y={top + 22} width={16} height={CELL - 27} rx={2} fill="#362F25" stroke="#5A4D3B" strokeWidth={1} />
                    {/* Golden light leaking through the vertical seam */}
                    <line
                      x1={cx}
                      y1={top + 18}
                      x2={cx}
                      y2={top + CELL - 3}
                      stroke="#FDE68A"
                      strokeOpacity={0.38}
                      strokeWidth={1.5}
                    />
                    {/* Small > exit crest in keystone */}
                    <path
                      d={`M ${cx - 3.5} ${top + 8.5} L ${cx + 3.5} ${top + 12} L ${cx - 3.5} ${top + 15.5}`}
                      fill="none"
                      stroke="#FDE68A"
                      strokeOpacity={0.72}
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Central lock medallion with matching Glyph */}
                    <circle cx={cx} cy={cy + 5} r={11.5} fill="#181410" stroke="#D6C6A5" strokeWidth={1.5} />
                    <GlyphShape
                      glyph={door.glyph}
                      cx={cx}
                      cy={cy + 5}
                      size={6.2}
                      stroke="#EDE7DC"
                    />
                  </g>
                )}
              </g>
            );
          }

          // INTERIOR PASSAGE GATE ("Porte-grille à herse")
          return (
            <g
              key={door.id}
              onMouseEnter={handleEnter}
              onMouseLeave={handleLeave}
            >
              <title>{doorTitle}</title>
              {isHovered && (
                <rect
                  x={left + 1}
                  y={top + 1}
                  width={CELL - 2}
                  height={CELL - 2}
                  rx={6}
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth={2}
                  strokeOpacity={0.75}
                />
              )}
              {open ? (
                <g opacity={blinkingClose ? 0.72 : 1}>
                  {/* Open archway: stone side jambs + top lintel with retracted bar tips */}
                  <rect
                    x={left + 2}
                    y={top + 2}
                    width={5}
                    height={CELL - 4}
                    rx={2}
                    fill="#3E372F"
                    stroke={blinkingClose ? '#F87171' : '#7C6E5B'}
                    strokeWidth={1}
                  />
                  <rect
                    x={left + CELL - 7}
                    y={top + 2}
                    width={5}
                    height={CELL - 4}
                    rx={2}
                    fill="#3E372F"
                    stroke={blinkingClose ? '#F87171' : '#7C6E5B'}
                    strokeWidth={1}
                  />
                  <rect
                    x={left + 2}
                    y={top + 2}
                    width={CELL - 4}
                    height={12}
                    rx={3}
                    fill="#352F28"
                    stroke={blinkingClose ? '#F87171' : '#8C7E6A'}
                    strokeWidth={1.2}
                  />
                  {/* Retracted portcullis tips tucked under lintel */}
                  {[14, 22, 34, 42].map((bx) => (
                    <line
                      key={bx}
                      x1={left + bx}
                      y1={top + 14}
                      x2={left + bx}
                      y2={top + 17.5}
                      stroke={blinkingClose ? '#F87171' : '#A8987A'}
                      strokeWidth={2.6}
                      strokeLinecap="round"
                    />
                  ))}
                  {/* If Shift preview predicts closing, show ghost falling bars */}
                  {blinkingClose && (
                    <g opacity={0.75}>
                      {[14, 22, 34, 42].map((bx) => (
                        <line
                          key={`warn-${bx}`}
                          x1={left + bx}
                          y1={top + 18}
                          x2={left + bx}
                          y2={top + CELL - 6}
                          stroke="#F87171"
                          strokeWidth={2.2}
                          strokeDasharray="4 4"
                        />
                      ))}
                    </g>
                  )}
                  {/* Clear walkable passage tint */}
                  <rect
                    x={left + 8}
                    y={top + 15}
                    width={CELL - 16}
                    height={CELL - 18}
                    rx={4}
                    fill="rgba(237, 231, 220, 0.035)"
                  />
                  {/* Illuminated Glyph badge cleanly housed in the top stone lintel */}
                  <circle
                    cx={cx}
                    cy={top + 8}
                    r={6}
                    fill="#16191B"
                    stroke={blinkingClose ? '#F87171' : '#5EEAD4'}
                    strokeWidth={1.1}
                  />
                  <GlyphShape
                    glyph={door.glyph}
                    cx={cx}
                    cy={top + 8}
                    size={3.8}
                    stroke={blinkingClose ? '#F87171' : '#99F6E4'}
                    fill={blinkingClose ? 'none' : 'rgba(94,234,212,0.28)'}
                  />
                </g>
              ) : (
                <g>
                  {/* Closed Portcullis Gate: dark archway + 4 heavy vertical bars + lock crossbar */}
                  <rect
                    x={left + 2}
                    y={top + 2}
                    width={CELL - 4}
                    height={CELL - 4}
                    rx={4}
                    fill="#1D1A16"
                    stroke={isHovered ? '#FDE68A' : '#8C7E6A'}
                    strokeWidth={1.7}
                  />
                  {/* Stone jambs & lintel */}
                  <rect x={left + 2} y={top + 2} width={5.5} height={CELL - 4} rx={2} fill="#463E35" />
                  <rect x={left + CELL - 7.5} y={top + 2} width={5.5} height={CELL - 4} rx={2} fill="#463E35" />
                  <rect x={left + 2} y={top + 2} width={CELL - 4} height={8} rx={2} fill="#4E453B" />
                  {/* 4 Vertical Iron Portcullis Bars */}
                  {[14, 22, 34, 42].map((bx) => (
                    <g key={bx}>
                      <line
                        x1={left + bx}
                        y1={top + 10}
                        x2={left + bx}
                        y2={top + CELL - 4}
                        stroke="#7D6F5E"
                        strokeWidth={3.8}
                      />
                      <line
                        x1={left + bx - 0.8}
                        y1={top + 10}
                        x2={left + bx - 0.8}
                        y2={top + CELL - 4}
                        stroke="#B8A78F"
                        strokeWidth={1}
                      />
                    </g>
                  ))}
                  {/* Horizontal Locking Crossbar */}
                  <rect
                    x={left + 6}
                    y={cy - 4.5}
                    width={CELL - 12}
                    height={9}
                    rx={2}
                    fill="#2D261F"
                    stroke="#A8987A"
                    strokeWidth={1.3}
                  />
                  {/* Central Lock Medallion */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={11.5}
                    fill="#161411"
                    stroke="#D6C6A5"
                    strokeWidth={1.5}
                  />
                  <GlyphShape
                    glyph={door.glyph}
                    cx={cx}
                    cy={cy}
                    size={6.2}
                    stroke="#EDE7DC"
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* Active Roots (drawn procedurally, colored per segment zone!) */}
        {level.roots.map((root, rootIdx) => {
          const species = root.isGraft ? 'fille-de-l-air' : SPECIES[rootIdx % SPECIES.length];
          const len = state.rootLengths[root.id] ?? 0;
          const seedPx = toPx(root.seedPos.x, root.seedPos.y, level.height);
          // Deux jumelles répondent ensemble : l'une ou l'autre désigne la paire
          const unitId =
            root.twinId && !targetableIds.includes(root.id) ? root.twinId : root.id;
          const isTargetable = targetableIds.includes(unitId);
          const isSelected = selectedTargetId === unitId;
          const cmdPt = getRootCommandPoint(level, state, root.id);
          const cmdPx = toPx(cmdPt.x, cmdPt.y, level.height);
          const graftFed = isGraftFed(level, state, root);
          const seedZone = level.zones.find(
            (z) => z.id === getZoneAt(level, root.seedPos.x, root.seedPos.y)
          );
          const seedWater = WATER[seedZone?.palette ?? 'emerald'];

          const isDryTip =
            dryPulse &&
            dryPulse.tipPos.x === cmdPt.x &&
            dryPulse.tipPos.y === cmdPt.y;

          return (
            <g key={`root-${root.id}`}>
              {sprouts.has(root.id) && (
                <g
                  className="new-sprout"
                  transform={`translate(${seedPx.left + CELL - 11}, ${seedPx.top + CELL - 7})`}
                  pointerEvents="none"
                >
                  <path d="M 0 0 Q -1.5 -7 1 -13" fill="none" stroke="#C084FC" strokeWidth={1.8} strokeLinecap="round" />
                  <path d="M 0 -6 Q -8 -7 -9 -13 Q -2 -13 0 -6 Z" fill="#A855F7" />
                  <path d="M 0.5 -9 Q 6 -10 7.5 -16 Q 1 -16 0.5 -9 Z" fill="#D8B4FE" />
                </g>
              )}
              {/* Seed Bulb inside stone (or floating Graft Bud when root.isGraft) */}
              <g
                onClick={() => isTargetable && onSelectTarget(unitId)}
                className={isTargetable ? 'cursor-pointer' : undefined}
              >
                {root.isGraft ? (
                  <>
                    {/* Graft socket ring (dashed when dormant, living glow when fed) */}
                    <circle
                      cx={seedPx.cx}
                      cy={seedPx.cy}
                      r={13}
                      fill={
                        graftFed
                          ? seedWater.halo
                          : 'rgba(17, 21, 24, 0.45)'
                      }
                      stroke={
                        isSelected && len === 0
                          ? '#FDE68A'
                          : graftFed
                          ? seedWater.bright
                          : '#85968E'
                      }
                      strokeWidth={isSelected && len === 0 ? 2.2 : graftFed ? 1.8 : 1.3}
                      strokeDasharray={graftFed ? undefined : '3 3'}
                    />
                    <circle
                      cx={seedPx.cx}
                      cy={seedPx.cy}
                      r={8.5}
                      fill={graftFed ? '#1C2624' : '#181D1F'}
                      stroke={graftFed ? seedWater.mid : '#5E6B66'}
                      strokeWidth={1.1}
                    />
                    <path
                      d={`M ${seedPx.cx} ${seedPx.cy - 5.5} C ${seedPx.cx + 4.5} ${seedPx.cy - 1}, ${seedPx.cx + 3.5} ${seedPx.cy + 4.5}, ${seedPx.cx} ${seedPx.cy + 5.5} C ${seedPx.cx - 3.5} ${seedPx.cy + 4.5}, ${seedPx.cx - 4.5} ${seedPx.cy - 1}, ${seedPx.cx} ${seedPx.cy - 5.5} Z`}
                      fill={
                        graftFed
                          ? seedWater.bright
                          : '#74857E'
                      }
                      opacity={graftFed ? 1 : 0.65}
                    />
                  </>
                ) : (
                  <>
                    <circle
                      cx={seedPx.cx}
                      cy={seedPx.cy}
                      r={11}
                      fill="#1C2221"
                      stroke={isSelected && len === 0 ? '#FDE68A' : '#85968E'}
                      strokeWidth={isSelected && len === 0 ? 2.2 : 1.4}
                    />
                    <path
                      d={`M ${seedPx.cx} ${seedPx.cy - 6} C ${seedPx.cx + 5} ${seedPx.cy - 1}, ${seedPx.cx + 4} ${seedPx.cy + 5}, ${seedPx.cx} ${seedPx.cy + 6} C ${seedPx.cx - 4} ${seedPx.cy + 5}, ${seedPx.cx - 5} ${seedPx.cy - 1}, ${seedPx.cx} ${seedPx.cy - 6} Z`}
                      fill="#B7D9C6"
                    />
                  </>
                )}
                {showSeedLabels && (
                  <g pointerEvents="none">
                    <rect
                      x={seedPx.cx + 8}
                      y={seedPx.cy - 20}
                      width={16}
                      height={16}
                      rx={4}
                      fill="#111518"
                      stroke="#EDE7DC"
                      strokeOpacity={0.45}
                      strokeWidth={1}
                    />
                    <text
                      x={seedPx.cx + 16}
                      y={seedPx.cy - 8.5}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={600}
                      fontFamily="var(--font-mono)"
                      fill="#FDE68A"
                    >
                      {root.label}
                    </text>
                  </g>
                )}
              </g>

              {/* Segments rendus : ils se referment avant de disparaître */}
              {closing
                .filter((c) => c.rootId === root.id && c.idx >= len && c.idx < root.path.length)
                .map((c) => {
                  const seg = root.path[c.idx];
                  const prev = c.idx === 0 ? root.seedPos : root.path[c.idx - 1];
                  const zoneId = getZoneAt(level, seg.x, seg.y);
                  return (
                    <g key={`closing-${c.key}`} pointerEvents="none">
                      <PlantSegment
                        from={toPx(prev.x, prev.y, level.height)}
                        at={toPx(seg.x, seg.y, level.height)}
                        cell={CELL}
                        palette={level.zones.find((z) => z.id === zoneId)!.palette}
                        species={species}
                        isTip={false}
                        closing
                      />
                    </g>
                  );
                })}

              {/* Active Segments */}
              {Array.from({ length: len }).map((_, idx) => {
                const seg = root.path[idx];
                const prev = idx === 0 ? root.seedPos : root.path[idx - 1];
                const segPx = toPx(seg.x, seg.y, level.height);
                const prevPx = toPx(prev.x, prev.y, level.height);
                const zoneId = getZoneAt(level, seg.x, seg.y);
                const zone = level.zones.find((z) => z.id === zoneId)!;

                const isTip = idx === len - 1;
                const isDirectRetract =
                  showRetractPreview &&
                  retractionPreview?.rootId === root.id &&
                  retractionPreview.segmentPos.x === seg.x &&
                  retractionPreview.segmentPos.y === seg.y;
                const isCascadeWilt =
                  showRetractPreview &&
                  Boolean(
                    retractionPreview?.cascadingSegments?.some(
                      (pt) => pt.x === seg.x && pt.y === seg.y
                    )
                  );
                const isFadingForPreview = isDirectRetract || isCascadeWilt;

                return (
                  <g
                    key={`seg-${root.id}-${idx}`}
                    opacity={isFadingForPreview ? 0.5 : 1}
                    style={{ transition: 'opacity 140ms ease' }}
                    className={isTip && isDryTip ? 'animate-tip-tremble' : undefined}
                    onClick={() => isTip && isTargetable && onSelectTarget(root.id)}
                  >
                    <PlantSegment
                      from={prevPx}
                      at={segPx}
                      cell={CELL}
                      palette={zone.palette}
                      species={species}
                      isTip={isTip}
                      fading={isFadingForPreview}
                    />
                  </g>
                );
              })}

              {/* Dry-failure dust particles at tip */}
              {isDryTip && dryPulse && (
                <g key={`dust-${dryPulse.key}`}>
                  <circle cx={cmdPx.cx - 8} cy={cmdPx.cy - 4} r={3} fill="#D6C6A5" className="animate-dust-rise" />
                  <circle cx={cmdPx.cx + 7} cy={cmdPx.cy - 6} r={2.4} fill="#A8987A" className="animate-dust-rise" />
                  <circle cx={cmdPx.cx} cy={cmdPx.cy - 10} r={2.8} fill="#EDE7DC" className="animate-dust-rise" />
                </g>
              )}

              {/* Targetable / Selected reticle */}
              {isTargetable && !asleep && (
                <g
                  onClick={() => onSelectTarget(root.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={cmdPx.cx}
                    cy={cmdPx.cy}
                    r={isSelected ? 21 : 17}
                    fill="none"
                    stroke={isSelected ? '#FDE68A' : '#EDE7DC'}
                    strokeOpacity={isSelected ? 0.92 : 0.35}
                    strokeWidth={isSelected ? 2 : 1.2}
                    strokeDasharray={isSelected ? '5 4' : '3 4'}
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* Pushable Monolith & Water Blocks */}
        {level.blocks.map((b) => {
          const pos = state.blocks[b.id];
          if (!pos) return null;
          const { left, top } = toPx(pos.x, pos.y, level.height);
          const willFall =
            showRetractPreview &&
            retractionPreview?.affectedBlockIds.includes(b.id);
          const isWater = b.kind === 'water';

          return (
            <g
              key={b.id}
              style={{
                transform: `translate(${left}px, ${top}px)`,
                transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <rect
                x={3}
                y={3}
                width={CELL - 6}
                height={CELL - 6}
                rx={isWater ? 7 : 5}
                fill={isWater ? '#265352' : '#A8987A'}
                stroke={willFall ? '#F87171' : isWater ? '#5EEAD4' : '#EDE7DC'}
                strokeOpacity={willFall ? 0.95 : isWater ? 0.85 : 0.55}
                strokeWidth={willFall ? 2.2 : isWater ? 1.8 : 1.5}
              />
              {/* Carved inner stone / water frame */}
              <rect
                x={9}
                y={9}
                width={CELL - 18}
                height={CELL - 18}
                rx={isWater ? 5 : 2}
                fill={isWater ? '#163536' : '#8C7B60'}
                stroke={isWater ? '#2DD4BF' : '#655844'}
                strokeOpacity={isWater ? 0.5 : 1}
                strokeWidth={1.2}
              />
              {isWater ? (
                <g transform={`translate(${CELL / 2}, ${CELL / 2})`}>
                  <path
                    d="M 0 -8.5 C 4 -3.2, 6.2 0.8, 6.2 3.8 A 6.2 6.2 0 1 1 -6.2 3.8 C -6.2 0.8, -4 -3.2, 0 -8.5 Z"
                    fill="#5EEAD4"
                    stroke="#0F766E"
                    strokeWidth={1.2}
                  />
                  <circle cx={-1.8} cy={2.6} r={1.4} fill="#FFFFFF" opacity={0.7} />
                </g>
              ) : (
                <line x1={12} y1={7} x2={CELL - 12} y2={7} stroke="#D6C6A5" strokeWidth={1.8} opacity={0.65} />
              )}
              {willFall && (
                <path
                  d={`M ${CELL / 2} ${CELL - 15} L ${CELL / 2} ${CELL - 5} M ${CELL / 2 - 4} ${CELL - 9} L ${CELL / 2} ${CELL - 5} L ${CELL / 2 + 4} ${CELL - 9}`}
                  stroke="#F87171"
                  strokeWidth={2}
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </g>
          );
        })}

        {/* Active Plate Overlay Badges (keeps covered plates/locks legible above roots & blocks) */}
        {level.plates.map((plate) => {
          const coveredByRoot = activeSegmentsMap.has(`${plate.pos.x},${plate.pos.y}`);
          const coveredByBlock = getBlockAt(state, plate.pos.x, plate.pos.y) !== null;
          if (!coveredByRoot && !coveredByBlock) return null;

          const { left, top } = toPx(plate.pos.x, plate.pos.y, level.height);
          const active = isPlateActive(level, state, plate.id);
          const blinking =
            showRetractPreview &&
            retractionPreview?.deactivatingPlateIds.includes(plate.id);
          const badgeColor = blinking
            ? '#F87171'
            : plate.type === 'held'
            ? '#5EEAD4'
            : '#FCD34D';

          return (
            <g key={`plate-overlay-${plate.id}`} pointerEvents="none">
              {active && (
                <rect
                  x={left + 3}
                  y={top + 5}
                  width={CELL - 6}
                  height={CELL - 10}
                  rx={10}
                  fill="none"
                  stroke={badgeColor}
                  strokeWidth={2}
                  strokeOpacity={0.85}
                />
              )}
              <circle
                cx={left + CELL - 10}
                cy={top + 10}
                r={8}
                fill="#111518"
                stroke={active ? badgeColor : '#8C7E6A'}
                strokeWidth={1.4}
              />
              <GlyphShape
                glyph={plate.glyph}
                cx={left + CELL - 10}
                cy={top + 10}
                size={4.4}
                stroke={active ? badgeColor : '#D6C6A5'}
                fill={active ? `${badgeColor}44` : 'none'}
              />
            </g>
          );
        })}

        {/* Chebyshev Halo (2-cell radius) around creature when in Halo mode */}
        {mode === 'halo' && (
          <rect
            x={PAD_X + (state.creaturePos.x - 2) * CELL + 2}
            y={PAD_Y + (level.height - 1 - (state.creaturePos.y + 2)) * CELL + 2}
            width={CELL * 5 - 4}
            height={CELL * 5 - 4}
            rx={14}
            fill="none"
            stroke="#EDE7DC"
            strokeOpacity={0.14}
            strokeWidth={1.25}
            strokeDasharray="6 6"
            pointerEvents="none"
            style={{ transition: 'all 140ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        )}

        {/* Onde partie de ses mains, qui révèle l'eau */}
        {waking && (
          <circle
            cx={startPx.cx}
            cy={startPx.top + CELL}
            r={Math.hypot(level.width, level.height) * CELL}
            fill="none"
            stroke="#FDE68A"
            strokeWidth={3}
            vectorEffect="non-scaling-stroke"
            className="wake-ring"
            pointerEvents="none"
            style={{
              transformOrigin: `${startPx.cx}px ${startPx.top + CELL}px`,
              animationDuration: `${Math.hypot(level.width, level.height) * timing.msPerCell}ms`,
            }}
          />
        )}

        <Bruine
          key={level.id}
          left={creaturePx.left}
          top={creaturePx.top}
          cell={CELL}
          facing={state.facing}
          pose={(asleep || waking) && pose === 'repos' ? 'sonde' : pose}
          regret={regret}
          look={look}
          beneath={beneath}
          sapColor={WATER[creatureZone?.palette ?? 'emerald'].bright}
          fallCells={fallCells}
          warning={Boolean(showRetractPreview && retractionPreview?.affectedCreature)}
        />

        {/* Diegetic Water Droplets on Moss Fringes per Zone (no numeric counters!) */}
        {!asleep && level.zones.map((z) => {
          const anchor = zoneAnchors[z.id];
          const status = waterStatus[z.id];
          const illuminated =
            showRetractPreview &&
            (retractionPreview?.zoneId === z.id ||
              Boolean(
                retractionPreview?.cascadingSegments?.some(
                  (pt) => getZoneAt(level, pt.x, pt.y) === z.id
                )
              ));
          return (
            <ZoneDropletCluster
              key={`drops-${z.id}`}
              zone={z}
              maxDrops={status.maxDrops}
              remaining={status.remainingDrops}
              anchorX={anchor.x}
              anchorY={anchor.y}
              illuminated={Boolean(illuminated)}
              beading={waking ? timing : null}
            />
          );
        })}
      </svg>
    </div>
  );
};
