/**
 * L'histoire de Bruine, une phrase par salle, dans l'ordre du voyage.
 * Jamais d'indice de résolution ici : ces phrases racontent, elles n'aident pas.
 */
const LINES: string[] = [
  // I · Le bord du sable
  "Pieds nus dans les ruines, Bruine sent de l'eau dans la pierre. Trois gouttes.",
  "La plante a les feuilles peintes sur sa calebasse. Personne au village n'en a jamais vu de vraies.",
  "Pour passer, il a fallu la laisser se refermer. Elle regarde ses mains.",
  "Derrière elle, le pont du village n'enjambe que du sable. Elle continue.",
  // II · La ville basse
  "Une porte de rue. Elle s'ouvre pour une tige, comme elle s'ouvrait autrefois.",
  "Les seuils sont usés au milieu. On passait ici tous les jours.",
  "Sur un mur, un jardin peint. Les bassins y sont pleins à ras bord.",
  "Elle referme la dernière plante et lui dit pardon. Il n'y a personne pour l'entendre.",
  // III · Les citernes
  "Deux eaux coulent dans la pierre, et elles ne se mélangent pas.",
  "Des traits sur la paroi marquent les anciens niveaux. Le plus haut est loin au-dessus de sa tête.",
  "Le même jardin, peint à l'identique. Les bassins ne sont plus qu'à moitié.",
  "Au fond de la citerne sèche, une petite pousse violette. Elle n'y prête pas attention.",
  // IV · Le quartier effondré
  "Les façades sont couchées dans la rue. Elle s'en fait un escalier.",
  "Une pierre de seuil porte encore un nom. La fin est effacée.",
  "Le vent chaud des puits gonfle sa calebasse et la repose au bord.",
  "Deux pierres, un trou, et le bruit très long de leur chute.",
  "De l'autre côté du quartier, la falaise. L'eau vient de là-haut.",
  // V · La falaise
  "Les porteurs montaient l'eau dans des pierres creuses, une goutte à la fois.",
  "Leurs marches sont hautes. Ils ne devaient pas être beaucoup plus grands qu'elle.",
  "Une corde pourrie, un crochet, une pierre abandonnée à mi-pente.",
  "En bas, le pont tient entre deux doigts. Elle a une pensée pour Giboulée, qui dort encore.",
  // VI · Les barrages
  "Une vanne qui n'obéit qu'au bassin vide. Qui voudrait vider un bassin ?",
  "Terrasse après terrasse, toute l'eau devait aller aux plantes. Jusqu'à la dernière goutte.",
  "Le jardin peint est toujours le même. Les bassins, eux, sont vides.",
  "Elle ne s'excuse plus quand une plante se referme. Elle est pressée.",
  // VII · Les jardins suspendus
  "Les terrasses sont tombées. Les bourgeons sont restés en l'air.",
  "Une plante en porte une autre, qui en portait une autre.",
  "Un parfum, un instant. Elle ne savait pas que cela existait.",
  "Le jardin doit être juste au-dessus. Il n'y a que d'autres murs.",
  // VIII · Les terrasses
  "Pour la première fois, il faut revenir sur ses pas.",
  "Une goutte de trop, une goutte de moins. Les anciens comptaient bien.",
  "Une fille de l'air s'accroche à sa tresse. Elle la repose où elle l'a prise.",
  "Quelqu'un a déjà poussé cette pierre, il y a longtemps, dans les deux sens.",
  "En haut de l'escalier, une rue entière. Et dans la poussière, l'empreinte d'un pied nu.",
  // IX · La rue des fontainiers
  "Des dalles qui s'enfoncent. Il fallait un fontainier pour chaque porte.",
  "Elle est toute seule. La ville était faite pour être deux.",
  "Les pierres ont le poids de ceux qui ne sont plus là.",
  "Sur l'établi, deux tabliers. L'un est resté propre.",
  "Une porte qui se referme dans son dos, sans méchanceté.",
  "L'empreinte continue. Le pied est aussi petit que le sien.",
  // X · Les galeries
  "Une bouche de pierre parle à une graine qu'on ne voit pas.",
  "Elle pose l'oreille contre la paroi. Très loin, quelque chose coule.",
  "On travaillait ici sans jamais voir ce qu'on faisait pousser.",
  "Gravé près d'une bouche : « Ondée, rends-la. » La réponse a été grattée.",
  "Deux écritures se croisent le long du couloir. Elles se disputent.",
  "« Encore un printemps », dit l'une. « C'est ce que tu disais au dernier », dit l'autre.",
  // XI · La maison des deux sœurs
  "Deux graines, un seul geste. On les appelait les jumelles.",
  "Ondée et Rosée. Leurs noms sont partout, toujours côte à côte.",
  "L'une tenait les plantes ouvertes. L'autre voulait les laisser finir.",
  "Deux lits, une seule fenêtre. D'ici, on devait voir tout le pays vert.",
  "La table est mise pour deux. Un côté n'a jamais servi.",
  "Le jour où Rosée est partie, les plantes ont tremblé ensemble.",
  // XII · Le passage qui cède
  "Le sol se fend sous elle. Il ne la portera qu'une fois.",
  "Rosée est passée par ici. Il manque une dalle sur deux.",
  "Elle ne pourra pas revenir par le même chemin. Elle avance quand même.",
  "Une pierre tombe. Elle compte jusqu'à neuf avant de l'entendre.",
  "Les pousses violettes sont plus nombreuses, là où quelque chose s'est refermé.",
  "Au bout du passage, une calebasse, peinte des mêmes feuilles que la sienne.",
  // XIII · Les vannes de Rosée
  "Cette porte-là ne s'ouvre que si l'on a tout rendu.",
  "Rosée a construit l'inverse de ce que faisait sa sœur.",
  "Rendre l'eau d'abord, passer ensuite. Bruine trouve l'idée étrange.",
  "Un bassin plein, le premier depuis le début du voyage. Elle s'y voit.",
  "Sur le bord, vingt traits. Rosée est revenue ici vingt fois.",
  "Le dernier trait s'arrête au milieu.",
  // XIV · L'eau bleue
  "Une troisième eau. Elle n'a le goût d'aucune pierre.",
  "Elle vient droit de la source. Il n'en reste presque rien.",
  "Trois couleurs dans la même roche, comme trois voix.",
  "Au village, on lui a donné un nom de pluie. Elle comprend pourquoi en la touchant.",
  "Le bleu descend par ici, de moins en moins, année après année.",
  "Les marques de Rosée s'arrêtent. Celles d'Ondée continuent de monter.",
  "En bas, elle ne distingue plus le pont. En haut, une lueur verte.",
  // XV · Les plantes debout
  "Ici, les plantes sont déjà ouvertes. Personne ne les a jamais refermées.",
  "Pas une feuille ne bouge. Pas une ne manque.",
  "Elle en referme une pour passer. Le bruit lui paraît immense.",
  "Aucune pousse violette, nulle part. Elle vient seulement de le remarquer.",
  "La pierre est fendue autour de chaque racine.",
  "Une goutte tombe quelque part. Une seule.",
  "Tout est exactement comme sur sa calebasse. C'est beau. Elle a froid.",
  // XVI · La ville haute
  "Les plus belles maisons de la ville. Les bassins y sont les plus profonds, et les plus secs.",
  "On habitait au-dessus de l'eau. On ne la donnait plus.",
  "Une peinture inachevée : le jardin, et en dessous, des gens qui s'en vont.",
  "Les fontainiers sont partis les premiers. Les portes se sont tues derrière eux.",
  "Une berceuse gravée sur un linteau. Au village, on la chante encore.",
  "Ondée a scellé ces portes elle-même. Une par une, avec soin.",
  "Bruine reconnaît la première calebasse, accrochée au mur. C'est d'ici que vient son peuple.",
  // XVII · L'ascension
  "Plus de rue, plus de toits. Seulement la pierre et le vent.",
  "Elle connaît tous les gestes. La montagne aussi.",
  "Ses pieds sentent l'eau avant qu'elle la voie. Elle ne coule pas : elle attend.",
  "Chaque plante qu'elle referme lui ouvre un pas. Elle s'arrête un moment sur cette idée.",
  "Une pousse violette a grandi dans l'empreinte de Rosée.",
  "La nuit tombe. Tout en bas, une lampe s'allume sous le pont.",
  "Elle n'a plus besoin de se dépêcher.",
  // XVIII · Le seuil
  "La première porte du jardin. Ondée y a mis tout ce qu'elle savait.",
  "La deuxième. On dirait qu'elle voulait empêcher quelqu'un de revenir.",
  "« Rosée, pardonne-moi. Elles étaient si belles. »",
  "La troisième porte est usée par des mains, du côté extérieur.",
  "Il y a de la lumière sous la pierre.",
  "« Je ne sais plus comment faire. » C'est la dernière chose qu'Ondée ait gravée.",
  "La dernière porte. Derrière, aucun bruit.",
  // Le jardin d'avant
  "Le jardin d'avant. Debout, intact, immobile. Cette fois, il y a assez d'eau pour tout garder.",
];

/** Phrase de la salle, d'après son rang dans le voyage (1 à 100). */
export function getStoryLine(index: number): string {
  return LINES[index - 1] ?? '';
}

/** Ce qui se passe après la dernière salle. */
export const EPILOGUE: string[] = [
  "Elle les a refermées une à une, et elle est restée jusqu'au bout.",
  "L'eau a cherché son chemin, puis elle l'a trouvé. Elle est descendue par la ville haute, les galeries, les barrages, la falaise. Elle est passée sous le pont.",
  "Les plantes d'avant ne se sont pas relevées. À leur place, des pousses violettes, chacune différente, que personne n'a appelées.",
  "Au village, Giboulée a pris un pinceau, et peint sur une calebasse une feuille nouvelle.",
];
