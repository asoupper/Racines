export interface Point {
  x: number;
  y: number;
}

export type CellKind = 'stone' | 'empty' | 'void' | 'exit';

export type ZonePalette = 'emerald' | 'amber' | 'azure';

export interface ZoneDef {
  id: string;
  name: string;
  maxDrops: number;
  palette: ZonePalette;
  /** Returns true if cell (x, y) belongs to this zone */
  contains: (x: number, y: number) => boolean;
}

export interface RootDef {
  id: string;
  label: string;
  seedPos: Point;
  /** Ordered path of cells from index 0 (closest to seed) to tip */
  path: Point[];
  /** Dormant graft bulb sitting in empty space, awakened when another root covers seedPos */
  isGraft?: boolean;
  /** Conduit : case d'où la graine se commande, à la place de la sienne */
  conduitPos?: Point;
  /** Plante jumelle : toute pousse ou tout repli de l'une vaut pour l'autre, ou n'a pas lieu */
  twinId?: string;
  /** Segments déjà debout à l'entrée dans la salle */
  startLength?: number;
}

export type PlateType = 'held' | 'latch' | 'dry' | 'full' | 'weight';

export interface PlateDef {
  id: string;
  pos: Point;
  type: PlateType;
  glyph: 'diamond' | 'crescent' | 'triangle' | 'square';
  zoneId?: string;
}

export interface DoorDef {
  id: string;
  pos: Point;
  linkedPlateId: string;
  glyph: 'diamond' | 'crescent' | 'triangle' | 'square';
  isExit?: boolean;
}

export type BlockKind = 'stone' | 'water';

export interface BlockDef {
  id: string;
  startPos: Point;
  kind?: BlockKind;
}

export interface ChapterDef {
  id: string;
  index: number;
  roman: string;
  title: string;
  newElement: string;
  description: string;
  levelIds: string[];
}

export interface LevelDef {
  id: string;
  index: number;
  title: string;
  width: number;
  height: number;
  /** Row-major [y][x], where y=0 is bottom and y=height-1 is top */
  cells: CellKind[][];
  zones: ZoneDef[];
  roots: RootDef[];
  plates: PlateDef[];
  doors: DoorDef[];
  blocks: BlockDef[];
  startPos: Point;
  /** Dalles fendues : pleines jusqu'à ce que la créature qui s'y tenait les quitte */
  slabs?: Point[];
}

export interface GameState {
  creaturePos: Point;
  lastSafePos: Point;
  facing: -1 | 1;
  rootLengths: Record<string, number>;
  blocks: Record<string, Point>;
  latchedPlates: Record<string, boolean>;
  /** Dalles fendues déjà tombées, par clé "x,y" */
  brokenSlabs: Record<string, boolean>;
}

export type ControlMode = 'halo' | 'global';

export interface WaterStatus {
  maxDrops: number;
  usedDrops: number;
  remainingDrops: number;
}

export interface RetractionPreview {
  rootId: string;
  segmentPos: Point;
  zoneId: string;
  cascadingSegments?: Point[];
  affectedCreature: boolean;
  affectedBlockIds: string[];
  deactivatingPlateIds: string[];
  closingDoorIds: string[];
}

export type GrowOutcome =
  | { status: 'ok'; pushedBlock: boolean; latchedPlate: boolean; carriedCreature: boolean }
  | { status: 'dry'; zoneId: string; tipPos: Point }
  | { status: 'blocked'; tipPos: Point }
  | { status: 'max' }
  | { status: 'out_of_range' };

export type RetractOutcome =
  | { status: 'ok'; freedZoneId: string }
  | { status: 'min' }
  | { status: 'out_of_range' };

export interface ActionLogEntry {
  timestamp: number;
  levelId: string;
  mode: ControlMode;
  action: 'move_left' | 'move_right' | 'grow' | 'retract' | 'undo' | 'reset' | 'switch_target' | 'win';
  detail?: string;
}
