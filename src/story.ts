/**
 * L'histoire de Bruine, une phrase par salle, dans l'ordre du voyage.
 * Jamais d'indice de résolution ici : ces phrases racontent, elles n'aident pas.
 */
const LINES: string[] = [
  // I · Le bord du sable
  "Sous ses pieds nus, Bruine sent de l’eau dans la pierre. Trois gouttes.",
  "Jusqu’ici, Bruine n’avait vu de telles feuilles qu’en peinture sur sa calebasse.",
  "Si les feuilles existent, le jardin d’avant existe peut-être aussi. Bruine part à sa recherche.",
  "Derrière elle, le pont du village n’enjambe que du sable.",
  // II · La ville basse
  "Une tige touche la pierre. La vieille porte s’ouvre comme si quelqu’un rentrait chez lui.",
  "Les pas ont creusé le milieu des marches. Il devait y avoir du monde, ici.",
  "Sur le mur, Bruine découvre une peinture du jardin. L’eau déborde des bassins.",
  "« Pardon », murmure Bruine chaque fois qu’elle laisse une plante se refermer.",
  // III · Les citernes
  "Sous ses pieds, Bruine sent deux filets d’eau qui coulent côte à côte sans se mélanger.",
  "Sur la pointe des pieds, Bruine effleure le trait qui marque l’ancien niveau de l’eau.",
  "Encore une peinture du jardin. Cette fois, les bassins ne sont qu’à moitié pleins.",
  "Dans la vase sèche, au fond de la citerne, Bruine trouve un coquillage. Elle le garde.",
  // IV · Le quartier effondré
  "Les maisons se sont écroulées. Bruine grimpe sur ce qui reste des murs.",
  "Quelqu’un avait gravé son nom sur le seuil. Les pas en ont effacé les dernières lettres.",
  "L’air chaud du puits s’engouffre sous sa calebasse et ramène Bruine au bord.",
  "Bruine entend les pierres tomber longtemps après les avoir perdues de vue.",
  "Au bout de la rue, la falaise se dresse devant elle. C’est de là-haut que vient l’eau.",
  // V · La falaise
  "Les porteurs creusaient des pierres pour y transporter l’eau sans en perdre une goutte.",
  "Les porteurs ont taillé de petites marches dans les grandes. Juste à la taille de Bruine.",
  "À mi-pente, Bruine retrouve une pierre suspendue à un crochet. La corde tient à un fil.",
  "D’ici, le pont tient entre deux doigts. Au village, Giboulée doit encore dormir.",
  // VI · Les barrages
  "La vanne s’ouvre quand le bassin est vide. Pourquoi laisser partir toute cette eau ?",
  "Bruine suit les rigoles. La moindre goutte finissait dans les racines du jardin.",
  "Sur la troisième peinture, le jardin est toujours aussi vert. Les bassins sont à sec.",
  "Bruine a cessé de dire pardon aux plantes. Elle veut voir le jardin avant la nuit.",
  // VII · Les jardins suspendus
  "Les terrasses se sont effondrées. Des bourgeons pendent encore au-dessus du vide.",
  "Une tige en soutient une autre. Tout en haut, un bourgeon attend son tour.",
  "Bruine s’arrête et respire à nouveau. Elle ignorait qu’une fleur pouvait sentir si bon.",
  "Elle s’attendait à voir le jardin en haut du mur. Un autre mur lui barre la vue.",
  // VIII · Les terrasses
  "Bruine reconnaît ses propres traces. Elle vient de faire tout ce chemin pour revenir ici.",
  "Sur le bord du bassin, chaque goutte a sa petite encoche.",
  "Une plante sans terre s’accroche à sa tresse. Bruine la détache et la repose sur sa branche.",
  "La pierre a creusé un sillon dans les deux sens. Quelqu’un faisait souvent ce trajet.",
  "Au sommet de l’escalier, Bruine découvre une empreinte de pied nu dans la poussière.",
  // IX · La rue des fontainiers
  "Pour ouvrir la porte, il fallait rester debout sur la dalle. Comment passait-on seul ?",
  "Bruine comprend enfin pourquoi les fontainiers travaillaient à deux.",
  "Une pierre suffit à tenir la place du fontainier sur la dalle.",
  "Deux tabliers pendent près de l’établi. Un seul est taché de terre.",
  "Des milliers de mains ont poli la pierre à l’endroit où Bruine pose la sienne.",
  "Bruine glisse son pied dans une des empreintes. Il y tient tout juste.",
  // X · Les galeries
  "Un conduit traverse le mur. À l’autre bout, une graine réagit au geste de Bruine.",
  "Elle colle l’oreille à la paroi. Quelque part, très loin, de l’eau coule.",
  "D’ici, les fontainiers faisaient pousser des plantes qu’ils ne voyaient jamais.",
  "« Ondée, rends l’eau. » Sous ces mots gravés dans le mur, quelqu’un a gratté la réponse.",
  "Une écriture fine court le long du mur. Une autre, plus profonde, lui répond.",
  "« Encore un printemps. » Une autre main a ajouté « Tu disais déjà ça l’an dernier. »",
  // XI · La maison des deux sœurs
  "Les fontainiers appelaient ces plantes les jumelles. Elles s’ouvrent toujours ensemble.",
  "Enfin, deux signatures. Ondée et Rosée, les deux sœurs qui veillaient sur les fontaines.",
  "Ondée voulait garder le jardin en fleurs. Rosée voulait que l’eau redescende dans la vallée.",
  "Deux lits sous une seule fenêtre. De là, les sœurs pouvaient voir toute la vallée.",
  "La table est mise pour deux. Un seul bol porte la trace d’une cuillère.",
  "Rosée a quitté la ville. Ses traces descendent vers le désert.",
  // XII · Le passage qui cède
  "Une fissure s’élargit sous le pied de Bruine. La dalle cède dès qu’elle la quitte.",
  "Sur les dalles qui restent, Bruine retrouve les petits pas de Rosée.",
  "Le chemin s’effondre derrière Bruine. Il faudra rentrer par une autre route.",
  "Bruine compte jusqu’à neuf avant d’entendre la pierre toucher le fond.",
  "Le coquillage lui échappe et roule dans une fissure. Bruine tend la main, puis la retire.",
  "Au bout du passage, une vieille calebasse porte les mêmes feuilles que la sienne.",
  // XIII · Les vannes de Rosée
  "« Que chaque goutte retourne au bassin. » Bruine reconnaît l’écriture de Rosée.",
  "Ondée gardait l’eau dans les racines. Rosée a construit des vannes pour la libérer.",
  "Au village, on garde chaque goutte de rosée. Bruine a du mal à laisser repartir l’eau.",
  "Pour la première fois du voyage, Bruine voit un bassin plein. Un visage la regarde. Le sien.",
  "Rosée a gravé un trait à chaque visite. Bruine en compte vingt.",
  "À côté des vingt traits, Bruine en découvre un dernier, à peine commencé.",
  // XIV · L'eau bleue
  "L’eau bleue n’a pas le goût de la pierre. Bruine en reprend une gorgée.",
  "Cette eau vient tout droit de la source. Il n’en coule plus qu’un mince filet.",
  "Trois filets d’eau de couleurs différentes se côtoient dans la roche.",
  "Quelques gouttes lui mouillent les joues. Au village, on appelle cette pluie fine la bruine.",
  "Les années sont gravées sur le mur. D’une date à l’autre, la marque de l’eau descend.",
  "Ici s’arrêtent les messages de Rosée. Plus haut, Bruine reconnaît l’écriture d’Ondée.",
  "Tout en bas, le pont a disparu dans la brume. Au-dessus des toits, une lueur verte.",
  // XV · Les plantes debout
  "Les plantes sont déjà grandes ouvertes. Bruine n’a même pas levé la main.",
  "Bruine attend qu’une feuille remue. Même les plus fines restent immobiles.",
  "Quand la première tige se replie, le bruit résonne dans toute la salle.",
  "Entre les dalles, Bruine cherche une jeune pousse. Elle ne trouve même pas de mousse.",
  "Autour de chaque racine, la pierre a éclaté.",
  "Une goutte tombe dans le silence. Bruine attend la suivante.",
  "Chaque feuille est à sa place, comme sur sa calebasse. Bruine en a la chair de poule.",
  // XVI · La ville haute
  "Les plus belles maisons ont les bassins les plus profonds. Ils sont tous à sec.",
  "L’eau passait sous le plancher des maisons. Les gens de la vallée n’en recevaient plus.",
  "Sur la fresque inachevée, le jardin fleurit tandis que les habitants quittent la ville.",
  "Les fontainiers sont partis les premiers. Plus personne ne venait ouvrir les portes.",
  "Bruine lit les premières lignes d’une berceuse gravée dans la pierre. Elle chante la suite.",
  "Bruine reconnaît le sceau d’Ondée sur chacune des portes.",
  "Au mur pend la première calebasse du village. Les ancêtres de Bruine vivaient ici.",
  // XVII · L'ascension
  "Bruine laisse derrière elle la dernière maison. Le vent souffle fort sur la roche nue.",
  "Bruine ouvre la main. La plante suit le mouvement de ses doigts.",
  "Sous ses pieds nus, Bruine sent une grande nappe d’eau. Elle ne bouge pas.",
  "Bruine laisse les tiges se replier derrière elle. Ses mains ne tremblent plus.",
  "Les empreintes de Rosée montent vers le jardin. Vingt fois, elles en redescendent.",
  "La nuit tombe. Tout en bas, sous le pont, quelqu’un allume une lampe.",
  "Bruine s’assied un instant. De si haut, elle voit la lumière de chez elle.",
  // XVIII · Le seuil
  "Sur la première porte du jardin, Bruine retrouve tous les mécanismes d’Ondée.",
  "La deuxième porte se verrouille du côté du jardin. Qui Ondée craignait-elle de voir revenir ?",
  "Bruine lit les mots d’Ondée. « Rosée, pardonne-moi. Elles étaient si belles. »",
  "À force de pousser la troisième porte, des mains ont usé la pierre. Du côté de la vallée.",
  "Un mince trait de lumière verte se glisse sous la porte.",
  "« Je ne sais plus comment faire. » Bruine ne trouve plus un mot d’Ondée après celui-là.",
  "Bruine pose l’oreille contre la dernière porte. Pas un souffle, pas un oiseau.",
  // Le jardin d'avant
  "Bruine a retrouvé le jardin d’avant. Pour le garder en fleurs, il faudrait retenir toute l’eau.",
];

/** Phrase de la salle, d'après son rang dans le voyage (1 à 100). */
export function getStoryLine(index: number): string {
  return LINES[index - 1] ?? '';
}

/** Ce qui se passe après la dernière salle. */
export const EPILOGUE: string[] = [
  "Bruine reste auprès de chaque plante jusqu’à ce que la dernière feuille se replie.",
  "L’eau traverse la ville haute, dévale la falaise et rejoint le village. Sous le pont, le sable disparaît peu à peu.",
  "Là-haut, dans la terre humide, une plante sort toute seule. Ses feuilles ne sont peintes sur aucune calebasse.",
  "Au village, Giboulée prend un pinceau. Pour la première fois, elle peint une feuille sans la copier.",
];
