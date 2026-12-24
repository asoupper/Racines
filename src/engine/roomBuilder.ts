import {
  BlockDef,
  CellKind,
  DoorDef,
  LevelDef,
  PlateDef,
  PlateType,
  Point,
  RootDef,
  ZoneDef,
} from './types';

/**
 * Écriture compacte des salles 35 et suivantes.
 *
 * Carte (de haut en bas) :
 *   # pierre   . vide   > sortie   @ départ   = dalle fendue
 *   A-H graine (dans la pierre, sauf greffe)   a-h bouche de conduit de la graine A-H
 *   m n p q socles   1-4 portes   k bloc de pierre   w pierre d'eau
 * Tracés : une lettre par segment, U D L R, à partir de la graine.
 * Eau : genre de découpe, repères, puis gouttes de chaque veine (voir `zoneOf`).
 */
export interface RoomSpec {
  map: string[];
  water: string;
  roots: Record<string, string | RootSpec>;
  plates?: Record<string, PlateType | [PlateType, number]>;
  /** Porte → socle ; un `>` final en fait la sortie */
  doors?: Record<string, string>;
}

interface RootSpec {
  path: string;
  twin?: string;
  start?: number;
  graft?: boolean;
}

const STEP: Record<string, Point> = {
  U: { x: 0, y: 1 },
  D: { x: 0, y: -1 },
  L: { x: -1, y: 0 },
  R: { x: 1, y: 0 },
};
const GLYPHS: PlateDef['glyph'][] = ['diamond', 'crescent', 'triangle', 'square'];
const VEINS: Pick<ZoneDef, 'id' | 'name' | 'palette'>[] = [
  { id: 'verte', name: 'veine verte', palette: 'emerald' },
  { id: 'ambre', name: 'veine ambrée', palette: 'amber' },
  { id: 'bleue', name: 'veine bleue', palette: 'azure' },
];

/**
 * tout        une seule veine
 * x a         gauche | droite à partir de la colonne a
 * y a         bas | haut à partir de la ligne a
 * coin a b    gauche de a ou sous b | le reste
 * xx a b      trois bandes verticales      yy a b   trois bandes horizontales
 * T a b       gauche de a | sous b | au-dessus
 */
function zoneOf(kind: string, a: number, b: number): (x: number, y: number) => number {
  switch (kind) {
    case 'x':
      return (x) => (x < a ? 0 : 1);
    case 'y':
      return (_x, y) => (y < a ? 0 : 1);
    case 'coin':
      return (x, y) => (x < a || y < b ? 0 : 1);
    case 'xx':
      return (x) => (x < a ? 0 : x < b ? 1 : 2);
    case 'yy':
      return (_x, y) => (y < a ? 0 : y < b ? 1 : 2);
    case 'T':
      return (x, y) => (x < a ? 0 : y < b ? 1 : 2);
    default:
      return () => 0;
  }
}

const MARKS: Record<string, number> = { tout: 0, x: 1, y: 1, coin: 2, xx: 2, yy: 2, T: 2 };

export function room(index: number, title: string, spec: RoomSpec): LevelDef {
  const height = spec.map.length;
  const width = spec.map[0].length;
  const findAll = (ch: string): Point[] => {
    const found: Point[] = [];
    spec.map.forEach((row, r) =>
      [...row].forEach((c, x) => {
        if (c === ch) found.push({ x, y: height - 1 - r });
      })
    );
    return found;
  };
  const find = (ch: string): Point => {
    const [p, ...others] = findAll(ch);
    if (!p || others.length > 0) throw new Error(`Salle ${index} : « ${ch} » doit figurer une fois`);
    return p;
  };

  const rootSpecs = Object.entries(spec.roots).map(
    ([id, r]) => [id, typeof r === 'string' ? { path: r } : r] as [string, RootSpec]
  );
  const stoneChars = new Set(['#']);
  for (const [id, r] of rootSpecs) {
    if (!r.graft) stoneChars.add(id);
    stoneChars.add(id.toLowerCase());
  }
  const cells: CellKind[][] = [...spec.map]
    .reverse()
    .map((row) => [...row].map((c) => (stoneChars.has(c) ? 'stone' : c === '>' ? 'exit' : 'empty')));

  const [kind, ...numbers] = spec.water.split(' ');
  const values = numbers.map(Number);
  const [a = 0, b = 0] = values.slice(0, MARKS[kind]);
  const zone = zoneOf(kind, a, b);
  const zones: ZoneDef[] = values.slice(MARKS[kind]).map((maxDrops, i) => ({
    ...VEINS[i],
    maxDrops,
    contains: (x, y) => zone(x, y) === i,
  }));

  const roots: RootDef[] = rootSpecs.map(([id, r]) => {
    const seedPos = find(id);
    let at = seedPos;
    return {
      id,
      label: id,
      seedPos,
      path: [...r.path].map((d) => (at = { x: at.x + STEP[d].x, y: at.y + STEP[d].y })),
      isGraft: r.graft,
      conduitPos: findAll(id.toLowerCase())[0],
      twinId: r.twin,
      startLength: r.start,
    };
  });

  const plates: PlateDef[] = Object.entries(spec.plates ?? {}).map(([ch, p], i) => {
    const [type, vein] = typeof p === 'string' ? [p, undefined] : p;
    return {
      id: ch,
      pos: find(ch),
      type,
      glyph: GLYPHS[i],
      zoneId: vein === undefined ? undefined : zones[vein].id,
    };
  });
  const doors: DoorDef[] = Object.entries(spec.doors ?? {}).map(([ch, target]) => {
    const plate = plates.find((p) => p.id === target[0])!;
    return {
      id: `porte-${ch}`,
      pos: find(ch),
      linkedPlateId: plate.id,
      glyph: plate.glyph,
      isExit: target.endsWith('>'),
    };
  });
  const blocks: BlockDef[] = [
    ...findAll('k').map((startPos, i) => ({ id: `k${i}`, startPos, kind: 'stone' as const })),
    ...findAll('w').map((startPos, i) => ({ id: `w${i}`, startPos, kind: 'water' as const })),
  ];

  return {
    id: `salle-${index}`,
    index,
    title,
    width,
    height,
    cells,
    zones,
    roots,
    plates,
    doors,
    blocks,
    startPos: find('@'),
    slabs: findAll('='),
  };
}
