import { room } from './roomBuilder';
import { LevelDef } from './types';

/** Salles 35 à 100 (chapitres IX à XVIII). Écriture : voir `roomBuilder.ts`. */
export const LATE_ROOMS: LevelDef[] = [

  // CHAPITRE XVIII, dernière salle · le jardin d'avant. Ce n'est pas une énigme : tout est
  // debout, l'eau suffit pour tout garder, et il faut pourtant tout laisser se refermer.
  room(100, "Le Jardin d'avant", {
    map: [
      '################',
      '#..............#',
      '#..............#',
      '#....kkkkkk....#',
      '#.@............>',
      '#####......#####',
      '#####ABCDEF#####',
    ],
    water: 'xx 7 9 4 4 4',
    roots: {
      A: { path: 'UU', start: 2 },
      B: { path: 'UU', start: 2 },
      C: { path: 'UU', start: 2 },
      D: { path: 'UU', start: 2 },
      E: { path: 'UU', start: 2 },
      F: { path: 'UU', start: 2 },
    },
  }),
];
