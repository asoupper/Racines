import type { Invocation } from './invocation';
import { WaterFlow } from './WaterFlow';
import { Materials, Fracture, Kernel, MovableStone } from './RuinArt';
import React from 'react';
import { Cliff, Geology } from './Cliff';
import { PaperEveil, PaperGuide, PaperSeed, PaperShoot, PaperTrail } from './PaperEveil';
import { PaperWorld, PaperBranch } from './PaperWorld';
import { ChapterPaper, PaperThorns, PaperVein } from './ChapterPaper';
import { controlScale, leverTravel, inlay, PairLight, Lever, Portcullis, Seal, Slider, Threshold } from './PaperMechanisms';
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
import { flightMs, recoveryMs, strideMs } from './bruineMotion';
import { Bruine, BruinePose, BruineRegret } from './Bruine';
import { PlantSegment, PlantSpecies } from './PlantSegment';
import { soundEngine } from '../engine/audio';

interface GameCanvasProps {
  firstSteps?: boolean;
  gesture: string;
  invocation?: Invocation | null;
  thought?: string;
  highlight?: string;
  season: number;
  level: LevelDef;
  state: GameState;
  mode: ControlMode;
  selectedTargetId: string | null;
  retractionPreview: RetractionPreview | null;
  showRetractPreview: boolean;
  dryPulse: { zoneId:string; tipPos: Point; key: number } | null;
  grid?: boolean;
  coords?: boolean;
  showSeedLabels?: boolean;
  showMechanismLinks?: boolean;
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
const AWAKENING_SLOW = { pauseMs: 1450, msPerCell: 135, dropDelayMs: 1150, dropGapMs: 380 };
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
function useSceneMotion(level: LevelDef, state: GameState, regret: BruineRegret, paper: boolean, compact: boolean) {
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
      duration = paper ? 70 + flightMs(drop) + recoveryMs + 24 : 200 + 75 * drop;
    } else if (paper && (grown > 0 || closed.length > 0)) {
      // Le geste a son propre rythme, même quand les segments se succèdent.
      window.clearTimeout(poseTimer.current);
      setPose('repos');
      setLook(null);
      return;
    } else if (grown > 0) {
      next = 'reveil';
      duration = 420;
    } else if (closed.length > 0) {
      next = 'referme';
      duration = REGRET_MS;
    } else if (walked) {
      next = 'marche';
      duration = paper ? strideMs(compact) + 24 : 210;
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
  }, [level, state, regret, paper, compact]);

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

type AwakeningPhase = 'arrivee' | 'endormie' | 'onde' | 'eveillee';

/**
 * La salle s'affiche sèche ; Bruine pose les mains, une onde part d'elle et révèle l'eau.
 * Purement visuel : jouer tout de suite interrompt la séquence.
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
      setPhase(still ? 'eveillee' : level.id===FIRST_LEVEL_ID?'arrivee':'endormie');
    } else if (state !== firstStateRef.current) {
      setPhase('eveillee');
    }
  }, [level.id, state]);

  React.useEffect(() => {
    if (phase === 'arrivee') {
      const timer=window.setTimeout(()=>setPhase('endormie'),1400);
      return ()=>window.clearTimeout(timer);
    }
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
  { stone: string; stoneEdge: string; bevel: string; bright: string; mid: string; deep: string; moss: string; mossDry: string; air: string; airZoned: string; halo: string }
> = {
  emerald: { stone: '#25545c', stoneEdge: '#35605E', bevel: '#65ac97', bright: '#5EEAD4', mid: '#2DD4BF', deep: '#0F766E', moss: '#2D6A5E', mossDry: '#4E4B42', air: 'rgba(45, 94, 94, 0.06)', airZoned: 'rgba(38, 190, 160, 0.13)', halo: 'rgba(45, 212, 191, 0.14)' },
  amber: { stone: '#955748', stoneEdge: '#8A5B30', bevel: '#e0a261', bright: '#FCD34D', mid: '#F59E0B', deep: '#B45309', moss: '#7D5C2B', mossDry: '#564E43', air: 'rgba(142, 91, 43, 0.06)', airZoned: 'rgba(245, 158, 50, 0.14)', halo: 'rgba(245, 158, 11, 0.14)' },
  azure: { stone: '#465081', stoneEdge: '#3D5690', bevel: '#85a7d5', bright: '#93C5FD', mid: '#60A5FA', deep: '#1D4ED8', moss: '#334E85', mossDry: '#4A4C52', air: 'rgba(59, 91, 160, 0.08)', airZoned: 'rgba(60, 90, 215, 0.17)', halo: 'rgba(96, 165, 250, 0.16)' },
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

function switchMount(level: LevelDef, plate: PlateDef) {
  const { x, y } = plate.pos;
  // Coordonnées de salle orientées vers le haut, SVG vers le bas.
  const directions = [[0, -1, 0], [0, 1, 180], [-1, 0, 90], [1, 0, -90]];
  for (let step = 1; step <= Math.max(level.width, level.height); step++) {
    for (const [dx, dy, angle] of directions) {
      if (level.cells[y + dy * step]?.[x + dx * step] === 'stone') {
        return { angle, length: (step - .5) * CELL };
      }
    }
  }
  return { angle: 180, length: (level.height - y - .5) * CELL };
}

function Gateway({ season, left, top, exit, open, warning, hovered, glyph }: {
  season: number;
  left: number;
  top: number;
  exit: boolean;
  open: boolean;
  warning?: boolean;
  hovered?: boolean;
  glyph?: PlateDef['glyph'];
}) {
  const trim = warning ? '#ff785a' : hovered ? '#fffde2' : '#ffcf63';
  const arch = 'M4 55V27A24 24 0 0 1 52 27V55';
  const raised = open && !warning;
  return (
    <g transform={`translate(${left} ${top})`}>
      <path d={arch} stroke={hovered ? trim : '#502d23'} strokeWidth={7}
        fill={open ? (exit ? 'url(#exitMist)' : 'transparent') : '#122e31'} />
      <path d={arch} stroke="url(#sandstone)" strokeWidth="6" fill="none"/>
      <path d={arch} stroke="#476265" strokeWidth="6" opacity={season} fill="none"/>
      <path d="M8 55V28A20 20 0 0 1 48 28V55" fill="none" stroke={trim} strokeWidth="1.5"/>
      {!open && exit && <>
        <path d="M10 54V28Q10 12 26 10V54Z" fill="#24444a"/>
        <path d="M28 9V54M9 32H47" stroke="#c17739" strokeWidth="2"/>
      </>}
      {!exit && [15, 28, 41].map(x =>
        <g key={x} transform={`translate(${x} 0)`}>
          <path d={`M-3 ${x===28 ? 7 : 14}V${raised ? 16 : 46}H3V${x===28 ? 7 : 14}Z`} fill="#a86027" stroke={trim}
            strokeDasharray={warning ? '4 3' : undefined}/>
          <path transform={`translate(0 ${raised ? 16 : 46})`} d="M-5 0H5L0 9Z" fill="url(#brass)"/>
        </g>
      )}
      {exit && open && <path transform="translate(28 35)" d="M-5 -7L5 0L-5 7"
        stroke="#fff6be" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>}
      {glyph && <g transform={`translate(28 ${open ? 12 : 32})`}>
        <circle r={open ? 9 : 12} fill="#62331e" stroke={trim} strokeWidth="2"/>
        <GlyphShape glyph={glyph} cx={0} cy={0} size={open ? 4.5 : 7} stroke={trim} fill={trim}/>
      </g>}
    </g>
  );
}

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
    <g data-reservoir={zone.id} style={{color:activeFill}} transform={`translate(${anchorX}, ${anchorY})`}>
      <path d={`M-4 3 Q0 -11 13 -9 H${totalWidth-21} Q${totalWidth-6} -11 ${totalWidth-4} 3
        Q${totalWidth-10} 16 ${totalWidth-22} 15H13Q2 15 -4 3Z`}
        fill="#1c2e40" stroke={illuminated ? activeFill : mossFill} strokeWidth={illuminated ? 2.5 : 1.5}/>
      <path d={`M1 9Q${totalWidth/2} 19 ${totalWidth-10} 9Q${totalWidth/2} 23 1 9Z`} fill={mossFill} />
      {Array.from({ length: maxDrops }).map((_, idx) => {
        const isFull = idx < remaining;
        const isRecoveringSlot = illuminated && idx === remaining;
        const dx = 10 + idx * 16;
        const dy = 3;
        return (
          <g key={idx} data-slot={idx} transform={`translate(${dx}, ${dy})`}>
            {/* Teardrop shape */}
            <path
              className={beading && isFull ? 'drop-bead' : undefined}
              d="M0 -9C1 -5 6 -2 6 2A6 6 0 1 1 -6 2C-6 -2 -1 -5 0 -9Z"
              fill={isFull ? (water === WATER.emerald ? "url(#dew)" : activeFill) : isRecoveringSlot ? `${activeFill}66` : 'rgba(17,21,24,0.55)'}
              stroke={isFull ? activeStroke : isRecoveringSlot ? activeFill : '#6fa5a4'}
              strokeWidth={1.2}
              style={{
                transition: 'fill 180ms ease, stroke 180ms ease',
                animationDelay: beading ? `${beading.dropDelayMs + idx * beading.dropGapMs}ms` : undefined,
              }}
            />
            {isFull && !beading && (
              <>
                <path d="M-4 4Q0 7 4 3Q1 10 -4 4" fill={water.deep} opacity=".45"/>
                <path d="M-4 2Q-4 0 -2 -2" stroke="#fffbea" strokeWidth="1.7" fill="none" strokeLinecap="round"/>
              </>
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
  firstSteps, gesture, invocation, thought, highlight,
  grid, coords, showSeedLabels = false, showMechanismLinks = false,
  onSelectTarget,
  onStepDirection,
  onInspectMechanism,
}) => {
  const [hoveredPlateId, setHoveredPlateId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setHoveredPlateId(null);
    onInspectMechanism?.(null);
  }, [level.id, onInspectMechanism]);

  // Transmettre le survol des commandes recouvertes sans bloquer la sélection des pousses.
  const coverHover = (position: Point) => {
    const plate = level.plates.find(p => p.pos.x === position.x && p.pos.y === position.y);
    if (!plate) return {};
    return {
      onMouseEnter: () => setHoveredPlateId(plate.id),
      onMouseLeave: () => setHoveredPlateId(id => id === plate.id ? null : id),
    };
  };

  const svgWidth = level.width * CELL + PAD_X * 2;
  const svgHeight = level.height * CELL + PAD_Y * 2;

  // Chapitres I-II, III-V, VI-XVII, puis le Seuil et le jardin : elle reste et regarde
  const chapter = getChapterForLevel(level.id).index;
  const regret: BruineRegret =
    chapter <= 2 ? 'retient' : chapter <= 5 ? 'detourne' : chapter <= 17 ? 'presse' : 'regarde';
  const { phase, timing } = useAwakening(level, state);
  const sprouts = useSprouts(level, state);
  const paper = level.index >= 1 &&
    new URLSearchParams(window.location.search).get('art') !== 'classic';
  const compact = paper && level.index > 4;
  const { pose, look, beneath, fallCells, closing } = useSceneMotion(level, state, regret, paper, compact);
  const Shoot: React.ComponentType<React.ComponentProps<typeof PlantSegment> & { first?: boolean }> =
    compact ? PaperBranch : paper ? PaperShoot : PlantSegment;
  const asleep = phase === 'endormie' || phase === 'arrivee';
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

  const ritualRoot = invocation && level.roots.find(r => r.id === invocation.rootId);
  const ritualSeed = ritualRoot ? toPx(ritualRoot.seedPos.x,ritualRoot.seedPos.y,level.height) : null;
  const creaturePx = toPx(state.creaturePos.x, state.creaturePos.y, level.height);
  const board = React.useRef<HTMLDivElement>(null);
  React.useEffect(()=>{
    if (!dryPulse || !board.current || gesture!=='dry') return;
    const zone=dryPulse.zoneId;
    const shelf=Array.from(board.current.querySelectorAll<SVGGElement>('[data-reservoir]')).find(el=>el.dataset.reservoir===zone);
    const path=shelf?.querySelector('path');
    path?.classList.add('dry-signal');
    const timer=setTimeout(()=>path?.classList.remove('dry-signal'),400);
    return ()=>{clearTimeout(timer);path?.classList.remove('dry-signal')};
  },[dryPulse,level,gesture]);
  const edge = level.index===4 && state.creaturePos.x===2 && !state.rootLengths.H;
  const startPx = toPx(level.startPos.x, level.startPos.y, level.height);
  const creatureZone = level.zones.find(
    (z) => z.id === getZoneAt(level, state.creaturePos.x, state.creaturePos.y)
  );

  return (
    <div ref={board} className="relative w-full h-full overflow-hidden select-none">
      {/* The scene fills the frame while the grid fits inside it without cropping. */}
      {paper ? <div className="absolute inset-0 pointer-events-none" style={{background:"#29384a"}}/> : <div className="board-landscape absolute inset-0 pointer-events-none">
        <Landscape width={800} height={450} progress={season} room={level.index} />
      </div>}
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        preserveAspectRatio="xMidYMid meet"
        className="puzzle"
        data-art={paper ? 'papier' : 'classic'}
        role="img"
        aria-label={`Salle ${level.index} : ${level.title}`}
        data-target={selectedTargetId ?? undefined}
      >
        <defs>
          <linearGradient id="exitMist" x2="0" y2="1">
            <stop stopColor="#593668" />
            <stop offset=".65" stopColor="#ad5970" />
            <stop offset="1" stopColor="#ffdb83" />
          </linearGradient>
        </defs>

        <Materials />
        <Geology />
        {paper && <g transform={`translate(${PAD_X} ${PAD_Y})`}>
          {level.index === 1 ? <PaperEveil dry={asleep || waterStatus[level.zones[0].id].remainingDrops === 0}
            warning={Boolean(showRetractPreview && retractionPreview)}/> :
            compact ? <PaperWorld level={level} chapter={chapter} cell={CELL}
              dry={level.zones.filter(z => asleep || waterStatus[z.id].remainingDrops === 0).map(z => z.id)}
              warning={showRetractPreview ? retractionPreview?.zoneId : undefined}/> :
            <ChapterPaper room={level.index} width={level.width * CELL} height={level.height * CELL}
              dry={asleep || waterStatus[level.zones[0].id].remainingDrops === 0}
              warning={Boolean(showRetractPreview && retractionPreview)}/>}
        </g>}
        {/* Subtle interior ruin grid */}
        {Array.from({ length: level.height }).map((_, y) =>
          Array.from({ length: level.width }).map((__, x) => {
            const cell = level.cells[y][x];
            const { left, top } = toPx(x, y, level.height);
            if (cell === 'void') {
              if (level.cells[y][x - 1] === 'void') return null;
              let end = x + 1;
              while (level.cells[y][end] === 'void') end++;
              const span = (end - x) * CELL;
              const hint = (paper ? 'Ronces' : 'Pieux') + ' · Une chute ramène Bruine au dernier endroit sûr.';
              return (
                <g key={`abyss-${x}-${y}`} transform={`translate(${left} ${top})`}
                  onMouseEnter={() => onInspectMechanism?.(hint)} onMouseLeave={() => onInspectMechanism?.(null)}>
                  <title>{hint}</title>
                  {paper ? <PaperThorns span={span} low={level.index === 4}/> : <>
                  <rect y="45" width={span} height="11" fill="#412a2e"/>
                  {Array.from({ length: 2 * (end - x) }, (_, i) => {
                    const tip = [6, 13, 3, 10][i % 4];
                    return (
                      <g key={i} transform={`translate(${(i + .5) * CELL / 2} 0)`}>
                        <path d={`M-9 52V26L${i % 2 ? 3 : -3} ${tip}L9 26V52Z`} fill="#703628" stroke="#432537" strokeWidth="1.5"/>
                        <path d="M-8 26L1 22V50H-8Z" fill="#be6041"/>
                        <path d={`M-9 26L${i % 2 ? 3 : -3} ${tip}L9 26L0 31Z`} fill="#ff9166"/>
                        <path d={`M-9 26L${i % 2 ? 3 : -3} ${tip}L0 31Z`} fill="#fff1bb"/>
                        <path d="M-9 39L-13 32L-5 37L8 35L12 30L9 43L-9 46Z" fill="#753520" stroke="#52251b"/>
                        <path d="M-3 32L-5 50L-1 40Z" fill="#f2ad58"/>
                      </g>
                    );
                  })}
                  </>}
                </g>
              );
            }
            if (cell !== 'stone') {
              const zoneId = getZoneAt(level, x, y);
              const z = level.zones.find((zn) => zn.id === zoneId)!;
              const tint = level.zones.length > 1 ? WATER[z.palette].airZoned : WATER[z.palette].air;
              return (
                <g key={`bg-${x}-${y}`}>
                  <rect
                    x={left}
                    y={top}
                    width={CELL}
                    height={CELL}
                    fill={paper && level.zones.length===1 ? 'transparent' : tint}
                    stroke="none"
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
              strokeOpacity={0.5}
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
              strokeOpacity={0.5}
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
            strokeOpacity={0.5}
            strokeWidth={1.5}
            strokeDasharray="6 6"
          />
        )}

        {/* Stone cells with zone hydration tinting & dry cracks */}
        {Array.from({ length: level.height }).map((_, y) =>
          Array.from({ length: level.width }).map((__, x) => {
            if (paper || level.cells[y][x] !== 'stone') return null;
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
            return (
              <Cliff key={`rock-${x}-${y}`} level={level} x={x} y={y} left={left} top={top}
                size={CELL} palette={zone.palette} color={isDry ? '#615060' : water.stone}
                rim={isDry ? '#ac8181' : water.bevel} highlight={isIlluminated ? water.bright : undefined}
                dry={isDry} season={season} delay={wakeDelay} waking={waking} />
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
                <g transform={`translate(${left} ${top})`}>
                  <Fracture paper={compact}/>
                </g>
              </g>
            </g>
          );
        })}

        {/* Engraved Plate-to-Door Conduit Filaments */}
        {showMechanismLinks && level.doors.map((door) => {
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
          if (paper) return <PaperVein key={door.id} x={pPx.cx} y={pPx.cy}
            dx={dx} dy={dy} compact={compact} active={open} warning={isWarning} hovered={isHovered}/>;
          const baseColor =
            plate.type === 'held'
              ? '#5EEAD4'
              : plate.type === 'latch'
              ? '#F59E0B'
              : '#FCD34D';
          const strokeColor = isWarning ? '#F87171' : baseColor;

          return (
            <g key={door.id} pointerEvents="none">
            <path
              d={`M ${pPx.cx} ${pPx.cy} Q ${ctrlX} ${ctrlY} ${dPx.cx} ${dPx.cy}`}
              fill="none"
              stroke={strokeColor}
              strokeOpacity={isHovered || isWarning ? 0.85 : open ? 0.7 : 0.52}
              strokeWidth={isHovered || isWarning ? 2.4 : open ? 2.5 : 1.9}
              strokeDasharray={open || isHovered || isWarning ? undefined : '3 5'}
              strokeLinecap="round"
              pointerEvents="none"
              style={{ transition: 'stroke-opacity 160ms ease, stroke-width 160ms ease' }}
            />
            {open && <path className="sap-run" pathLength="100"
              d={`M ${pPx.cx} ${pPx.cy} Q ${ctrlX} ${ctrlY} ${dPx.cx} ${dPx.cy}`}
              stroke="#fffae3" strokeWidth="4" strokeLinecap="round" fill="none"/>}
            </g>
          );
        })}

        {/* Always-open Exit (>) */}
        {Array.from({ length: level.height }).map((_, y) =>
          Array.from({ length: level.width }).map((__, x) => {
            if (level.cells[y][x] !== 'exit') return null;
            const { left, top } = toPx(x, y, level.height);
            return (
              <g key={`exit-${x}-${y}`}>
                <title>Sortie ouverte — amener la lutine ici</title>
                {paper ? <g transform={`translate(${left} ${top})`}>
                  <Threshold chapter={chapter} compact={compact} lit={state.creaturePos.y===y} active/>
                </g> :
                  <Gateway season={season} left={left} top={top} exit open />}
              </g>
            );
          })
        )}

        {/* Carved tracks ("Tracés gravés") for all roots */}
        {level.roots.map((root) => {
          const pts = [root.seedPos, ...root.path].map((p) =>
            toPx(p.x, p.y, level.height)
          );
          if (paper && level.index !== 1) return <PaperTrail key={root.id} points={pts}
            length={state.rootLengths[root.id] ?? 0}/>;
          if (paper) return <PaperGuide key={root.id} x={pts[0].cx} y={pts[0].cy}
            cell={CELL} length={state.rootLengths[root.id] ?? 0}/>;
          // Courber les angles du sillon sans déplacer le centre des cases.
          const track = pts.reduce((d, p, i) => {
            if (!i) return `M${p.cx} ${p.cy}`;
            const prev = pts[i-1];
            const before = pts[i-2] ?? prev;
            const next = pts[i+1] ?? p;
            const x1 = prev.cx + (p.cx - before.cx) / 6;
            const y1 = prev.cy + (p.cy - before.cy) / 6;
            const x2 = p.cx - (next.cx - prev.cx) / 6;
            const y2 = p.cy - (next.cy - prev.cy) / 6;
            return d + `C${x1} ${y1} ${x2} ${y2} ${p.cx} ${p.cy}`;
          }, '');
          return (
            <g key={`track-${root.id}`} pointerEvents="none">
              <path d={track} stroke="#fff1bc" opacity=".57" fill="none" strokeWidth="6" strokeLinecap="round"/>
              <path d={track} stroke="#673326" opacity=".73" fill="none" strokeWidth="3.5" strokeLinecap="round"/>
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
          const lit = selectedTargetId === root.id || selectedTargetId === root.twinId;
          return (
            <g key={`twin-${root.id}`} pointerEvents="none">
              <path
                d={`M ${a.cx} ${a.cy} Q ${(a.cx + b.cx) / 2} ${(a.cy + b.cy) / 2 + 26} ${b.cx} ${b.cy}`}
                fill="none"
                stroke="#ffca5a"
                strokeOpacity={lit ? 1 : .88}
                strokeWidth={lit ? 2.8 : 2.2}
                strokeLinecap="round"
              />
              {[a, b].map((p, k) => (
                <circle key={k} cx={p.cx} cy={p.cy} r={16} fill="none" stroke="#ffca5a" strokeOpacity={lit ? 0.95 : 0.6} strokeWidth={1.8} />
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
              <path d={`M${a.cx} ${a.cy}C${a.cx} ${b.cy} ${b.cx} ${a.cy} ${b.cx} ${b.cy}`}
                stroke="#6d331e" fill="none" pointerEvents="none" strokeWidth="6"/>
              <path d={`M${a.cx} ${a.cy}C${a.cx} ${b.cy} ${b.cx} ${a.cy} ${b.cx} ${b.cy}`}
                stroke={lit ? '#fff6b5' : '#ec954e'} fill="none" pointerEvents="none" strokeWidth="3"/>
              <g transform={`translate(${a.cx} ${a.cy}) scale(${b.cx >= a.cx ? 1 : -1} 1)`}>
                <path d="M-6 -16Q2 -5 14 -5V5Q2 5 -6 16Z" fill="url(#brass)" stroke="#773e23"/>
                <ellipse cx="-6" rx="9" ry="16" fill="#542816" stroke={lit ? '#fff6b5' : '#ffb959'} strokeWidth="3"/>
                <path d="M-8 -12Q-17 0 -7 12Q-12 0 -8 -12" fill="#d98135"/>
              </g>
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
              ? `Interrupteur à déclic (${glyphLabel}) · ${
                  active
                    ? 'enclenché — reste actif même après rétraction'
                    : 'un contact avec une racine ouvre la porte pour de bon'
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
              : `Interrupteur à maintenir (${glyphLabel}) · ${
                  active
                    ? 'maintenu par une racine — porte ouverte tant qu’elle y reste'
                    : 'laisser une racine sur ce bouton pour maintenir la porte ouverte'
                }`;

          const handleEnter = () => {
            setHoveredPlateId(plate.id);
            onInspectMechanism?.(inspectText);
          };
          const handleLeave = () => {
            setHoveredPlateId((prev) => (prev === plate.id ? null : prev));
            onInspectMechanism?.(null);
          };
          // La zone transparente conserve la surface de survol sans bloquer la marche.
          const hitArea = (x: number, y: number) =>
            <rect x={x} y={y} width={CELL} height={CELL} fill="transparent"
              onClick={() => {
                if (plate.pos.x < state.creaturePos.x) onStepDirection(-1);
                if (plate.pos.x > state.creaturePos.x) onStepDirection(1);
              }}/>;


          if (plate.type === 'latch' || plate.type === 'held') {
            const latch = plate.type === 'latch';
            const ink = blinking ? '#ff786e' : latch ? '#ffd078' : '#86f5dd';
            const mount = switchMount(level, plate);
            return (
              <g key={plate.id} transform={`translate(${cx} ${cy})`}
                onMouseEnter={handleEnter} onMouseLeave={handleLeave}
                onPointerDown={handleEnter} onPointerUp={handleLeave} onPointerCancel={handleLeave}>
                <title>{inspectText}</title>
                {paper && hitArea(-CELL/2, -CELL/2)}
                {paper ? <Lever chapter={chapter} glyph={plate.glyph} latch={latch} mount={mount}
                  active={active} hovered={isHovered} warning={blinking}/> : <>
                {/* Support fixé au rocher le plus proche, derrière le bouton. */}
                <g transform={`rotate(${mount.angle})`}>
                  <path d={`M-5 0V${mount.length}H5V0`} fill="#73472b" stroke="#282437" strokeWidth="2"/>
                  <path d={`M0 0V${mount.length}`} stroke={ink} strokeWidth="2" opacity={active ? 1 : .55}/>
                  <path transform={`translate(0 ${mount.length})`} d="M-14 3L-10 -5H10L14 3Z" fill="url(#brass)" stroke={ink} strokeWidth="1.6"/>
                </g>
                <circle r="18" fill="url(#brass)" stroke={isHovered ? '#fff' : ink} strokeWidth="2"/>
                <circle r="14" cy={active ? 0 : -3} fill={active ? ink : latch ? '#6f371d' : '#185051'} stroke={ink} strokeWidth="1.6"/>
                <g className={active && latch ? 'snap-lock' : undefined}>
                <GlyphShape glyph={plate.glyph} cx={0} cy={active ? 0 : -3} size={8}
                  stroke={active ? '#242338' : '#fffadd'} fill={latch ? (active ? '#242338' : ink) : 'none'}/></g>
                <path d="M-6 13H6" stroke={active ? '#fff' : '#141828'} strokeWidth="3" strokeLinecap="round"/>
                </>}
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
                <g transform={paper ? `translate(${cx} ${top+CELL}) scale(${controlScale}) translate(${-cx} ${-top-CELL})` : undefined}>
                <path transform={`translate(${left} ${top})`} d="M2 56Q5 44 28 44T54 56Z" fill="#613520"/>
                <g style={{ transform: `translate(${left}px, ${padTop}px)`, transition: 'transform 120ms ease' }}>
                  <path d={paper ? (chapter<9 ? "M3 7L9 -3L44 -4L53 7Z" : "M3 6Q8 -7 28 -2Q47 -7 53 6L28 8Z") : "M3 9Q6 -6 28 -6T53 9Z"}
                    fill={paper ? "url(#eveil-door)" : "url(#brass)"} stroke="#69321c" strokeWidth={paper?1:2}/>
                  <GlyphShape glyph={plate.glyph} cx={28} cy={2} size={paper ? 6.5 : 5} stroke={active ? '#fff7bf' : '#592917'} fill={active ? '#fff49c' : paper ? inlay[plate.glyph] : '#673418'}/>
                </g>
                </g>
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
                {paper && hitArea(left, top)}
                <g transform={paper ? `translate(${cx} ${cy}) scale(${controlScale}) translate(${-cx} ${-cy})` : undefined}>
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
                <circle cx={cx} cy={cy} r="19" fill={active ? '#915325' : '#273937'} stroke={strokeCol} strokeWidth="3"/>
                <circle cx={cx} cy={cy} r="16.5" fill="none" stroke="url(#brass)" strokeWidth="2"/>
                {compact && <circle cx={cx} cy={cy} r="17" fill="url(#eveil-fibres)" filter="url(#eveil-cast)"/>}
                {/* Top Droplet Gauge: filled in zone color while basin > 0; hollow & crossed when 0 */}
                <g transform={`translate(${cx}, ${top + 19}) scale(1.15)`}>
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
                  size={paper ? 6.6 : 5.2}
                  stroke={active ? '#FDE68A' : paper ? inlay[plate.glyph] : '#D6C6A5'}
                  fill={active ? 'rgba(253,230,138,0.34)' : 'none'}
                />
                </g>
              </g>
            );
          }

          return null;
        })}

        {/* Doors (Portes intérieures à herse & Portails de sortie) */}
        {level.doors.map((door) => {
          const { left, top } = toPx(door.pos.x, door.pos.y, level.height);
          const open = isDoorOpen(level, state, door.id);
          const isFinalExit = door.isExit !== false;
          const blinkingClose =
            showRetractPreview &&
            retractionPreview?.closingDoorIds.includes(door.id);
          const isHovered = hoveredPlateId === door.linkedPlateId;
          const glyphLabel = GLYPH_NAMES[door.glyph];

          const doorTitle = isFinalExit
            ? `Portail de sortie (${glyphLabel}) · ${
                open ? 'ouvert — amener la lutine ici' : 'active le bouton de même symbole'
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

          return (
            <g key={door.id} onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
              <title>{doorTitle}</title>
              {paper ? <g transform={`translate(${left} ${top})`}>
                {isFinalExit ?
                  <Threshold chapter={chapter} compact={compact} lit={open} glyph={door.glyph}
                    active={open} hovered={isHovered} warning={blinkingClose}/> :
                  <Portcullis chapter={chapter} glyph={door.glyph} active={open} hovered={isHovered} warning={blinkingClose}/>}
              </g> :
              <Gateway season={season} left={left} top={top} exit={isFinalExit} open={open} glyph={door.glyph}
                hovered={isHovered} warning={blinkingClose} />}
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
              {!paper && sprouts.has(root.id) && (
                <g
                  className="new-sprout"
                  transform={`translate(${seedPx.left + CELL - 11}, ${seedPx.top + CELL - 7})`}
                  pointerEvents="none"
                >
                  <path d="M 0 0 Q -1.5 -7 1 -13" fill="none" stroke="#9bca7d" strokeWidth={1.8} strokeLinecap="round" />
                  <path d="M 0 -6 Q -8 -7 -9 -13 Q -2 -13 0 -6 Z" fill="#6baa75" />
                  <path d="M 0.5 -9 Q 6 -10 7.5 -16 Q 1 -16 0.5 -9 Z" fill="#bbed95" />
                </g>
              )}
              {/* Seed Bulb inside stone (or floating Graft Bud when root.isGraft) */}
              <g
                onClick={() => isTargetable && onSelectTarget(unitId)}
                className={isTargetable ? 'cursor-pointer' : undefined}
              >
                <title>{!paper && sprouts.has(root.id)
                  ? 'Petite pousse après rétraction complète · Décor sans effet sur le jeu'
                  : root.twinId ? 'Graines jumelles · Elles poussent et se rétractent ensemble'
                  : 'Graine · Une goutte par case de pousse'}</title>
                <g transform={`translate(${seedPx.cx} ${seedPx.cy})`}>
                  {highlight===root.id && !asleep && <circle className="seed-call" r="23" fill="none" stroke={seedWater.bright} strokeWidth="2" pointerEvents="none"/>}
                  {paper ? (
                    <g transform={`rotate(${root.path[0] ? Math.atan2(root.path[0].x - root.seedPos.x,
                      root.path[0].y - root.seedPos.y) * 180 / Math.PI : 0})`}>
                      {root.isGraft && <path d="M-14 -2L0 -16L14 -2L0 15Z" stroke="#fff1ce" strokeDasharray={graftFed ? undefined : '3 3'}
                        fill={graftFed ? '#a85698' : '#584363'} strokeWidth="1.6"/>}
                      {root.twinId && <path d="M-2 13a5 5 0 1 1 -10 0a5 5 0 1 1 10 0H2a5 5 0 1 1 10 0a5 5 0 1 1 -10 0"
                        stroke="#ffeeb6" strokeWidth="2" fill="#61456a"/>}
                      <PaperSeed growing={len > 0} selected={isSelected && len === 0} awake={!asleep} accent={seedWater.bright}/>
                    </g>
                  ) :
                    <Kernel graft={root.isGraft} fed={graftFed} twin={Boolean(root.twinId)}
                    selected={isSelected && len === 0} accent={seedWater.bright}/>}
                </g>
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
                      <Shoot first={c.idx === 0}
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
                    {...coverHover(seg)}
                    onClick={() => isTip && isTargetable && onSelectTarget(root.id)}
                  >
                    <Shoot first={idx === 0}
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
                    strokeWidth={paper ? (isSelected ? 1.15 : .85) : isSelected ? 2 : 1.2}
                    strokeDasharray={paper ? '12 5' : isSelected ? '5 4' : '3 4'}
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
              {...coverHover(pos)}
              style={{
                transform: `translate(${left}px, ${top}px)`,
                transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {paper ? <Slider chapter={chapter} water={isWater} warning={Boolean(willFall)}/> :
                <MovableStone water={isWater} warning={Boolean(willFall)}/>}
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
          if (paper) return <g key={plate.id} pointerEvents="none" transform={`translate(${left+CELL-10} ${top+10})`}>
            <Seal glyph={plate.glyph} active={active} warning={blinking} hovered={hoveredPlateId===plate.id}/>
          </g>;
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

        {/* Un même halo pour la commande et ses portes, sans trait sur le décor. */}
        {level.plates.map(plate => {
          const active = isPlateActive(level, state, plate.id);
          const {x,y} = plate.pos;
          const {cx,cy,left,top} = toPx(x,y,level.height);
          const covered = activeSegmentsMap.has(`${x},${y}`) || getBlockAt(state,x,y) !== null;
          const scale = paper ? controlScale : 1;
          const control = {x:cx, y:cy};
          if (covered) {
            control.x = left+CELL-10;
            control.y = top+10;
          } else if (plate.type === 'weight') {
            control.y = top+CELL-(active ? 7 : 14)*scale;
          } else if (plate.type === 'dry' || plate.type === 'full') {
            control.y += 8*scale;
          } else if (paper && active) {
            const angle = switchMount(level,plate).angle*Math.PI/180;
            control.x -= Math.sin(angle)*leverTravel*scale;
            control.y += Math.cos(angle)*leverTravel*scale;
          }
          const points = [control];
          for (const door of level.doors) {
            if (door.linkedPlateId !== plate.id) continue;
            const pos = toPx(door.pos.x,door.pos.y,level.height);
            const offset = paper
              ? door.isExit === false ? 9 : compact ? 10 : -40
              : isDoorOpen(level,state,door.id) ? 12 : 32;
            points.push({x:pos.cx,y:pos.top+offset});
          }
          return <PairLight key={level.id+'-'+plate.id} points={points} active={active}
            glyph={plate.glyph} hovered={hoveredPlateId===plate.id}
            warning={showRetractPreview && retractionPreview?.deactivatingPlateIds.includes(plate.id)}/>;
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

        {level.roots.map(root=>{
          const len=state.rootLengths[root.id]??0;
          if(!len) return null;
          const pt=root.path[len-1];
          const tip=toPx(pt.x,pt.y,level.height);
          const zone=level.zones.find(z=>z.id===getZoneAt(level,pt.x,pt.y))!;
          if(waterStatus[zone.id].remainingDrops) return null;
          return <g key={root.id} transform={`translate(${tip.cx} ${tip.cy})`} pointerEvents="none">
            <circle cy="6" r="4" fill={WATER[zone.palette].bright} stroke="#204048"/>
            {highlight===root.id && <path className="stored-drop" d="M0 -8Q-11 6 0 7Q11 6 0 -8" fill={WATER[zone.palette].bright} stroke="white"/>}
          </g>;
        })}
        {edge && <g pointerEvents="none" transform={`translate(${creaturePx.left+CELL+6} ${creaturePx.top+CELL})`}>
          {[0,1,2].map(i=><circle key={i} className="falling-dust" cx={i*6} r={3-i*.6} fill="#f3c88a" style={{animationDelay:i*.18+'s'}}/>)}
        </g>}
        <Bruine
          invocation={pose === 'chute' ? null : invocation}
          seed={ritualSeed}
          paper={paper} compact={compact}
          key={level.id}
          left={creaturePx.left}
          top={creaturePx.top}
          cell={CELL}
          facing={state.facing}
          pose={(phase==='endormie' || waking || edge) && pose === 'repos' ? 'sonde' : pose}
          regret={regret}
          look={look}
          beneath={beneath}
          sapColor={WATER[creatureZone?.palette ?? 'emerald'].bright}
          fallCells={fallCells}
          warning={Boolean(showRetractPreview && retractionPreview?.affectedCreature)}
        />

        {firstSteps && !asleep && !waking && <g
          transform={`translate(${creaturePx.cx} ${creaturePx.top+CELL+17})`}
          fill="none" stroke="#fff5cf" strokeWidth="2.5" strokeLinecap="round" pointerEvents="none">
          <path d="M-8 0 H-24 M-18 -6 L-24 0 L-18 6 M8 0 H24 M18 -6 L24 0 L18 6"/>
        </g>}
        {thought && <foreignObject key={thought} pointerEvents="none"
          x={Math.max(4,Math.min(svgWidth-272,creaturePx.cx-134))}
          y={paper && !compact ? Math.max(4, creaturePx.top - 116)
            : level.index===5 ? creaturePx.top+CELL*2+3 : creaturePx.top>104 ? creaturePx.top-60 : creaturePx.top+CELL+6} width={268} height={76}>
          <div className="thought">{thought}</div>
        </foreignObject>}
        {(grid || coords) && <g pointerEvents="none">
          {level.cells.map((row,y) => row.map((_,x) => {
            const {left,top} = toPx(x,y,level.height);
            return <g key={x + ',' + y} transform={`translate(${left} ${top})`}>
              {grid && <rect width={CELL} height={CELL} fill="none" stroke="white" strokeOpacity=".5"/>}
              {coords && <text x="3" y="13" fontSize="11" fill="white" stroke="#152330" strokeWidth="3" paintOrder="stroke">{x},{y}</text>}
            </g>;
          }))}
        </g>}
        {/* Diegetic Water Droplets on Moss Fringes per Zone (no numeric counters!) */}
        {!asleep && level.zones.length > 1 && level.zones.map((z) => {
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
      {!asleep && level.zones.length === 1 && level.zones.map(zone => {
        const {remainingDrops, maxDrops} = waterStatus[zone.id];
        const width = maxDrops * 16 + 22;
        return <svg key={zone.id} className="reserve" width={width * 1.35} viewBox={`0 0 ${width} 36`}
          role="img" aria-label={`Eau : ${remainingDrops} sur ${maxDrops}`}>
          <ZoneDropletCluster zone={zone} maxDrops={maxDrops} remaining={remainingDrops}
            anchorX={8} anchorY={14} illuminated={showRetractPreview && !!retractionPreview} beading={waking ? timing : null}/>
        </svg>;
      })}
      <WaterFlow key={level.id} level={level} state={state} kind={gesture}
        invocation={paper && pose !== 'chute' ? invocation : null}
        center={pt=>toPx(pt.x,pt.y,level.height)}/>
    </div>
  );
};
