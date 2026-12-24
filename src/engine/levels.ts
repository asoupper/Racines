import { LATE_ROOMS } from './lateRooms';
import {
  BlockDef,
  BlockKind,
  CellKind,
  ChapterDef,
  DoorDef,
  LevelDef,
  PlateDef,
  Point,
  RootDef,
  ZoneDef,
} from './types';

function parseCells(rowsTopToBottom: string[], seedChars: Set<string>): CellKind[][] {
  const height = rowsTopToBottom.length;
  const cells: CellKind[][] = [];
  for (let y = 0; y < height; y++) {
    const rowStr = rowsTopToBottom[height - 1 - y];
    const row: CellKind[] = [];
    for (let x = 0; x < rowStr.length; x++) {
      const ch = rowStr[x];
      if (ch === '#' || seedChars.has(ch)) {
        // Seeds sit inside stone blocks
        row.push('stone');
      } else if (ch === '~') {
        row.push('void');
      } else if (ch === '>') {
        row.push('exit');
      } else {
        row.push('empty');
      }
    }
    cells.push(row);
  }
  return cells;
}

function findChar(rowsTopToBottom: string[], target: string): Point {
  const height = rowsTopToBottom.length;
  for (let r = 0; r < height; r++) {
    const x = rowsTopToBottom[r].indexOf(target);
    if (x !== -1) {
      return { x, y: height - 1 - r };
    }
  }
  throw new Error(`Character '${target}' not found in level map`);
}

interface BuildConfig {
  id: string;
  index: number;
  title: string;
  map: string[];
  zones: ZoneDef[];
  roots: Array<{ id: string; label: string; seedChar: string; path: Point[]; isGraft?: boolean }>;
  plates?: Array<{
    id: string;
    char: string;
    type: PlateDef['type'];
    glyph: PlateDef['glyph'];
    zoneId?: string;
  }>;
  doors?: Array<{ id: string; char: string; linkedPlateId: string; glyph: DoorDef['glyph']; isExit?: boolean }>;
  blocks?: Array<{ id: string; char: string; kind?: BlockKind }>;
}

function buildLevel(cfg: BuildConfig): LevelDef {
  const height = cfg.map.length;
  const width = cfg.map[0].length;
  const seedChars = new Set(
    cfg.roots.filter((r) => !r.isGraft).map((r) => r.seedChar)
  );
  const cells = parseCells(cfg.map, seedChars);
  const startPos = findChar(cfg.map, '@');

  const roots: RootDef[] = cfg.roots.map((r) => ({
    id: r.id,
    label: r.label,
    seedPos: findChar(cfg.map, r.seedChar),
    path: r.path,
    isGraft: r.isGraft,
  }));

  const plates: PlateDef[] = (cfg.plates ?? []).map((p) => ({
    id: p.id,
    pos: findChar(cfg.map, p.char),
    type: p.type,
    glyph: p.glyph,
    zoneId: p.zoneId,
  }));

  const doors: DoorDef[] = (cfg.doors ?? []).map((d) => ({
    id: d.id,
    pos: findChar(cfg.map, d.char),
    linkedPlateId: d.linkedPlateId,
    glyph: d.glyph,
    isExit: d.isExit,
  }));

  const blocks: BlockDef[] = (cfg.blocks ?? []).map((b) => ({
    id: b.id,
    startPos: findChar(cfg.map, b.char),
    kind: b.kind,
  }));

  return {
    id: cfg.id,
    index: cfg.index,
    title: cfg.title,
    width,
    height,
    cells,
    zones: cfg.zones,
    roots,
    plates,
    doors,
    blocks,
    startPos,
  };
}

export const LEVELS: LevelDef[] = [
  // ===========================================================================
  // CHAPITRE I · LES RACINES (Racines porteuses & socles maintenus)
  // ===========================================================================

  // Salle 1 : L'Éveil (Pousser et être porté)
  buildLevel({
    id: 'salle-1',
    index: 1,
    title: "L'Éveil",
    map: [
      '#########',
      '#.......#',
      '#.......>',
      '#...#####',
      '#@......#',
      '###A#####',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 3,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 3, y: 1 },
          { x: 3, y: 2 },
        ],
      },
    ],
  }),

  // Salle 2 : La Corniche (Rendre l'eau empruntée pour maintenir le socle)
  buildLevel({
    id: 'salle-2',
    index: 2,
    title: 'La Corniche',
    map: [
      '###########',
      '#.........D',
      '#....###B##',
      '#.........#',
      '#.......P.#',
      '#@........#',
      '####A######',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 4,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 4, y: 1 },
          { x: 4, y: 2 },
          { x: 4, y: 3 },
          { x: 4, y: 4 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 8, y: 3 },
          { x: 8, y: 2 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'P', type: 'held', glyph: 'diamond' }],
    doors: [{ id: 'd1', char: 'D', linkedPlateId: 'p1', glyph: 'diamond' }],
  }),

  // Salle 3 : La Trappe (Rétracter sous ses pieds & socle maintenu)
  buildLevel({
    id: 'salle-3',
    index: 3,
    title: 'La Trappe',
    map: [
      '###########',
      '#.......C.#',
      '#@......P.#',
      '##H...#####',
      '#####.#####',
      '#####.....D',
      '#####B...##',
      '######~~~##',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 4,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [
          { x: 3, y: 4 },
          { x: 4, y: 4 },
          { x: 5, y: 4 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [{ x: 8, y: 5 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 6, y: 1 },
          { x: 7, y: 1 },
          { x: 8, y: 1 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'P', type: 'held', glyph: 'diamond' }],
    doors: [{ id: 'd1', char: 'D', linkedPlateId: 'p1', glyph: 'diamond', isExit: true }],
  }),

  // Salle 4 : La Relève (Finale Chapitre I : rétraction en galerie + maintien de sortie)
  buildLevel({
    id: 'salle-4',
    index: 4,
    title: 'La Relève',
    map: [
      '##############',
      '#............D',
      '#........PC.##',
      '#@..........##',
      '##H..........#',
      '###~~~~~#....#',
      '###..........#',
      '###########A##',
      '##############',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 6,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [
          { x: 3, y: 4 },
          { x: 4, y: 4 },
          { x: 5, y: 4 },
          { x: 6, y: 4 },
          { x: 7, y: 4 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [{ x: 9, y: 6 }],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 11, y: 2 },
          { x: 11, y: 3 },
          { x: 11, y: 4 },
          { x: 11, y: 5 },
          { x: 11, y: 6 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'P', type: 'held', glyph: 'diamond' }],
    doors: [{ id: 'd1', char: 'D', linkedPlateId: 'p1', glyph: 'diamond', isExit: true }],
  }),

  // ===========================================================================
  // CHAPITRE II · LES VERROUS (Socles verrouillés, portes intérieures & cases disputées)
  // ===========================================================================

  // Salle 5 : Le Déclic (Intro pure au verrou)
  buildLevel({
    id: 'salle-5',
    index: 5,
    title: 'Le Déclic',
    map: [
      '###########',
      '#.....E...>',
      '#.....#####',
      '#@..M.....#',
      '###C#A#####',
      '###########',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 2,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [
          { x: 3, y: 2 },
          { x: 4, y: 2 },
        ],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 5, y: 2 },
          { x: 5, y: 3 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'M', type: 'latch', glyph: 'crescent' }],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'crescent',
        isExit: false,
      },
    ],
  }),

  // Salle 6 : Le Seuil (Rendre avant de descendre)
  buildLevel({
    id: 'salle-6',
    index: 6,
    title: 'Le Seuil',
    map: [
      '###########',
      '#...C.M...#',
      '#@....E..##',
      '##H..##...>',
      '###~~##...#',
      '###~~##...#',
      '#.........#',
      '#########A#',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 3,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [
          { x: 3, y: 4 },
          { x: 4, y: 4 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [
          { x: 5, y: 6 },
          { x: 6, y: 6 },
        ],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 9, y: 1 },
          { x: 9, y: 2 },
          { x: 9, y: 3 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'M', type: 'latch', glyph: 'crescent' }],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'crescent',
        isExit: false,
      },
    ],
  }),

  // Salle 7 : La Cuve (Verrou et case disputée)
  buildLevel({
    id: 'salle-7',
    index: 7,
    title: 'La Cuve',
    map: [
      '###########',
      '#.........#',
      '#@........D',
      '###B...####',
      '####.P.####',
      '####A..####',
      '#####C#####',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 3,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 4, y: 2 },
          { x: 4, y: 3 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 4, y: 3 },
          { x: 5, y: 3 },
          { x: 6, y: 3 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [
          { x: 5, y: 1 },
          { x: 5, y: 2 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'P', type: 'latch', glyph: 'triangle' }],
    doors: [{ id: 'd1', char: 'D', linkedPlateId: 'p1', glyph: 'triangle' }],
  }),

  // Salle 8 : Le Carrefour scellé (Finale Chapitre II : case disputée, verrou, retrait et maintien)
  buildLevel({
    id: 'salle-8',
    index: 8,
    title: 'Le Carrefour scellé',
    map: [
      '############',
      '#...MC.#...#',
      '#......#...#',
      '#@.....#...#',
      '###....#...#',
      '##H.....E.D#',
      '###V..###PR#',
      '####~~######',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 3,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'V',
        label: 'V',
        seedChar: 'V',
        path: [
          { x: 3, y: 2 },
          { x: 3, y: 3 },
        ],
      },
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [
          { x: 3, y: 2 },
          { x: 4, y: 2 },
          { x: 5, y: 2 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [{ x: 4, y: 6 }],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [{ x: 9, y: 1 }],
      },
    ],
    plates: [
      { id: 'p1', char: 'M', type: 'latch', glyph: 'crescent' },
      { id: 'p2', char: 'P', type: 'held', glyph: 'diamond' },
    ],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'crescent',
        isExit: false,
      },
      {
        id: 'd2',
        char: 'D',
        linkedPlateId: 'p2',
        glyph: 'diamond',
        isExit: true,
      },
    ],
  }),

  // ===========================================================================
  // CHAPITRE III · LES BASSINS (Doubles veines d'eau indépendantes)
  // ===========================================================================

  // Salle 9 : Les Deux Veines (Intro aux 2 zones)
  buildLevel({
    id: 'salle-9',
    index: 9,
    title: 'Les Deux Veines',
    map: [
      '###########',
      '###.......D',
      '###.#######',
      '###.......#',
      '###.#B....#',
      '###....P..#',
      '#@........#',
      '###A#######',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 3,
        palette: 'emerald',
        contains: (_x, y) => y >= 3,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 2,
        palette: 'amber',
        contains: (_x, y) => y <= 2,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 3, y: 1 },
          { x: 3, y: 2 },
          { x: 3, y: 3 },
          { x: 3, y: 4 },
          { x: 3, y: 5 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 6, y: 3 },
          { x: 6, y: 2 },
          { x: 7, y: 2 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'P', type: 'latch', glyph: 'diamond' }],
    doors: [{ id: 'd1', char: 'D', linkedPlateId: 'p1', glyph: 'diamond' }],
  }),

  // Salle 10 : L'Écluse (Amorcer avant de monter)
  buildLevel({
    id: 'salle-10',
    index: 10,
    title: "L'Écluse",
    map: [
      '############',
      '#..C.M.....#',
      '#@...E...D##',
      '######.#####',
      '#........P.R',
      '######B#####',
      '############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 2,
        palette: 'emerald',
        contains: (_x, y) => y >= 3,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 2,
        palette: 'amber',
        contains: (_x, y) => y <= 2,
      },
    ],
    roots: [
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [
          { x: 4, y: 5 },
          { x: 5, y: 5 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 6, y: 2 },
          { x: 6, y: 3 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [
          { x: 10, y: 2 },
          { x: 9, y: 2 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'M', type: 'latch', glyph: 'triangle' },
      { id: 'p2', char: 'P', type: 'held', glyph: 'diamond' },
    ],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'triangle',
        isExit: false,
      },
      {
        id: 'd2',
        char: 'D',
        linkedPlateId: 'p2',
        glyph: 'diamond',
        isExit: true,
      },
    ],
  }),

  // Salle 11 : Les Vases communicants (Double veine serrée et amorce en halo)
  buildLevel({
    id: 'salle-11',
    index: 11,
    title: 'Les Vases communicants',
    map: [
      '##############',
      '#..CM........#',
      '#@....E...####',
      '###A.#..#.D..#',
      '######..######',
      '######...P..R#',
      '#######B######',
      '##############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 2,
        palette: 'emerald',
        contains: (_x, y) => y >= 4,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 3,
        palette: 'amber',
        contains: (_x, y) => y <= 3,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [{ x: 4, y: 4 }],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [{ x: 4, y: 6 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 7, y: 2 },
          { x: 7, y: 3 },
          { x: 7, y: 4 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [
          { x: 11, y: 2 },
          { x: 10, y: 2 },
          { x: 9, y: 2 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'M', type: 'latch', glyph: 'triangle' },
      { id: 'p2', char: 'P', type: 'held', glyph: 'diamond' },
    ],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'triangle',
        isExit: false,
      },
      {
        id: 'd2',
        char: 'D',
        linkedPlateId: 'p2',
        glyph: 'diamond',
        isExit: true,
      },
    ],
  }),

  // Salle 12 : La Double Écluse (Finale Chapitre III : doubles veines, deux verrous, maintien)
  buildLevel({
    id: 'salle-12',
    index: 12,
    title: 'La Double Écluse',
    map: [
      '###############',
      '#....MC#......#',
      '#@.....#...####',
      '##H.##.#.#.D..#',
      '###.####.######',
      '###.E.NF..P..R#',
      '######G#B######',
      '###############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 2,
        palette: 'emerald',
        contains: (_x, y) => y >= 4,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 3,
        palette: 'amber',
        contains: (_x, y) => y <= 3,
      },
    ],
    roots: [
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [{ x: 3, y: 4 }],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [{ x: 5, y: 6 }],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        path: [{ x: 6, y: 2 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 8, y: 2 },
          { x: 8, y: 3 },
          { x: 8, y: 4 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [
          { x: 12, y: 2 },
          { x: 11, y: 2 },
          { x: 10, y: 2 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'M', type: 'latch', glyph: 'triangle' },
      { id: 'p2', char: 'N', type: 'latch', glyph: 'crescent' },
      { id: 'p3', char: 'P', type: 'held', glyph: 'diamond' },
    ],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'triangle',
        isExit: false,
      },
      {
        id: 'd2',
        char: 'F',
        linkedPlateId: 'p2',
        glyph: 'crescent',
        isExit: false,
      },
      {
        id: 'd3',
        char: 'D',
        linkedPlateId: 'p3',
        glyph: 'diamond',
        isExit: true,
      },
    ],
  }),

  // ===========================================================================
  // CHAPITRE IV · LES MONOLITHES (Blocs de pierre poussables & gravité)
  // ===========================================================================

  // Salle 13 : Le Contrepoids (Blocs et gravité)
  buildLevel({
    id: 'salle-13',
    index: 13,
    title: 'Le Contrepoids',
    map: [
      '###########',
      '#.........>',
      '#.Q.K.....#',
      '#..##.....#',
      '#.........#',
      '#@....###A#',
      '####U######',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 3,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'U',
        label: 'U',
        seedChar: 'U',
        path: [{ x: 4, y: 1 }],
      },
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 3, y: 4 },
          { x: 4, y: 4 },
        ],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 9, y: 2 },
          { x: 9, y: 3 },
          { x: 9, y: 4 },
        ],
      },
    ],
    blocks: [{ id: 'k1', char: 'K' }],
  }),

  // Salle 14 : L'Élévateur de pierre (Hisser puis pousser par-dessus le mur)
  buildLevel({
    id: 'salle-14',
    index: 14,
    title: "L'Élévateur de pierre",
    map: [
      '#############',
      '#...........>',
      '#.........###',
      '#.Q.........#',
      '#...#.......#',
      '#@.K........#',
      '###U#.###A###',
      '#####~#######',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 4,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'U',
        label: 'U',
        seedChar: 'U',
        path: [
          { x: 3, y: 2 },
          { x: 3, y: 3 },
        ],
      },
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 3, y: 4 },
          { x: 4, y: 4 },
        ],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 9, y: 2 },
          { x: 9, y: 3 },
          { x: 9, y: 4 },
          { x: 9, y: 5 },
        ],
      },
    ],
    blocks: [{ id: 'k1', char: 'K' }],
  }),

  // Salle 15 : La Bascule (Retirer le pont sous le bloc pour le faire chuter)
  buildLevel({
    id: 'salle-15',
    index: 15,
    title: 'La Bascule',
    map: [
      '############',
      '#..........#',
      '#@....MC...#',
      '#Q.K.#######',
      '####.H######',
      '#....E....D#',
      '####.###PR##',
      '####~#######',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 3,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 2, y: 4 },
          { x: 3, y: 4 },
        ],
      },
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [{ x: 4, y: 3 }],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [{ x: 6, y: 5 }],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [{ x: 8, y: 1 }],
      },
    ],
    plates: [
      { id: 'p1', char: 'M', type: 'latch', glyph: 'crescent' },
      { id: 'p2', char: 'P', type: 'held', glyph: 'diamond' },
    ],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'crescent',
        isExit: false,
      },
      {
        id: 'd2',
        char: 'D',
        linkedPlateId: 'p2',
        glyph: 'diamond',
        isExit: true,
      },
    ],
    blocks: [{ id: 'k1', char: 'K' }],
  }),

  // Salle 16 : Les Deux Monolithes (Empiler deux blocs dans un puits profond)
  buildLevel({
    id: 'salle-16',
    index: 16,
    title: 'Les Deux Monolithes',
    map: [
      '##############',
      '#............>',
      '#.........####',
      '#.Q.K........#',
      '#..##........#',
      '#.U.L........#',
      '#@###.###A####',
      '#B###.########',
      '#####~########',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 5,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 1, y: 2 },
          { x: 1, y: 3 },
          { x: 1, y: 4 },
          { x: 1, y: 5 },
        ],
      },
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 3, y: 5 },
          { x: 4, y: 5 },
          { x: 5, y: 5 },
        ],
      },
      {
        id: 'U',
        label: 'U',
        seedChar: 'U',
        path: [
          { x: 3, y: 3 },
          { x: 4, y: 3 },
        ],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 9, y: 3 },
          { x: 9, y: 4 },
          { x: 9, y: 5 },
          { x: 9, y: 6 },
        ],
      },
    ],
    blocks: [
      { id: 'k1', char: 'K' },
      { id: 'l1', char: 'L' },
    ],
  }),

  // Salle 17 : L'Archipel des Racines (Finale Chapitre IV : pierres empilées, 2 veines, latch, held)
  buildLevel({
    id: 'salle-17',
    index: 17,
    title: "L'Archipel des Racines",
    map: [
      '###############',
      '#....MC.......#',
      '#.Q.K.#....####',
      '#@.##.#..#.D..#',
      '#VU.L.E..######',
      '#####.##...P.R#',
      '#####.##B######',
      '#####~#########',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 3,
        palette: 'emerald',
        contains: (_x, y) => y >= 3,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 2,
        palette: 'amber',
        contains: (_x, y) => y <= 2,
      },
    ],
    roots: [
      {
        id: 'V',
        label: 'V',
        seedChar: 'V',
        path: [
          { x: 1, y: 4 },
          { x: 1, y: 5 },
        ],
      },
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 3, y: 5 },
          { x: 4, y: 5 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [{ x: 5, y: 6 }],
      },
      {
        id: 'U',
        label: 'U',
        seedChar: 'U',
        path: [
          { x: 3, y: 3 },
          { x: 4, y: 3 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 8, y: 2 },
          { x: 8, y: 3 },
          { x: 8, y: 4 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [
          { x: 12, y: 2 },
          { x: 11, y: 2 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'M', type: 'latch', glyph: 'triangle' },
      { id: 'p2', char: 'P', type: 'held', glyph: 'diamond' },
    ],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'triangle',
        isExit: false,
      },
      {
        id: 'd2',
        char: 'D',
        linkedPlateId: 'p2',
        glyph: 'diamond',
        isExit: true,
      },
    ],
    blocks: [
      { id: 'k1', char: 'K' },
      { id: 'l1', char: 'L' },
    ],
  }),

  // ===========================================================================
  // CHAPITRE V · LES PIERRES D'EAU (Pierres d'eau mobiles (+1 goutte par zone))
  // ===========================================================================

  // Salle 18 : La Pierre d'eau (Pousser une pierre d'eau d'une veine à l'autre)
  buildLevel({
    id: 'salle-18',
    index: 18,
    title: "La Pierre d'eau",
    map: [
      '############',
      '#..........#',
      '#.........>#',
      '#.........##',
      '#@..HK.....#',
      '###V#####A##',
      '############',
    ],
    zones: [
      {
        id: 'ouest',
        name: 'Veine ouest',
        maxDrops: 1,
        palette: 'emerald',
        contains: (x) => x <= 5,
      },
      {
        id: 'est',
        name: 'Veine est',
        maxDrops: 1,
        palette: 'amber',
        contains: (x) => x >= 6,
      },
    ],
    roots: [
      {
        id: 'V',
        label: 'V',
        seedChar: 'V',
        path: [{ x: 3, y: 2 }],
      },
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [{ x: 5, y: 2 }],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 9, y: 2 },
          { x: 9, y: 3 },
        ],
      },
    ],
    blocks: [{ id: 'k1', char: 'K', kind: 'water' }],
  }),

  // Salle 19 : Le Double Réservoir (Hisser, libérer le halo et transférer la pierre d'eau)
  buildLevel({
    id: 'salle-19',
    index: 19,
    title: 'Le Double Réservoir',
    map: [
      '##############',
      '#............#',
      '#....HK......>',
      '##.####.##.###',
      '#........#..##',
      '#@...........#',
      '##V####.##A###',
      '##############',
    ],
    zones: [
      {
        id: 'ouest',
        name: 'Veine ouest',
        maxDrops: 2,
        palette: 'emerald',
        contains: (x) => x <= 6,
      },
      {
        id: 'est',
        name: 'Veine est',
        maxDrops: 2,
        palette: 'amber',
        contains: (x) => x >= 7,
      },
    ],
    roots: [
      {
        id: 'V',
        label: 'V',
        seedChar: 'V',
        path: [
          { x: 2, y: 2 },
          { x: 2, y: 3 },
          { x: 2, y: 4 },
        ],
      },
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [{ x: 6, y: 5 }],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 10, y: 2 },
          { x: 10, y: 3 },
          { x: 10, y: 4 },
        ],
      },
    ],
    blocks: [{ id: 'k1', char: 'K', kind: 'water' }],
  }),

  // Salle 20 : L'Écluse hydratée (Hisser la pierre d'eau pour prêter sa goutte à la veine haute)
  buildLevel({
    id: 'salle-20',
    index: 20,
    title: "L'Écluse hydratée",
    map: [
      '############',
      '####.......>',
      '####.....###',
      '####.....###',
      '####..##B###',
      '#@...K######',
      '####AV######',
      '############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 1,
        palette: 'emerald',
        contains: (_x, y) => y >= 4,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 2,
        palette: 'amber',
        contains: (_x, y) => y <= 3,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 4, y: 2 },
          { x: 4, y: 3 },
        ],
      },
      {
        id: 'V',
        label: 'V',
        seedChar: 'V',
        path: [
          { x: 5, y: 2 },
          { x: 5, y: 3 },
          { x: 5, y: 4 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 8, y: 4 },
          { x: 8, y: 5 },
        ],
      },
    ],
    blocks: [
      { id: 'k1', char: 'K', kind: 'water' },
    ],
  }),

  // Salle 21 : La Cascade de pierre (Finale Chapitre V : l'ordre de chute décide de la veine servie)
  buildLevel({
    id: 'salle-21',
    index: 21,
    title: 'La Cascade de pierre',
    map: [
      '#############',
      '#...........#',
      '#......KQ...>',
      '#......##.###',
      '#...HW....###',
      '#...##....###',
      '#.........###',
      '#..##G.##B###',
      '#@.###.######',
      '##U##########',
    ],
    zones: [
      {
        id: 'est',
        name: 'Veine est',
        maxDrops: 3,
        palette: 'emerald',
        contains: (x, y) => x >= 6 && y >= 2,
      },
      {
        id: 'ouest',
        name: 'Veine ouest',
        maxDrops: 2,
        palette: 'amber',
        contains: (x, y) => x <= 5 || y <= 1,
      },
    ],
    roots: [
      {
        id: 'U',
        label: 'U',
        seedChar: 'U',
        path: [
          { x: 2, y: 1 },
          { x: 2, y: 2 },
        ],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        path: [
          { x: 6, y: 2 },
        ],
      },
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [
          { x: 5, y: 5 },
        ],
      },
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 7, y: 7 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 9, y: 3 },
          { x: 9, y: 4 },
          { x: 9, y: 5 },
          { x: 9, y: 6 },
        ],
      },
    ],
    blocks: [
      { id: 'k1', char: 'K' },
      { id: 'w1', char: 'W', kind: 'water' },
    ],
  }),

  // ===========================================================================
  // CHAPITRE VI · CONTRAINTE EXACTE (Sceaux de sécheresse à 0 goutte)
  // ===========================================================================

  // Salle 22 : Le Sceau de sécheresse (Boire la dernière goutte derrière soi)
  buildLevel({
    id: 'salle-22',
    index: 22,
    title: 'Le Flotteur',
    map: [
      '######R####',
      '#.........#',
      '#.......SD#',
      '##.########',
      '#....@.####',
      '##B########',
      '###########',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 4,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 2, y: 2 },
          { x: 2, y: 3 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [
          { x: 6, y: 5 },
          { x: 6, y: 4 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'S', type: 'dry', glyph: 'diamond', zoneId: 'z1' },
    ],
    doors: [
      { id: 'd1', char: 'D', linkedPlateId: 'p1', glyph: 'diamond', isExit: true },
    ],
  }),

  // Salle 23 : Le Compte juste (Double sceau de sécheresse Nord et Sud)
  buildLevel({
    id: 'salle-23',
    index: 23,
    title: 'Le Compte juste',
    map: [
      '##################',
      '#...C............#',
      '#@.S........E....#',
      '#############.####',
      '#................D',
      '#.........T..##.##',
      '#..........R....##',
      '###############B##',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 2,
        palette: 'emerald',
        contains: (_x, y) => y >= 5,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 3,
        palette: 'amber',
        contains: (_x, y) => y <= 4,
      },
    ],
    roots: [
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [
          { x: 5, y: 6 },
          { x: 6, y: 6 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [{ x: 10, y: 1 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 15, y: 1 },
          { x: 15, y: 2 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'S', type: 'dry', glyph: 'crescent', zoneId: 'nord' },
      { id: 'p2', char: 'T', type: 'dry', glyph: 'diamond', zoneId: 'sud' },
    ],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'crescent',
        isExit: false,
      },
      {
        id: 'd2',
        char: 'D',
        linkedPlateId: 'p2',
        glyph: 'diamond',
        isExit: true,
      },
    ],
  }),

  // Salle 24 : Vases et Sécheresse (La porte à assécher est le sol)
  buildLevel({
    id: 'salle-24',
    index: 24,
    title: 'Vases et Sécheresse',
    map: [
      '############C#',
      '#####..S.....#',
      '#@..W........#',
      '###H#.###D####',
      '#######......>',
      '#######.....##',
      '#######.....##',
      '###########B##',
      '##############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 3,
        palette: 'emerald',
        contains: (_x, y) => y >= 6,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 1,
        palette: 'amber',
        contains: (_x, y) => y <= 5,
      },
    ],
    roots: [
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [
          { x: 3, y: 6 },
          { x: 4, y: 6 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [
          { x: 12, y: 7 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 11, y: 2 },
          { x: 11, y: 3 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'S', type: 'dry', glyph: 'diamond', zoneId: 'nord' },
    ],
    doors: [
      { id: 'd1', char: 'D', linkedPlateId: 'p1', glyph: 'diamond', isExit: false },
    ],
    blocks: [
      { id: 'k1', char: 'W', kind: 'water' },
    ],
  }),

  // Salle 25 : Le Sanctuaire des Sources (Finale Chapitre VI : assécher les deux veines au même instant)
  buildLevel({
    id: 'salle-25',
    index: 25,
    title: 'Les Deux Vannes',
    map: [
      '##############',
      '#.........S.T#',
      '#..........E.D',
      '#.QW....######',
      '#.##........##',
      '#@..........##',
      '####.##Z##X###',
      '####~#########',
      '##############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 2,
        palette: 'emerald',
        contains: (_x, y) => y >= 4,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 1,
        palette: 'amber',
        contains: (_x, y) => y <= 3,
      },
    ],
    roots: [
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 3, y: 5 },
        ],
      },
      {
        id: 'Z',
        label: 'Z',
        seedChar: 'Z',
        path: [
          { x: 7, y: 3 },
          { x: 7, y: 4 },
          { x: 7, y: 5 },
        ],
      },
      {
        id: 'X',
        label: 'X',
        seedChar: 'X',
        path: [
          { x: 10, y: 3 },
          { x: 10, y: 4 },
          { x: 9, y: 4 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'S', type: 'dry', glyph: 'crescent', zoneId: 'nord' },
      { id: 'p2', char: 'T', type: 'dry', glyph: 'diamond', zoneId: 'sud' },
    ],
    doors: [
      { id: 'd1', char: 'E', linkedPlateId: 'p1', glyph: 'crescent', isExit: false },
      { id: 'd2', char: 'D', linkedPlateId: 'p2', glyph: 'diamond', isExit: true },
    ],
    blocks: [
      { id: 'k1', char: 'W', kind: 'water' },
    ],
  }),

  // ===========================================================================
  // CHAPITRE VII · LES GREFFES (Bourgeons greffés & flétrissement en cascade)
  // ===========================================================================

  // Salle 26 : Le Bourgeon dormant (Éveiller une greffe par une racine active)
  buildLevel({
    id: 'salle-26',
    index: 26,
    title: 'Le Bourgeon dormant',
    map: [
      '###########',
      '#........>#',
      '#......####',
      '#@..G.....#',
      '###A#######',
      '###########',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 5,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 3, y: 2 },
          { x: 4, y: 2 },
        ],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        isGraft: true,
        path: [
          { x: 4, y: 3 },
          { x: 5, y: 3 },
          { x: 6, y: 3 },
        ],
      },
    ],
  }),

  // Salle 27 : La Sève partagée (Sevrage en cascade : rétracter la mère flétrit la greffe)
  buildLevel({
    id: 'salle-27',
    index: 27,
    title: 'La Sève partagée',
    map: [
      '#############',
      '#.........E.>',
      '#.......#.###',
      '#...M...#.###',
      '#....#..#.###',
      '#@..G.......#',
      '###A#####B###',
      '#############',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 4,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 3, y: 2 },
          { x: 4, y: 2 },
        ],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        isGraft: true,
        path: [
          { x: 4, y: 3 },
          { x: 4, y: 4 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 9, y: 2 },
          { x: 9, y: 3 },
          { x: 9, y: 4 },
          { x: 9, y: 5 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'M', type: 'latch', glyph: 'crescent' }],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'crescent',
        isExit: false,
      },
    ],
  }),

  // Salle 28 : Greffe entre deux veines (Relayer la greffe d'une veine à l'autre + maintien)
  buildLevel({
    id: 'salle-28',
    index: 28,
    title: 'Greffe entre deux veines',
    map: [
      '##############',
      '#...........##',
      '#...........##',
      '#@...G......D#',
      '####A.....####',
      '#####~~~..PR##',
      '#########B####',
    ],
    zones: [
      {
        id: 'ouest',
        name: 'Veine ouest',
        maxDrops: 2,
        palette: 'emerald',
        contains: (x) => x <= 5,
      },
      {
        id: 'est',
        name: 'Veine est',
        maxDrops: 3,
        palette: 'amber',
        contains: (x) => x >= 6,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 5, y: 2 },
          { x: 5, y: 3 },
        ],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        isGraft: true,
        path: [
          { x: 6, y: 3 },
          { x: 7, y: 3 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [{ x: 10, y: 1 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 9, y: 1 },
          { x: 9, y: 2 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'P', type: 'held', glyph: 'diamond' }],
    doors: [
      {
        id: 'd1',
        char: 'D',
        linkedPlateId: 'p1',
        glyph: 'diamond',
        isExit: true,
      },
    ],
  }),

  // Salle 29 : La Canopée des Reliques (Grande Finale : tous les concepts des 7 chapitres)
  buildLevel({
    id: 'salle-29',
    index: 29,
    title: 'La Canopée des Reliques',
    map: [
      '##################',
      '#...MC.W.........#',
      '#....G.K.........#',
      '##..#A##...S.....#',
      '##.#####........D#',
      '#@.......E.F..####',
      '##V#####.####.####',
      '########.####..PR#',
      '#############B####',
      '##################',
    ],
    zones: [
      {
        id: 'haute',
        name: 'Veine haute',
        maxDrops: 1,
        palette: 'emerald',
        contains: (x, y) => x >= 7 && y >= 7,
      },
      {
        id: 'basse',
        name: 'Veine basse',
        maxDrops: 5,
        palette: 'amber',
        contains: (x, y) => x < 7 || y <= 6,
      },
    ],
    roots: [
      {
        id: 'V',
        label: 'V',
        seedChar: 'V',
        path: [
          { x: 2, y: 4 },
          { x: 2, y: 5 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [{ x: 4, y: 8 }],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [{ x: 5, y: 7 }],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        isGraft: true,
        path: [
          { x: 6, y: 7 },
          { x: 7, y: 7 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [{ x: 15, y: 2 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 13, y: 2 },
          { x: 13, y: 3 },
          { x: 13, y: 4 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'M', type: 'latch', glyph: 'crescent' },
      { id: 'p2', char: 'S', type: 'dry', glyph: 'triangle', zoneId: 'haute' },
      { id: 'p3', char: 'P', type: 'held', glyph: 'diamond' },
    ],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'crescent',
        isExit: false,
      },
      {
        id: 'd2',
        char: 'F',
        linkedPlateId: 'p2',
        glyph: 'triangle',
        isExit: false,
      },
      {
        id: 'd3',
        char: 'D',
        linkedPlateId: 'p3',
        glyph: 'diamond',
        isExit: true,
      },
    ],
    blocks: [
      { id: 'k1', char: 'K' },
      { id: 'w1', char: 'W', kind: 'water' },
    ],
  }),

  // ===========================================================================
  // CHAPITRE VIII · LES TERRASSES (aucune règle nouvelle : allers-retours et plantes réemployées)
  // ===========================================================================

  // Salle 30 : Le Gué (pont et retour par le fond du fossé)
  buildLevel({
    id: 'salle-30',
    index: 30,
    title: "Le Gué",
    map: [
      '##################',
      '>.1..........m...K',
      '####.............#',
      '#................#',
      '#...........######',
      '#...........######',
      '#.@.........######',
      '####A#H...#B######',
      '#######...########',
      '#########C########',
    ],
    zones: [
      {
        id: 'z1',
        name: 'Veine émeraude',
        maxDrops: 5,
        palette: 'emerald',
        contains: () => true,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 4, y: 3 },
          { x: 4, y: 4 },
          { x: 4, y: 5 },
          { x: 4, y: 6 },
          { x: 4, y: 7 },
        ],
      },
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [
          { x: 7, y: 2 },
          { x: 8, y: 2 },
          { x: 9, y: 2 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 11, y: 3 },
          { x: 11, y: 4 },
          { x: 11, y: 5 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [
          { x: 9, y: 1 },
          { x: 9, y: 2 },
        ],
      },
      {
        id: 'K',
        label: 'K',
        seedChar: 'K',
        path: [
          { x: 16, y: 8 },
          { x: 15, y: 8 },
          { x: 14, y: 8 },
          { x: 13, y: 8 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'm', type: 'latch', glyph: 'diamond' },
    ],
    doors: [
      { id: 'd1', char: '1', linkedPlateId: 'p1', glyph: 'diamond', isExit: false },
    ],
  }),

  // Salle 31 : La Dernière Gorgée (boire exactement la dernière goutte depuis l'autre rive)
  buildLevel({
    id: 'salle-31',
    index: 31,
    title: "La Dernière Gorgée",
    map: [
      '##################',
      '#................#',
      '#..m.....S.......2',
      '#.............####',
      '#.....k.......####',
      '##.##Q##1####X####',
      '#.........########',
      '#.@.......########',
      '##L###############',
    ],
    zones: [
      {
        id: 'ouest',
        name: 'Veine ouest',
        maxDrops: 3,
        palette: 'emerald',
        contains: (x) => x < 7,
      },
      {
        id: 'est',
        name: 'Veine est',
        maxDrops: 3,
        palette: 'amber',
        contains: (x) => x >= 7,
      },
    ],
    roots: [
      {
        id: 'L',
        label: 'L',
        seedChar: 'L',
        path: [
          { x: 2, y: 1 },
          { x: 2, y: 2 },
          { x: 2, y: 3 },
        ],
      },
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 5, y: 4 },
          { x: 6, y: 4 },
        ],
      },
      {
        id: 'S',
        label: 'S',
        seedChar: 'S',
        path: [
          { x: 8, y: 6 },
          { x: 7, y: 6 },
          { x: 6, y: 6 },
          { x: 5, y: 6 },
        ],
      },
      {
        id: 'X',
        label: 'X',
        seedChar: 'X',
        path: [
          { x: 13, y: 4 },
          { x: 13, y: 5 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'm', type: 'dry', glyph: 'diamond', zoneId: 'ouest' },
    ],
    doors: [
      { id: 'd1', char: '1', linkedPlateId: 'p1', glyph: 'diamond', isExit: false },
      { id: 'd2', char: '2', linkedPlateId: 'p1', glyph: 'diamond', isExit: true },
    ],
    blocks: [{ id: 'k1', char: 'k', kind: 'water' }],
  }),

  // Salle 32 : La Fille de l'air (greffe, socle maintenu et pierre d'eau, deux passages)
  buildLevel({
    id: 'salle-32',
    index: 32,
    title: "La Fille de l'air",
    map: [
      '#################',
      '2.........K######',
      '#....m#1.n....###',
      '#...G...#####.###',
      '#.............###',
      '#.##.......C..k##',
      '#R##...@...######',
      '####A############',
    ],
    zones: [
      {
        id: 'basse',
        name: 'Veine basse',
        maxDrops: 4,
        palette: 'emerald',
        contains: (x, y) => x < 3 || y < 4,
      },
      {
        id: 'haute',
        name: 'Veine haute',
        maxDrops: 4,
        palette: 'amber',
        contains: (x, y) => x >= 3 && y >= 4,
      },
    ],
    roots: [
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [
          { x: 1, y: 2 },
          { x: 1, y: 3 },
          { x: 1, y: 4 },
          { x: 1, y: 5 },
        ],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 4, y: 1 },
          { x: 4, y: 2 },
          { x: 4, y: 3 },
          { x: 4, y: 4 },
        ],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        isGraft: true,
        path: [
          { x: 4, y: 5 },
          { x: 5, y: 5 },
        ],
      },
      {
        id: 'K',
        label: 'K',
        seedChar: 'K',
        path: [
          { x: 10, y: 5 },
          { x: 9, y: 5 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [
          { x: 12, y: 2 },
          { x: 13, y: 2 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'm', type: 'held', glyph: 'crescent' },
      { id: 'p2', char: 'n', type: 'latch', glyph: 'diamond' },
    ],
    doors: [
      { id: 'd1', char: '1', linkedPlateId: 'p1', glyph: 'crescent', isExit: false },
      { id: 'd2', char: '2', linkedPlateId: 'p2', glyph: 'diamond', isExit: true },
    ],
    blocks: [{ id: 'k1', char: 'k', kind: 'water' }],
  }),

  // Salle 33 : Aller, retour (la pierre d'eau sert à l'est, puis doit revenir à l'ouest)
  buildLevel({
    id: 'salle-33',
    index: 33,
    title: "Aller, retour",
    map: [
      '####################',
      '####.....>...#######',
      '####.####....#######',
      '####............m###',
      '##..1Q..k.S.....K###',
      '##......##.........#',
      '##@................#',
      '####A..............#',
      '######J###########B#',
    ],
    zones: [
      {
        id: 'ouest',
        name: 'Veine ouest',
        maxDrops: 4,
        palette: 'emerald',
        contains: (x) => x < 9,
      },
      {
        id: 'est',
        name: 'Veine est',
        maxDrops: 1,
        palette: 'amber',
        contains: (x) => x >= 9,
      },
    ],
    roots: [
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 4, y: 2 },
          { x: 4, y: 3 },
          { x: 4, y: 4 },
          { x: 4, y: 5 },
          { x: 4, y: 6 },
        ],
      },
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 6, y: 4 },
          { x: 7, y: 4 },
          { x: 8, y: 4 },
        ],
      },
      {
        id: 'S',
        label: 'S',
        seedChar: 'S',
        path: [
          { x: 9, y: 4 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 18, y: 1 },
        ],
      },
      {
        id: 'K',
        label: 'K',
        seedChar: 'K',
        path: [
          { x: 16, y: 5 },
        ],
      },
      {
        id: 'J',
        label: 'J',
        seedChar: 'J',
        path: [
          { x: 6, y: 1 },
          { x: 5, y: 1 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'm', type: 'latch', glyph: 'diamond' },
    ],
    doors: [
      { id: 'd1', char: '1', linkedPlateId: 'p1', glyph: 'diamond', isExit: false },
    ],
    blocks: [{ id: 'k1', char: 'k', kind: 'water' }],
  }),

  // Salle 34 : La Grande Relève (finale : la pierre bouche le puits, deux montées et deux traversées)
  buildLevel({
    id: 'salle-34',
    index: 34,
    title: "La Grande Relève",
    map: [
      '#######H############',
      '#####..1...........#',
      '##....n............2',
      '##.......k.......m##',
      '##.....Q##.######X##',
      '##.........#########',
      '##.........#########',
      '##@.....##...#######',
      '######L###U#########',
    ],
    zones: [
      {
        id: 'ouest',
        name: 'Veine ouest',
        maxDrops: 5,
        palette: 'emerald',
        contains: (x) => x < 7,
      },
      {
        id: 'est',
        name: 'Veine est',
        maxDrops: 4,
        palette: 'amber',
        contains: (x) => x >= 7,
      },
    ],
    roots: [
      {
        id: 'L',
        label: 'L',
        seedChar: 'L',
        path: [
          { x: 6, y: 1 },
          { x: 6, y: 2 },
          { x: 6, y: 3 },
          { x: 6, y: 4 },
        ],
      },
      {
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 7, y: 5 },
          { x: 8, y: 5 },
          { x: 9, y: 5 },
        ],
      },
      {
        id: 'U',
        label: 'U',
        seedChar: 'U',
        path: [
          { x: 10, y: 1 },
          { x: 10, y: 2 },
          { x: 10, y: 3 },
        ],
      },
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [
          { x: 7, y: 7 },
          { x: 6, y: 7 },
          { x: 6, y: 6 },
        ],
      },
      {
        id: 'X',
        label: 'X',
        seedChar: 'X',
        path: [
          { x: 17, y: 5 },
        ],
      },
    ],
    plates: [
      { id: 'p1', char: 'm', type: 'latch', glyph: 'crescent' },
      { id: 'p2', char: 'n', type: 'held', glyph: 'diamond' },
    ],
    doors: [
      { id: 'd1', char: '1', linkedPlateId: 'p1', glyph: 'crescent', isExit: false },
      { id: 'd2', char: '2', linkedPlateId: 'p2', glyph: 'diamond', isExit: true },
    ],
    blocks: [{ id: 'k1', char: 'k' }],
  }),
  ...LATE_ROOMS,
];

export const CHAPTERS: ChapterDef[] = [
  {
    id: 'chapitre-1',
    index: 1,
    roman: 'I',
    title: 'Les Racines',
    newElement: 'Racines porteuses et socles maintenus',
    description:
      'Pousser sous ses pieds, rendre l’eau empruntée et maintenir un socle en traversant.',
    levelIds: ['salle-1', 'salle-2', 'salle-3', 'salle-4'],
  },
  {
    id: 'chapitre-2',
    index: 2,
    roman: 'II',
    title: 'Les Verrous',
    newElement: 'Socles verrouillés, portes intérieures et cases disputées',
    description:
      'Mémoriser une ouverture pour libérer l’eau ou céder une case disputée.',
    levelIds: ['salle-5', 'salle-6', 'salle-7', 'salle-8'],
  },
  {
    id: 'chapitre-3',
    index: 3,
    roman: 'III',
    title: 'Les Bassins',
    newElement: 'Doubles veines d’eau indépendantes',
    description:
      'Gérer deux réserves d’eau séparées et amorcer les racines d’une veine à l’autre.',
    levelIds: ['salle-9', 'salle-10', 'salle-11', 'salle-12'],
  },
  {
    id: 'chapitre-4',
    index: 4,
    roman: 'IV',
    title: 'Les Monolithes',
    newElement: 'Blocs de pierre poussables et gravité',
    description:
      'Pousser, hisser, faire chuter et empiler des pierres massives au fond des puits.',
    levelIds: ['salle-13', 'salle-14', 'salle-15', 'salle-16', 'salle-17'],
  },
  {
    id: 'chapitre-5',
    index: 5,
    roman: 'V',
    title: 'Les Pierres d’eau',
    newElement: 'Pierres d’eau mobiles (+1 goutte par zone)',
    description:
      'Déplacer une réserve d’eau mobile d’une veine à l’autre et la combiner aux pierres brutes.',
    levelIds: ['salle-18', 'salle-19', 'salle-20', 'salle-21'],
  },
  {
    id: 'chapitre-6',
    index: 6,
    roman: 'VI',
    title: 'Les Vannes',
    newElement: 'Vannes à flotteur : elles s’ouvrent quand le bassin est vide',
    description:
      'Épuiser intégralement une veine ou en chasser une pierre d’eau pour ouvrir les vannes.',
    levelIds: ['salle-22', 'salle-23', 'salle-24', 'salle-25'],
  },
  {
    id: 'chapitre-7',
    index: 7,
    roman: 'VII',
    title: 'Les Greffes',
    newElement: 'Bourgeons greffés et flétrissement en cascade',
    description:
      'Éveiller un bourgeon dormant par une racine active et orchestrer tous les savoirs des ruines.',
    levelIds: ['salle-26', 'salle-27', 'salle-28', 'salle-29'],
  },
  {
    id: 'chapitre-8',
    index: 8,
    roman: 'VIII',
    title: 'Les Terrasses',
    newElement: 'Aucun. Tout sert, et souvent deux fois',
    description:
      'Revenir sur ses pas, réemployer ses plantes et prévoir ce qui restera debout derrière soi.',
    levelIds: ['salle-30', 'salle-31', 'salle-32', 'salle-33', 'salle-34'],
  },
  {
    id: 'chapitre-9',
    index: 9,
    roman: 'IX',
    title: 'Les Pédales',
    newElement: 'Socles à poids : Bruine ou une pierre, jamais une plante',
    description:
      'Laisser une pierre à sa place, ou trouver comment être à deux endroits.',
    levelIds: [
      'salle-35',
      'salle-36',
      'salle-37',
      'salle-38',
      'salle-39',
      'salle-40',
    ],
  },
  {
    id: 'chapitre-10',
    index: 10,
    roman: 'X',
    title: 'Les Galeries',
    newElement: 'Conduits : une plante répond à sa bouche de pierre, plus à sa graine',
    description:
      'Commander de loin une plante qu’on ne voit pas toujours pousser.',
    levelIds: [
      'salle-41',
      'salle-42',
      'salle-43',
      'salle-44',
      'salle-45',
      'salle-46',
    ],
  },
  {
    id: 'chapitre-11',
    index: 11,
    roman: 'XI',
    title: 'Les Jumelles',
    newElement: 'Plantes jumelles : elles poussent et se referment ensemble, ou pas du tout',
    description:
      'Vouloir l’une et devoir faire avec l’autre.',
    levelIds: [
      'salle-47',
      'salle-48',
      'salle-49',
      'salle-50',
      'salle-51',
      'salle-52',
    ],
  },
  {
    id: 'chapitre-12',
    index: 12,
    roman: 'XII',
    title: 'Les Dalles fendues',
    newElement: 'Dalles fendues : elles portent Bruine une fois, puis cèdent',
    description:
      'Choisir le moment où l’on coupe son propre chemin, et ce qu’on fait tomber avec.',
    levelIds: [
      'salle-53',
      'salle-54',
      'salle-55',
      'salle-56',
      'salle-57',
      'salle-58',
    ],
  },
  {
    id: 'chapitre-13',
    index: 13,
    roman: 'XIII',
    title: 'Les Vannes de Rosée',
    newElement: 'Vannes de trop-plein : elles s’ouvrent quand le bassin est plein',
    description:
      'Rendre toute l’eau, et trouver comment passer sans elle.',
    levelIds: [
      'salle-59',
      'salle-60',
      'salle-61',
      'salle-62',
      'salle-63',
      'salle-64',
    ],
  },
  {
    id: 'chapitre-14',
    index: 14,
    roman: 'XIV',
    title: 'L’Eau bleue',
    newElement: 'Une troisième eau dans la pierre',
    description:
      'Tenir trois comptes à la fois, avec des plantes qui boivent dans plusieurs veines.',
    levelIds: [
      'salle-65',
      'salle-66',
      'salle-67',
      'salle-68',
      'salle-69',
      'salle-70',
      'salle-71',
    ],
  },
  {
    id: 'chapitre-15',
    index: 15,
    roman: 'XV',
    title: 'Les Plantes debout',
    newElement: 'Des plantes déjà debout à l’arrivée : leur eau est prise d’avance',
    description:
      'Démonter ce que d’autres ont laissé avant de pouvoir construire.',
    levelIds: [
      'salle-72',
      'salle-73',
      'salle-74',
      'salle-75',
      'salle-76',
      'salle-77',
      'salle-78',
    ],
  },
  {
    id: 'chapitre-16',
    index: 16,
    roman: 'XVI',
    title: 'La Ville haute',
    newElement: 'Aucun. Les mécanismes de la ville se répondent deux à deux',
    description:
      'Combiner ce que chaque quartier enseignait seul.',
    levelIds: [
      'salle-79',
      'salle-80',
      'salle-81',
      'salle-82',
      'salle-83',
      'salle-84',
      'salle-85',
    ],
  },
  {
    id: 'chapitre-17',
    index: 17,
    roman: 'XVII',
    title: 'L’Ascension',
    newElement: 'Aucun. Plus haut, plus long, plus serré',
    description:
      'Tenir un plan de bout en bout.',
    levelIds: [
      'salle-86',
      'salle-87',
      'salle-88',
      'salle-89',
      'salle-90',
      'salle-91',
      'salle-92',
    ],
  },
  {
    id: 'chapitre-18',
    index: 18,
    roman: 'XVIII',
    title: 'Le Seuil',
    newElement: 'Aucun. Les dernières portes, puis le jardin',
    description:
      'Tout ce que Bruine a appris, puis ce qu’il lui reste à comprendre.',
    levelIds: [
      'salle-93',
      'salle-94',
      'salle-95',
      'salle-96',
      'salle-97',
      'salle-98',
      'salle-99',
      'salle-100',
    ],
  },
];

export function getChapterForLevel(levelId: string): ChapterDef {
  return (
    CHAPTERS.find((c) => c.levelIds.includes(levelId)) ?? CHAPTERS[0]
  );
}
