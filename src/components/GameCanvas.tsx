import React from 'react';
import {
  getBlockAt,
  getRootCommandPoint,
  getTargetableRootIds,
  getWaterStatus,
  getZoneAt,
  isDoorOpen,
  isGraftFed,
  isPlateActive,
} from '../engine/rules';
import {
  ControlMode,
  GameState,
  LevelDef,
  Point,
  RetractionPreview,
  ZoneDef,
} from '../engine/types';

interface GameCanvasProps {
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
}

const CELL = 56;
const PAD_X = 28;
const PAD_Y = 28;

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
  glyph: 'diamond' | 'crescent' | 'triangle';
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
  // crescent
  const r = size * 0.9;
  const d = `M ${cx + r * 0.3} ${cy - r} A ${r} ${r} 0 1 0 ${cx + r * 0.3} ${cy + r} A ${r * 0.72} ${r * 0.72} 0 1 1 ${cx + r * 0.3} ${cy - r} Z`;
  return <path d={d} stroke={stroke} fill={fill} strokeWidth={1.5} strokeLinejoin="round" className={className} />;
}

function ZoneDropletCluster({
  zone,
  maxDrops,
  remaining,
  anchorX,
  anchorY,
  illuminated,
}: {
  zone: ZoneDef;
  maxDrops: number;
  remaining: number;
  anchorX: number;
  anchorY: number;
  illuminated: boolean;
}) {
  const isEmerald = zone.palette === 'emerald';
  const activeFill = isEmerald ? '#5EEAD4' : '#FCD34D';
  const activeStroke = isEmerald ? '#0F766E' : '#B45309';
  const mossFill = isEmerald
    ? remaining > 0 ? '#2D6A5E' : '#4E4B42'
    : remaining > 0 ? '#7D5C2B' : '#564E43';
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
              d="M 0 -7 C 3.2 -2.8, 4.8 0.5, 4.8 3 A 4.8 4.8 0 1 1 -4.8 3 C -4.8 0.5, -3.2 -2.8, 0 -7 Z"
              fill={isFull ? activeFill : isRecoveringSlot ? `${activeFill}66` : 'rgba(17,21,24,0.55)'}
              stroke={isFull ? activeStroke : isRecoveringSlot ? activeFill : 'rgba(255,255,255,0.16)'}
              strokeWidth={1.2}
              style={{ transition: 'fill 180ms ease, stroke 180ms ease' }}
            />
            {isFull && (
              <circle cx={-1.3} cy={2.2} r={1.1} fill="#FFFFFF" opacity={0.65} />
            )}
          </g>
        );
      })}
    </g>
  );
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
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
}) => {
  const svgWidth = level.width * CELL + PAD_X * 2;
  const svgHeight = level.height * CELL + PAD_Y * 2;

  const waterStatus = getWaterStatus(level, state);
  const targetableIds = getTargetableRootIds(level, state, mode);

  // Identify boundary y-level or x-level between 2 zones if applicable
  const zoneDividerY = React.useMemo(() => {
    if (level.zones.length < 2) return null;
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
    if (level.zones.length < 2 || zoneDividerY !== null) return null;
    for (let x = 1; x < level.width; x++) {
      const prevZ = getZoneAt(level, x - 1, 0);
      const currZ = getZoneAt(level, x, 0);
      if (prevZ !== currZ) {
        return PAD_X + x * CELL;
      }
    }
    return null;
  }, [level, zoneDividerY]);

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
        } else {
          const isUpper = maxYCell === level.height - 1;
          bestX = PAD_X + 12;
          bestY = isUpper
            ? PAD_Y + 14
            : PAD_Y + (level.height - 1) * CELL + CELL - 16;
        }
      }
      anchors[z.id] = { x: bestX, y: bestY };
    }
    return anchors;
  }, [level, zoneDividerX, svgWidth, waterStatus]);

  const creaturePx = toPx(state.creaturePos.x, state.creaturePos.y, level.height);

  return (
    <div className="relative w-full flex items-center justify-center select-none">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full max-w-[780px] max-h-[68vh] h-auto rounded-xl bg-[#161B1E] border border-white/8 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        role="img"
        aria-label={`Salle ${level.index} : ${level.title}`}
      >
        <defs>
          <radialGradient id="ruinAmbient" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#22292E" />
            <stop offset="100%" stopColor="#121619" />
          </radialGradient>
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
        <rect x={0} y={0} width={svgWidth} height={svgHeight} fill="url(#ruinAmbient)" rx={12} />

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
              const tint =
                z.palette === 'emerald'
                  ? 'rgba(45, 94, 94, 0.06)'
                  : 'rgba(142, 91, 43, 0.06)';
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

        {/* Stone cells with zone hydration tinting & dry cracks */}
        {Array.from({ length: level.height }).map((_, y) =>
          Array.from({ length: level.width }).map((__, x) => {
            if (level.cells[y][x] !== 'stone') return null;
            const { left, top } = toPx(x, y, level.height);
            const zoneId = getZoneAt(level, x, y);
            const zone = level.zones.find((z) => z.id === zoneId)!;
            const status = waterStatus[zoneId];
            const isDry = status.remainingDrops === 0;
            const isIlluminated =
              showRetractPreview && retractionPreview?.zoneId === zoneId;

            let fill = '#4A433B';
            let edge = '#61574C';
            if (zone.palette === 'emerald') {
              fill = isDry ? '#4A443D' : '#264645';
              edge = isDry ? '#5E564D' : '#35605E';
            } else {
              fill = isDry ? '#4E463D' : '#6C4725';
              edge = isDry ? '#62594E' : '#8A5B30';
            }

            return (
              <g key={`stone-${x}-${y}`}>
                <rect
                  x={left + 0.5}
                  y={top + 0.5}
                  width={CELL - 1}
                  height={CELL - 1}
                  rx={3}
                  fill={fill}
                  stroke={isIlluminated ? (zone.palette === 'emerald' ? '#5EEAD4' : '#FCD34D') : edge}
                  strokeWidth={isIlluminated ? 1.4 : 1}
                  style={{ transition: 'fill 240ms ease, stroke 180ms ease' }}
                />
                {/* Bevel highlight on top edge of exposed stone */}
                {y + 1 < level.height && level.cells[y + 1][x] !== 'stone' && (
                  <rect
                    x={left + 2}
                    y={top + 1.5}
                    width={CELL - 4}
                    height={3.5}
                    rx={1.5}
                    fill={isDry ? '#786F63' : zone.palette === 'emerald' ? '#3B746E' : '#A9733C'}
                    opacity={0.75}
                  />
                )}
                {/* Dry stone crack pattern */}
                {isDry && (
                  <rect
                    x={left + 1}
                    y={top + 1}
                    width={CELL - 2}
                    height={CELL - 2}
                    fill="url(#dryCracks)"
                    rx={3}
                  />
                )}
              </g>
            );
          })
        )}

        {/* Always-open Exit (>) */}
        {Array.from({ length: level.height }).map((_, y) =>
          Array.from({ length: level.width }).map((__, x) => {
            if (level.cells[y][x] !== 'exit') return null;
            const { left, top, cx, cy } = toPx(x, y, level.height);
            return (
              <g key={`exit-${x}-${y}`}>
                <rect
                  x={left + 4}
                  y={top + 4}
                  width={CELL - 8}
                  height={CELL - 8}
                  rx={8}
                  fill="url(#exitMist)"
                  stroke="#FDE68A"
                  strokeOpacity={0.55}
                  strokeWidth={1.5}
                />
                <path
                  d={`M ${cx - 5} ${cy - 7} L ${cx + 5} ${cy} L ${cx - 5} ${cy + 7}`}
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth={2.2}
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
              <polyline
                points={polyPoints}
                fill="none"
                stroke="#EDE7DC"
                strokeOpacity={0.22}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="3 7"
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

        {/* Plates (Socles) */}
        {level.plates.map((plate) => {
          const { left, top, cx, cy } = toPx(plate.pos.x, plate.pos.y, level.height);
          const active = isPlateActive(level, state, plate.id);
          const blinking =
            showRetractPreview &&
            retractionPreview?.deactivatingPlateIds.includes(plate.id);

          if (plate.type === 'latch') {
            // Stone jaw mechanism ("mâchoire de pierre")
            return (
              <g
                key={plate.id}
                opacity={blinking ? 0.45 : 1}
                style={{ transition: 'opacity 160ms ease' }}
              >
                {/* Upper & lower jaw teeth */}
                <path
                  d={
                    active
                      ? `M ${left + 10} ${top + 14} L ${cx} ${cy - 3} L ${left + CELL - 10} ${top + 14}`
                      : `M ${left + 10} ${top + 8} L ${cx} ${top + 17} L ${left + CELL - 10} ${top + 8}`
                  }
                  fill="none"
                  stroke={active ? '#FCD34D' : '#A8987A'}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={
                    active
                      ? `M ${left + 10} ${top + CELL - 14} L ${cx} ${cy + 3} L ${left + CELL - 10} ${top + CELL - 14}`
                      : `M ${left + 10} ${top + CELL - 8} L ${cx} ${top + CELL - 17} L ${left + CELL - 10} ${top + CELL - 8}`
                  }
                  fill="none"
                  stroke={active ? '#FCD34D' : '#A8987A'}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={14}
                  fill={active ? 'rgba(252,211,77,0.16)' : 'rgba(168,152,122,0.08)'}
                  stroke={active ? '#FCD34D' : '#A8987A'}
                  strokeWidth={1.4}
                />
                <GlyphShape
                  glyph={plate.glyph}
                  cx={cx}
                  cy={cy}
                  size={6.5}
                  stroke={active ? '#FDE68A' : '#C5B89E'}
                  fill={active ? 'rgba(253,230,138,0.28)' : 'none'}
                />
              </g>
            );
          }

          if (plate.type === 'dry') {
            // Sun-chalice drought seal ("sceau de sécheresse", active when zone remainingDrops === 0)
            return (
              <g
                key={plate.id}
                opacity={blinking ? 0.35 : 1}
                style={{ transition: 'opacity 160ms ease' }}
              >
                <polygon
                  points={`${cx},${top + 6} ${left + CELL - 9},${top + 14} ${left + CELL - 9},${top + CELL - 14} ${cx},${top + CELL - 6} ${left + 9},${top + CELL - 14} ${left + 9},${top + 14}`}
                  fill={active ? 'rgba(252,211,77,0.2)' : 'rgba(255,255,255,0.03)'}
                  stroke={active ? '#FCD34D' : '#A8987A'}
                  strokeWidth={1.7}
                />
                {/* Crossed droplet bar / drought rays */}
                <line
                  x1={cx - 12}
                  y1={cy}
                  x2={cx - 16}
                  y2={cy}
                  stroke={active ? '#FDE68A' : '#8C7E6A'}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
                <line
                  x1={cx + 12}
                  y1={cy}
                  x2={cx + 16}
                  y2={cy}
                  stroke={active ? '#FDE68A' : '#8C7E6A'}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={10.5}
                  fill="none"
                  stroke={active ? '#FDE68A' : '#8C7E6A'}
                  strokeWidth={1.2}
                  strokeDasharray={active ? undefined : '2.5 2.5'}
                />
                <GlyphShape
                  glyph={plate.glyph}
                  cx={cx}
                  cy={cy}
                  size={6}
                  stroke={active ? '#FDE68A' : '#C5B89E'}
                  fill={active ? 'rgba(253,230,138,0.34)' : 'none'}
                />
              </g>
            );
          }

          // Held plate ("socle maintenu")
          return (
            <g
              key={plate.id}
              opacity={blinking ? 0.35 : 1}
              style={{ transition: 'opacity 160ms ease' }}
            >
              <rect
                x={left + 9}
                y={top + 9}
                width={CELL - 18}
                height={CELL - 18}
                rx={9}
                fill={active ? 'rgba(94,234,212,0.18)' : 'rgba(255,255,255,0.04)'}
                stroke={active ? '#5EEAD4' : '#A8987A'}
                strokeWidth={1.6}
                strokeDasharray={active ? undefined : '4 3'}
              />
              <GlyphShape
                glyph={plate.glyph}
                cx={cx}
                cy={cy}
                size={7}
                stroke={active ? '#99F6E4' : '#C5B89E'}
                fill={active ? 'rgba(94,234,212,0.32)' : 'none'}
              />
            </g>
          );
        })}

        {/* Doors (Portes) */}
        {level.doors.map((door) => {
          const { left, top, cx, cy } = toPx(door.pos.x, door.pos.y, level.height);
          const open = isDoorOpen(level, state, door.id);
          const isFinalExit = door.isExit !== false;
          const blinkingClose =
            showRetractPreview &&
            retractionPreview?.closingDoorIds.includes(door.id);

          return (
            <g key={door.id}>
              {open ? (
                <g opacity={blinkingClose ? 0.38 : 1}>
                  <rect
                    x={left + 4}
                    y={top + 4}
                    width={CELL - 8}
                    height={CELL - 8}
                    rx={8}
                    fill={isFinalExit ? 'url(#exitMist)' : 'rgba(237, 231, 220, 0.05)'}
                    stroke={
                      blinkingClose
                        ? '#F87171'
                        : isFinalExit
                        ? '#FDE68A'
                        : 'rgba(168, 152, 122, 0.45)'
                    }
                    strokeWidth={blinkingClose ? 2.2 : isFinalExit ? 1.6 : 1.2}
                    strokeDasharray={isFinalExit ? undefined : '4 3'}
                  />
                  <GlyphShape
                    glyph={door.glyph}
                    cx={cx}
                    cy={cy}
                    size={7}
                    stroke={isFinalExit ? '#FDE68A' : 'rgba(237, 231, 220, 0.45)'}
                    fill={isFinalExit ? 'rgba(253,230,138,0.22)' : 'none'}
                  />
                </g>
              ) : (
                <g>
                  <rect
                    x={left + 2}
                    y={top + 2}
                    width={CELL - 4}
                    height={CELL - 4}
                    rx={5}
                    fill="#342E28"
                    stroke="#8C7E6A"
                    strokeWidth={1.8}
                  />
                  <line
                    x1={left + 8}
                    y1={top + 8}
                    x2={left + CELL - 8}
                    y2={top + CELL - 8}
                    stroke="#5B5145"
                    strokeWidth={1.5}
                  />
                  <line
                    x1={left + CELL - 8}
                    y1={top + 8}
                    x2={left + 8}
                    y2={top + CELL - 8}
                    stroke="#5B5145"
                    strokeWidth={1.5}
                  />
                  <circle cx={cx} cy={cy} r={12} fill="#25201C" stroke="#8C7E6A" strokeWidth={1.2} />
                  <GlyphShape
                    glyph={door.glyph}
                    cx={cx}
                    cy={cy}
                    size={6.5}
                    stroke="#C5B89E"
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* Active Roots (drawn procedurally, colored per segment zone!) */}
        {level.roots.map((root) => {
          const len = state.rootLengths[root.id] ?? 0;
          const seedPx = toPx(root.seedPos.x, root.seedPos.y, level.height);
          const isTargetable = targetableIds.includes(root.id);
          const isSelected = selectedTargetId === root.id;
          const cmdPt = getRootCommandPoint(level, state, root.id);
          const cmdPx = toPx(cmdPt.x, cmdPt.y, level.height);
          const graftFed = isGraftFed(level, state, root);
          const seedZone = level.zones.find(
            (z) => z.id === getZoneAt(level, root.seedPos.x, root.seedPos.y)
          );
          const seedEmerald = seedZone?.palette !== 'amber';

          const isDryTip =
            dryPulse &&
            dryPulse.tipPos.x === cmdPt.x &&
            dryPulse.tipPos.y === cmdPt.y;

          return (
            <g key={`root-${root.id}`}>
              {/* Seed Bulb inside stone (or floating Graft Bud when root.isGraft) */}
              <g
                onClick={() => isTargetable && onSelectTarget(root.id)}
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
                          ? seedEmerald
                            ? 'rgba(45, 212, 191, 0.14)'
                            : 'rgba(245, 158, 11, 0.14)'
                          : 'rgba(17, 21, 24, 0.45)'
                      }
                      stroke={
                        isSelected && len === 0
                          ? '#FDE68A'
                          : graftFed
                          ? seedEmerald
                            ? '#5EEAD4'
                            : '#FCD34D'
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
                      stroke={graftFed ? (seedEmerald ? '#2DD4BF' : '#F59E0B') : '#5E6B66'}
                      strokeWidth={1.1}
                    />
                    <path
                      d={`M ${seedPx.cx} ${seedPx.cy - 5.5} C ${seedPx.cx + 4.5} ${seedPx.cy - 1}, ${seedPx.cx + 3.5} ${seedPx.cy + 4.5}, ${seedPx.cx} ${seedPx.cy + 5.5} C ${seedPx.cx - 3.5} ${seedPx.cy + 4.5}, ${seedPx.cx - 4.5} ${seedPx.cy - 1}, ${seedPx.cx} ${seedPx.cy - 5.5} Z`}
                      fill={
                        graftFed
                          ? seedEmerald
                            ? '#5EEAD4'
                            : '#FCD34D'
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

                const sapMain =
                  zone.palette === 'emerald' ? '#2DD4BF' : '#F59E0B';
                const sapCore =
                  zone.palette === 'emerald' ? '#CCFBF1' : '#FEF3C7';
                const barkEdge =
                  zone.palette === 'emerald' ? '#134E4A' : '#78350F';

                // Solid segment pad + organic connecting stem
                const midX = (prevPx.cx + segPx.cx) / 2;
                const midY = (prevPx.cy + segPx.cy) / 2;
                const perpX = prevPx.cy === segPx.cy ? 0 : 4;
                const perpY = prevPx.cx === segPx.cx ? 0 : 4;

                return (
                  <g
                    key={`seg-${root.id}-${idx}`}
                    opacity={isFadingForPreview ? 0.34 : 1}
                    style={{ transition: 'opacity 140ms ease' }}
                    className={isTip && isDryTip ? 'animate-tip-tremble' : undefined}
                    onClick={() => isTip && isTargetable && onSelectTarget(root.id)}
                  >
                    {/* Organic curved stem linking previous node to this segment */}
                    <path
                      d={`M ${prevPx.cx} ${prevPx.cy} Q ${midX + perpX} ${midY + perpY} ${segPx.cx} ${segPx.cy}`}
                      fill="none"
                      stroke={barkEdge}
                      strokeWidth={18}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${prevPx.cx} ${prevPx.cy} Q ${midX + perpX} ${midY + perpY} ${segPx.cx} ${segPx.cy}`}
                      fill="none"
                      stroke={sapMain}
                      strokeWidth={12}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${prevPx.cx} ${prevPx.cy} Q ${midX + perpX} ${midY + perpY} ${segPx.cx} ${segPx.cy}`}
                      fill="none"
                      stroke={sapCore}
                      strokeWidth={3}
                      strokeLinecap="round"
                      opacity={0.78}
                    />

                    {/* Solid walkable wooden/root crown in the cell */}
                    <rect
                      x={segPx.left + 4}
                      y={segPx.top + 6}
                      width={CELL - 8}
                      height={CELL - 12}
                      rx={10}
                      fill={sapMain}
                      fillOpacity={0.26}
                      stroke={isFadingForPreview ? '#F87171' : sapMain}
                      strokeWidth={isFadingForPreview ? 1.8 : 1.5}
                      strokeDasharray={isFadingForPreview ? '4 3' : undefined}
                    />
                    {/* Top tread line so player clearly reads it as solid floor */}
                    <line
                      x1={segPx.left + 9}
                      y1={segPx.top + 6.5}
                      x2={segPx.left + CELL - 9}
                      y2={segPx.top + 6.5}
                      stroke={sapCore}
                      strokeWidth={2}
                      strokeLinecap="round"
                      opacity={0.65}
                    />

                    {/* Living tip bud */}
                    {isTip && (
                      <circle
                        cx={segPx.cx}
                        cy={segPx.cy}
                        r={8}
                        fill={sapCore}
                        stroke={barkEdge}
                        strokeWidth={2}
                      />
                    )}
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
              {isTargetable && (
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

        {/* Creature (Ruin Sprite) */}
        <g
          style={{
            transform: `translate(${creaturePx.left}px, ${creaturePx.top}px)`,
            transition: 'transform 130ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          pointerEvents="none"
        >
          {/* Ground shadow */}
          <ellipse cx={CELL / 2} cy={CELL - 5} rx={12} ry={3.5} fill="rgba(0,0,0,0.45)" />
          {/* Cloak / Body */}
          <path
            d={`M ${CELL / 2 - 12} ${CELL - 7} Q ${CELL / 2 - 11} ${16} ${CELL / 2} ${13} Q ${CELL / 2 + 11} ${16} ${CELL / 2 + 12} ${CELL - 7} Q ${CELL / 2} ${CELL - 4} ${CELL / 2 - 12} ${CELL - 7} Z`}
            fill="#EDE7DC"
            stroke={
              showRetractPreview && retractionPreview?.affectedCreature
                ? '#F87171'
                : '#23282D'
            }
            strokeWidth={
              showRetractPreview && retractionPreview?.affectedCreature ? 2.4 : 1.8
            }
          />
          {/* Small botanical sprout antenna */}
          <path
            d={`M ${CELL / 2} ${13} Q ${CELL / 2 + state.facing * 4} ${7} ${CELL / 2 + state.facing * 7} ${8}`}
            fill="none"
            stroke="#5EEAD4"
            strokeWidth={2}
            strokeLinecap="round"
          />
          {/* Hood face recess & luminous eyes */}
          <ellipse
            cx={CELL / 2 + state.facing * 3}
            cy={25}
            rx={6.5}
            ry={4.8}
            fill="#1D2226"
          />
          <circle cx={CELL / 2 + state.facing * 1.5} cy={25} r={1.5} fill="#FCD34D" />
          <circle cx={CELL / 2 + state.facing * 5.2} cy={25} r={1.5} fill="#FCD34D" />

          {/* Retraction fall warning arrow under creature */}
          {showRetractPreview && retractionPreview?.affectedCreature && (
            <path
              d={`M ${CELL / 2} ${CELL - 2} L ${CELL / 2} ${CELL + 10} M ${CELL / 2 - 4} ${CELL + 6} L ${CELL / 2} ${CELL + 10} L ${CELL / 2 + 4} ${CELL + 6}`}
              stroke="#F87171"
              strokeWidth={2}
              strokeLinecap="round"
              fill="none"
            />
          )}
        </g>

        {/* Diegetic Water Droplets on Moss Fringes per Zone (no numeric counters!) */}
        {level.zones.map((z) => {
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
            />
          );
        })}
      </svg>
    </div>
  );
};
