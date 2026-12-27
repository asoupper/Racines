import type { SolverStep } from '../engine/solver';
import type { GameState } from '../engine/types';

export type Lesson = {
  button: string;
  keycap: string;
  instruction: string;
  seed?: string;
  firstSteps?: boolean;
};

// Le solveur donne un geste possible après un détour. Regrouper les marches
// et les segments d'un même pont pour ne pas changer de consigne à chaque case.
export function nextLesson(
  room: number,
  state: GameState,
  target: string | null,
  step: SolverStep | undefined,
  canUndo: boolean
): Lesson | undefined {
  if (room < 1 || room > 3) return;
  if (!step) return canUndo
    ? { button: 'Annuler', keycap: 'U', instruction: 'Passage bloqué. Annule ton dernier geste.' }
    : { button: 'Recommencer', keycap: 'R', instruction: 'Recommence la salle pour retrouver ton chemin.' };

  const {x,y} = state.creaturePos;
  const { A = 0, B = 0, H = 0, C = 0 } = state.rootLengths;
  const walk = (right: boolean, instruction: string, seed?: string): Lesson => ({
    button: right ? 'Marcher à droite' : 'Marcher à gauche',
    keycap: right ? '→' : '←', instruction, seed,
    firstSteps: room === 1 && y === 1,
  });
  const plant = (seed: string, grow: boolean, instruction: string): Lesson => {
    if (target !== seed) return {
      button: 'Cible', keycap: 'Tab', seed,
      instruction: 'Change de cible pour sélectionner ' +
        (seed === 'C' ? 'la graine au-dessus du losange.' :
         seed === 'H' ? 'le pont du haut.' :
         seed === 'A' ? 'la première tige.' : 'la deuxième graine.'),
    };
    return { button: grow ? 'Faire pousser' : 'Rétracter', keycap: grow ? '↑' : '↓', seed, instruction };
  };
  const right = step.action === 'right';
  const walking = right || step.action === 'left';
  if (room === 1) {
    if (walking) return y === 3
      ? walk(right, 'Avance jusqu’à la sortie lumineuse.')
      : walk(right, 'Marche jusqu’à te placer sur la graine.', 'A');
    return step.action === 'grow:A'
      ? plant('A', true, 'Maintiens la flèche du haut. La tige te soulèvera.')
      : plant('A', false, 'Rétracte la tige pour pouvoir monter sur la graine.');
  }

  if (room === 2) {
    if (walking) {
      if (y < 5 && B > 0) return walk(right, 'Rapproche-toi de la deuxième tige pour récupérer son eau.', 'B');
      if (y === 1) return walk(right, 'Place-toi sur la première graine.', 'A');
      if (B === 2) return walk(right, 'La porte est ouverte. Franchis-la.');
      if (x === 4) return walk(right, 'Quitte la tige pour rejoindre la corniche.');
      if (A > 2) return walk(right, right ? 'Avance encore d’un pas sur la corniche.' : 'Reviens à portée de la première tige.', 'A');
      return walk(right, 'Approche-toi de la porte au losange.', 'B');
    }
    if (step.action === 'grow:A') return plant('A', true, 'Maintiens pour monter jusqu’à la corniche.');
    if (step.action === 'grow:B') return plant('B', true, 'Fais pousser la tige jusqu’au losange pour ouvrir la porte.');
    if (step.action === 'retract:B') return plant('B', false, 'Rétracte la deuxième tige pour récupérer son eau.');
    return plant('A', false, y < 5 ? 'Rétracte la tige avant de te placer dessus.' :
      A === 4 ? 'Maintiens pour récupérer deux gouttes de la première tige.' :
      'Rétracte la tige d’une case pour récupérer une goutte.');
  }

  // Un maintien commencé sur la graine reste valide jusqu'au bout du pont.
  if (y === 5 && x === 2 && !C && H > 0 && H < 3 && right)
    return plant('H', true, 'Maintiens pour déployer le pont au-dessus du vide.');
  if (y === 2 && x === 5 && !H && B > 0 && B < 3 && right)
    return plant('B', true, 'Maintiens pour déployer le pont vers la sortie.');
  if (walking) {
    if (y === 2) return right
      ? walk(true, B === 3 ? 'Traverse le pont du bas vers la sortie.' : 'Avance sur le pont du bas.')
      : walk(false, 'Reviens à portée du pont du haut.', 'H');
    if (y === 4) return walk(right, 'Avance vers la trappe pour descendre.');
    if (!C && !right) return walk(false, 'Reviens vers le pont pour atteindre la racine du losange.', 'C');
    if (C) return walk(right, 'Rejoins la trappe au bout du pont.', 'H');
    if (H === 0) return walk(right, 'Rejoins la graine au bord du vide.', 'H');
    return walk(right, 'Avance sur le pont vers le losange.', 'C');
  }
  switch (step.action) {
    case 'grow:H': return plant('H', true, 'Maintiens pour déployer le pont au-dessus du vide.');
    case 'grow:C': return plant('C', true, 'Fais pousser la racine sur le losange. Laisse-la en place.');
    case 'retract:H': return plant('H', false, y === 5 && x === 5
      ? 'Rétracte le pont sous tes pieds pour descendre.'
      : 'Rétracte le pont du haut pour récupérer son eau.');
    case 'grow:B': return plant('B', true, 'Maintiens pour déployer le pont vers la sortie.');
    case 'retract:B': return plant('B', false, 'Rétracte le pont du bas pour récupérer son eau.');
    default: return plant('C', false, 'Rétracte la racine du losange pour récupérer son eau.');
  }
}
