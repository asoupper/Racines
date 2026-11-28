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
  subtitle: string;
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
    subtitle: cfg.subtitle,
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
  // Salle 1 : Pousser et être porté
  buildLevel({
    id: 'salle-1',
    index: 1,
    title: "L'Éveil",
    subtitle: 'Pousser et être porté',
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

  // Salle 2 : La Corniche (Situation 1)
  buildLevel({
    id: 'salle-2',
    index: 2,
    title: 'La Corniche',
    subtitle: "Rendre l'eau empruntée",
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

  // Salle 3 : La Trappe (Rétracter sous soi)
  buildLevel({
    id: 'salle-3',
    index: 3,
    title: 'La Trappe',
    subtitle: 'Rétracter sous ses pieds',
    map: [
      '###########',
      '#.......C.#',
      '#@......P.#',
      '##H...#####',
      '#####.#####',
      '#####.....D',
      '#####B..###',
      '######~~###',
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
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'P', type: 'latch', glyph: 'crescent' }],
    doors: [{ id: 'd1', char: 'D', linkedPlateId: 'p1', glyph: 'crescent' }],
  }),

  // Salle 4 : La Cuve (Situation 2 - Verrou et occupation des cases)
  buildLevel({
    id: 'salle-4',
    index: 4,
    title: 'La Cuve',
    subtitle: 'Verrou et case disputée',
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

  // Salle 5 : Les Deux Veines (Exemple chiffré : Nord 3, Sud 2)
  buildLevel({
    id: 'salle-5',
    index: 5,
    title: 'Les Deux Veines',
    subtitle: 'Chaque segment boit dans sa zone',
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
        // Sud, Sud, Nord, Nord, Nord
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
        // Nord, Sud, Sud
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

  // Salle 6 : Le Contrepoids (Blocs et gravité)
  buildLevel({
    id: 'salle-6',
    index: 6,
    title: 'Le Contrepoids',
    subtitle: 'La racine devient une main',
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

  // Salle 7 : Le Bloc (Situation 3 - Synthèse)
  buildLevel({
    id: 'salle-7',
    index: 7,
    title: 'Le Bloc',
    subtitle: 'Longueur exacte et mémoire de pierre',
    map: [
      '...#........',
      '...Q.K......',
      '....##......',
      '............',
      '.@.........>',
      '#U#G...#####',
      '####~~######',
      '####~~######',
      '####~~######',
    ],
    zones: [
      {
        id: 'haute',
        name: 'Veine haute',
        maxDrops: 2,
        palette: 'emerald',
        contains: (_x, y) => y >= 5,
      },
      {
        id: 'basse',
        name: 'Veine basse',
        maxDrops: 2,
        palette: 'amber',
        contains: (_x, y) => y <= 4,
      },
    ],
    roots: [
      {
        id: 'U',
        label: 'U',
        seedChar: 'U',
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
          { x: 4, y: 7 },
          { x: 5, y: 7 },
        ],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        path: [
          { x: 4, y: 3 },
          { x: 5, y: 3 },
          { x: 6, y: 3 },
        ],
      },
    ],
    blocks: [{ id: 'k1', char: 'K' }],
  }),

  // Salle 8 : Le Passeur (Un pont pour la pierre)
  buildLevel({
    id: 'salle-8',
    index: 8,
    title: 'Le Passeur',
    subtitle: 'Un pont pour la pierre',
    map: [
      '###########',
      '#.........>',
      '#......####',
      '#Q.K...####',
      '#.#P...####',
      '#@........#',
      '#####.A####',
      '#####~#####',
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
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 2, y: 4 },
          { x: 3, y: 4 },
          { x: 4, y: 4 },
        ],
      },
      {
        id: 'P',
        label: 'P',
        seedChar: 'P',
        path: [{ x: 4, y: 3 }],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [
          { x: 6, y: 2 },
          { x: 6, y: 3 },
          { x: 6, y: 4 },
          { x: 6, y: 5 },
        ],
      },
    ],
    blocks: [{ id: 'k1', char: 'K' }],
  }),

  // Salle 9 : Le Seuil (Rendre avant de descendre)
  buildLevel({
    id: 'salle-9',
    index: 9,
    title: 'Le Seuil',
    subtitle: 'Rendre avant de descendre',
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

  // Salle 10 : L'Écluse (Amorcer avant de monter)
  buildLevel({
    id: 'salle-10',
    index: 10,
    title: "L'Écluse",
    subtitle: 'Amorcer avant de monter',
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

  // Salle 11 : La Cathédrale (Synthèse finale)
  buildLevel({
    id: 'salle-11',
    index: 11,
    title: 'La Cathédrale',
    subtitle: 'Pierre, eau et amorce',
    map: [
      '#############',
      '#...........#',
      '#Q..K.......#',
      '#..##.MC..D##',
      '#.@......####',
      '###...E..P..R',
      '#####.##B####',
      '#####~#######',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 3,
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
        id: 'Q',
        label: 'Q',
        seedChar: 'Q',
        path: [
          { x: 2, y: 5 },
          { x: 3, y: 5 },
          { x: 4, y: 5 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [
          { x: 7, y: 5 },
          { x: 6, y: 5 },
          { x: 6, y: 4 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 8, y: 2 },
          { x: 8, y: 3 },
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

  // Salle 12 : L'Élévateur de pierre (Hisser puis pousser par-dessus le mur)
  buildLevel({
    id: 'salle-12',
    index: 12,
    title: "L'Élévateur de pierre",
    subtitle: 'Hisser le bloc au-dessus du mur',
    map: [
      '###########',
      '#.........>',
      '#......####',
      '#.Q.......#',
      '#...#.....#',
      '#@.K......#',
      '###U#.A####',
      '#####~#####',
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
          { x: 6, y: 2 },
          { x: 6, y: 3 },
          { x: 6, y: 4 },
          { x: 6, y: 5 },
        ],
      },
    ],
    blocks: [{ id: 'k1', char: 'K' }],
  }),

  // Salle 13 : Le Carrefour (Case disputée entre racine verticale et pont horizontal)
  buildLevel({
    id: 'salle-13',
    index: 13,
    title: 'Le Carrefour',
    subtitle: 'Libérer le croisement après la montée',
    map: [
      '###########',
      '#...CM.#..#',
      '#......#..#',
      '#......#..#',
      '#@.....E..>',
      '###H..#####',
      '####V~#####',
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
        id: 'V',
        label: 'V',
        seedChar: 'V',
        path: [
          { x: 4, y: 1 },
          { x: 4, y: 2 },
          { x: 4, y: 3 },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seedChar: 'C',
        path: [{ x: 5, y: 5 }],
      },
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [
          { x: 4, y: 1 },
          { x: 5, y: 1 },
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

  // Salle 14 : La Relève (Rétracter un long pont en longeant la galerie basse)
  buildLevel({
    id: 'salle-14',
    index: 14,
    title: 'La Relève',
    subtitle: 'Rétracter la pointe en longeant la galerie',
    map: [
      '##############',
      '#............>',
      '#........MC.##',
      '#@..........##',
      '##H..........#',
      '###~~~~~#....#',
      '###.......E..#',
      '###########A##',
      '##############',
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
    plates: [{ id: 'p1', char: 'M', type: 'latch', glyph: 'triangle' }],
    doors: [
      {
        id: 'd1',
        char: 'E',
        linkedPlateId: 'p1',
        glyph: 'triangle',
        isExit: false,
      },
    ],
  }),

  // Salle 15 : Les Vases communicants (Double veine serrée et amorce en halo)
  buildLevel({
    id: 'salle-15',
    index: 15,
    title: 'Les Vases communicants',
    subtitle: 'Deux réserves et une amorce en bascule',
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

  // Salle 16 : La Bascule (Retirer le pont sous le bloc pour le faire chuter dans le gouffre)
  buildLevel({
    id: 'salle-16',
    index: 16,
    title: 'La Bascule',
    subtitle: 'Retirer le pont sous le bloc pour le faire chuter',
    map: [
      '##########',
      '#........#',
      '#@....MC.#',
      '#Q.K.#####',
      '####.H####',
      '#>.E.....#',
      '####.#####',
      '####~#####',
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
    blocks: [{ id: 'k1', char: 'K' }],
  }),

  // Salle 17 : Les Deux Monolithes (Empiler deux blocs dans un puits profond)
  buildLevel({
    id: 'salle-17',
    index: 17,
    title: 'Les Deux Monolithes',
    subtitle: 'Empiler deux pierres dans le gouffre',
    map: [
      '###########',
      '#.........>',
      '#......####',
      '#.Q.K.....#',
      '#..##.....#',
      '#.U.L.....#',
      '#@###.A####',
      '#B###.#####',
      '#####~#####',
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
          { x: 6, y: 3 },
          { x: 6, y: 4 },
          { x: 6, y: 5 },
          { x: 6, y: 6 },
        ],
      },
    ],
    blocks: [
      { id: 'k1', char: 'K' },
      { id: 'l1', char: 'L' },
    ],
  }),

  // Salle 18 : La Double Écluse (Deux portes intérieures, deux zones, porte maintenue)
  buildLevel({
    id: 'salle-18',
    index: 18,
    title: 'La Double Écluse',
    subtitle: 'Deux portes intérieures avant le dernier seuil',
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

  // Salle 19 : Le Pont d'ambre (Soutenir le bloc depuis la veine voisine)
  buildLevel({
    id: 'salle-19',
    index: 19,
    title: "Le Pont d'ambre",
    subtitle: 'Soutenir le bloc depuis la veine voisine',
    map: [
      '################',
      '#.....MC#......#',
      '#@......#...####',
      '#Q.K.####.#.D..#',
      '####.H###.######',
      '####.E.....P..R#',
      '####.####B######',
      '####~###########',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 3,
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
        path: [{ x: 6, y: 6 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 9, y: 2 },
          { x: 9, y: 3 },
          { x: 9, y: 4 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [
          { x: 13, y: 2 },
          { x: 12, y: 2 },
          { x: 11, y: 2 },
        ],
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

  // Salle 20 : L'Archipel des Racines (Synthèse finale)
  buildLevel({
    id: 'salle-20',
    index: 20,
    title: "L'Archipel des Racines",
    subtitle: 'Pierres empilées, double veine et amorce',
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

  // Salle 21 : La Pierre d'eau (Pousser une pierre d'eau d'une veine à l'autre)
  buildLevel({
    id: 'salle-21',
    index: 21,
    title: "La Pierre d'eau",
    subtitle: "Transférer la pierre d'eau dans la veine voisine",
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

  // Salle 22 : Le Double Réservoir (Hisser, libérer le halo et transférer la pierre d'eau)
  buildLevel({
    id: 'salle-22',
    index: 22,
    title: 'Le Double Réservoir',
    subtitle: "Rendre l'eau d'ascension pour expédier la pierre d'eau",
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

  // Salle 23 : L'Écluse hydratée (Ouvrir en haut puis envoyer la pierre d'eau en bas)
  buildLevel({
    id: 'salle-23',
    index: 23,
    title: "L'Écluse hydratée",
    subtitle: "Ouvrir en haut puis précipiter la pierre d'eau vers le socle bas",
    map: [
      '##############',
      '#.M..HK......#',
      '##.####.######',
      '#@....E.....D#',
      '##V####.R.P###',
      '##############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 1,
        palette: 'emerald',
        contains: (_x, y) => y >= 3,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 1,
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
          { x: 2, y: 2 },
          { x: 2, y: 3 },
          { x: 2, y: 4 },
        ],
      },
      {
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [{ x: 6, y: 4 }],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [
          { x: 9, y: 1 },
          { x: 10, y: 1 },
        ],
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
    blocks: [{ id: 'k1', char: 'K', kind: 'water' }],
  }),

  // Salle 24 : La Cascade de pierre (Empiler pierre brute et pierre d'eau dans le gouffre)
  buildLevel({
    id: 'salle-24',
    index: 24,
    title: 'La Cascade de pierre',
    subtitle: "Superposer pierre brute et pierre d'eau au fond du puits",
    map: [
      '##############',
      '#.....W......#',
      '#....HK......#',
      '##.####.....>#',
      '#@..........##',
      '##V.........##',
      '#######.###.##',
      '#######.###B##',
      '##############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 1,
        palette: 'emerald',
        contains: (_x, y) => y >= 6,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 2,
        palette: 'amber',
        contains: (_x, y) => y <= 5,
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
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [{ x: 6, y: 6 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 11, y: 2 },
          { x: 11, y: 3 },
          { x: 11, y: 4 },
        ],
      },
    ],
    blocks: [
      { id: 'k1', char: 'K' },
      { id: 'w1', char: 'W', kind: 'water' },
    ],
  }),

  // Salle 25 : Le Sceau de sécheresse (Assécher la veine à 0 goutte)
  buildLevel({
    id: 'salle-25',
    index: 25,
    title: 'Le Sceau de sécheresse',
    subtitle: 'Assécher toute la veine pour ouvrir la sortie',
    map: [
      '#########',
      '#...R...#',
      '#.....SD#',
      '#.#V#####',
      '#.E.M..@#',
      '#B#######',
      '#########',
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
          { x: 4, y: 2 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 1, y: 2 },
          { x: 1, y: 3 },
        ],
      },
      {
        id: 'R',
        label: 'R',
        seedChar: 'R',
        path: [{ x: 4, y: 4 }],
      },
    ],
    plates: [
      { id: 'p1', char: 'M', type: 'latch', glyph: 'crescent' },
      { id: 'p2', char: 'S', type: 'dry', glyph: 'diamond' },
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

  // Salle 26 : Le Compte juste (Double sceau de sécheresse Nord et Sud)
  buildLevel({
    id: 'salle-26',
    index: 26,
    title: 'Le Compte juste',
    subtitle: 'Épuiser exactement la veine haute puis la veine basse',
    map: [
      '#############',
      '#....C......#',
      '#@.S....E...#',
      '#########..D#',
      '#.......T.###',
      '#.........###',
      '#........B###',
      '#############',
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
        maxDrops: 2,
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
          { x: 5, y: 5 },
          { x: 4, y: 5 },
        ],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 9, y: 2 },
          { x: 9, y: 3 },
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

  // Salle 27 : Vases et Sécheresse (Chasser la pierre d'eau pour assécher la veine haute)
  buildLevel({
    id: 'salle-27',
    index: 27,
    title: 'Vases et Sécheresse',
    subtitle: "Chasser la pierre d'eau pour assécher la veine haute",
    map: [
      '#############',
      '#...........#',
      '#.S..HK....D#',
      '##.####....##',
      '#@.........##',
      '##V........##',
      '#######.##B##',
      '#############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 1,
        palette: 'emerald',
        contains: (_x, y) => y >= 5,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 2,
        palette: 'amber',
        contains: (_x, y) => y <= 4,
      },
    ],
    roots: [
      {
        id: 'V',
        label: 'V',
        seedChar: 'V',
        path: [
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
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 10, y: 2 },
          { x: 10, y: 3 },
          { x: 10, y: 4 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'S', type: 'dry', glyph: 'diamond', zoneId: 'nord' }],
    doors: [
      {
        id: 'd1',
        char: 'D',
        linkedPlateId: 'p1',
        glyph: 'diamond',
        isExit: true,
      },
    ],
    blocks: [{ id: 'k1', char: 'K', kind: 'water' }],
  }),

  // Salle 28 : Le Sanctuaire des Sources (Synthèse Eau + Contrainte exacte)
  buildLevel({
    id: 'salle-28',
    index: 28,
    title: 'Le Sanctuaire des Sources',
    subtitle: 'Combler le gouffre à deux étages et assécher la cime',
    map: [
      '##############',
      '#.....W......#',
      '#.S..HK......#',
      '##.####.....D#',
      '#@..........##',
      '##V.........##',
      '#######.###.##',
      '#######.###B##',
      '##############',
    ],
    zones: [
      {
        id: 'nord',
        name: 'Veine haute',
        maxDrops: 1,
        palette: 'emerald',
        contains: (_x, y) => y >= 6,
      },
      {
        id: 'sud',
        name: 'Veine basse',
        maxDrops: 2,
        palette: 'amber',
        contains: (_x, y) => y <= 5,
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
        id: 'H',
        label: 'H',
        seedChar: 'H',
        path: [{ x: 6, y: 6 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 11, y: 2 },
          { x: 11, y: 3 },
          { x: 11, y: 4 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'S', type: 'dry', glyph: 'diamond', zoneId: 'nord' }],
    doors: [
      {
        id: 'd1',
        char: 'D',
        linkedPlateId: 'p1',
        glyph: 'diamond',
        isExit: true,
      },
    ],
    blocks: [
      { id: 'k1', char: 'K' },
      { id: 'w1', char: 'W', kind: 'water' },
    ],
  }),

  // Salle 29 : Le Bourgeon dormant (Éveiller une greffe par une racine active)
  buildLevel({
    id: 'salle-29',
    index: 29,
    title: 'Le Bourgeon dormant',
    subtitle: 'Rejoindre le bourgeon flottant pour faire pousser la greffe',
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

  // Salle 30 : La Sève partagée (Sevrage en cascade : rétracter la mère flétrit la greffe)
  buildLevel({
    id: 'salle-30',
    index: 30,
    title: 'La Sève partagée',
    subtitle: "Sevrer la racine mère pour récupérer d'un coup toute la sève",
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

  // Salle 31 : Greffe entre deux veines (Relayer la greffe d'une veine à l'autre)
  buildLevel({
    id: 'salle-31',
    index: 31,
    title: 'Greffe entre deux veines',
    subtitle: "Éveiller la greffe en veine ouest puis puiser dans la veine est",
    map: [
      '#############',
      '#..........>#',
      '#.......#####',
      '#@...G......#',
      '####A########',
      '#############',
    ],
    zones: [
      {
        id: 'ouest',
        name: 'Veine ouest',
        maxDrops: 3,
        palette: 'emerald',
        contains: (x) => x <= 5,
      },
      {
        id: 'est',
        name: 'Veine est',
        maxDrops: 2,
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
          { x: 4, y: 2 },
          { x: 5, y: 2 },
        ],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        isGraft: true,
        path: [
          { x: 5, y: 3 },
          { x: 6, y: 3 },
          { x: 7, y: 3 },
        ],
      },
    ],
  }),

  // Salle 32 : La Canopée des Reliques (Synthèse Greffe + Pierre d'eau + Contrainte exacte)
  buildLevel({
    id: 'salle-32',
    index: 32,
    title: 'La Canopée des Reliques',
    subtitle: "Greffe, pierre d'eau et sceau de sécheresse en harmonie",
    map: [
      '#############',
      '#...........#',
      '#..#GK......#',
      '#@.#A#......#',
      '##V###....PD#',
      '######.B..###',
      '########~~###',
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
        maxDrops: 1,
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
          { x: 2, y: 3 },
          { x: 2, y: 4 },
        ],
      },
      {
        id: 'A',
        label: 'A',
        seedChar: 'A',
        path: [{ x: 4, y: 4 }],
      },
      {
        id: 'G',
        label: 'G',
        seedChar: 'G',
        isGraft: true,
        path: [{ x: 5, y: 4 }],
      },
      {
        id: 'B',
        label: 'B',
        seedChar: 'B',
        path: [
          { x: 8, y: 1 },
          { x: 9, y: 1 },
        ],
      },
    ],
    plates: [{ id: 'p1', char: 'P', type: 'dry', glyph: 'diamond', zoneId: 'nord' }],
    doors: [
      {
        id: 'd1',
        char: 'D',
        linkedPlateId: 'p1',
        glyph: 'diamond',
        isExit: true,
      },
    ],
    blocks: [{ id: 'k1', char: 'K', kind: 'water' }],
  }),
];

export const CHAPTERS: ChapterDef[] = [
  {
    id: 'chapitre-1',
    index: 1,
    roman: 'I',
    title: 'Les Racines',
    newElement: 'Racines porteuses, socles maintenus et mâchoires de pierre',
    description: 'Pousser sous ses pieds, rendre l’eau empruntée et maintenir un socle.',
    levelIds: ['salle-1', 'salle-2', 'salle-3', 'salle-4'],
  },
  {
    id: 'chapitre-2',
    index: 2,
    roman: 'II',
    title: 'Les Bassins',
    newElement: 'Doubles veines d’eau et monolithes poussables',
    description: 'Gérer deux réserves indépendantes et déplacer des pierres massives.',
    levelIds: ['salle-5', 'salle-6', 'salle-7', 'salle-8'],
  },
  {
    id: 'chapitre-3',
    index: 3,
    roman: 'III',
    title: 'Les Écluses',
    newElement: 'Portes intérieures et levage vertical de pierre',
    description: 'Amorcer une racine en halo, franchir une écluse et hisser un bloc.',
    levelIds: ['salle-9', 'salle-10', 'salle-11', 'salle-12'],
  },
  {
    id: 'chapitre-4',
    index: 4,
    roman: 'IV',
    title: 'Les Croisements',
    newElement: 'Cases disputées, galeries en pointe et bascules',
    description: 'Partager une case entre deux graines et faire chuter un bloc.',
    levelIds: ['salle-13', 'salle-14', 'salle-15', 'salle-16'],
  },
  {
    id: 'chapitre-5',
    index: 5,
    roman: 'V',
    title: 'Les Profondeurs',
    newElement: 'Monolithes empilés et doubles écluses',
    description: 'Empiler deux pierres et synchroniser deux portes intérieures.',
    levelIds: ['salle-17', 'salle-18', 'salle-19', 'salle-20'],
  },
  {
    id: 'chapitre-6',
    index: 6,
    roman: 'VI',
    title: 'Les Pierres d’eau',
    newElement: 'Pierres d’eau mobiles (+1 goutte par zone)',
    description: 'Déplacer une réserve d’eau mobile d’une veine à l’autre.',
    levelIds: ['salle-21', 'salle-22', 'salle-23', 'salle-24'],
  },
  {
    id: 'chapitre-7',
    index: 7,
    roman: 'VII',
    title: 'Contrainte exacte',
    newElement: 'Sceaux de sécheresse (bassin à 0 goutte)',
    description: 'Épuiser intégralement une veine pour déverrouiller les sceaux.',
    levelIds: ['salle-25', 'salle-26', 'salle-27', 'salle-28'],
  },
  {
    id: 'chapitre-8',
    index: 8,
    roman: 'VIII',
    title: 'Les Greffes',
    newElement: 'Bourgeons greffés et flétrissement en cascade',
    description: 'Éveiller un bourgeon dormant par une racine active et doser la sève partagée.',
    levelIds: ['salle-29', 'salle-30', 'salle-31', 'salle-32'],
  },
];

export function getChapterForLevel(levelId: string): ChapterDef {
  return (
    CHAPTERS.find((c) => c.levelIds.includes(levelId)) ?? CHAPTERS[0]
  );
}

