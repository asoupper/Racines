# Racines — bible du monde

24 décembre 2026. Remplace la version du 3 décembre (la Grainothèque et les Grignes), conservée dans l'historique git.

Ce document est écrit pour l'équipe, pas pour le joueur.

**Changement du 24 décembre 2026.** Alban a demandé que l'histoire soit racontée à travers les tableaux, avant toute passe graphique. Le jeu n'est donc plus tout à fait muet : une phrase s'affiche sous le titre de chaque salle, et un court épilogue suit la dernière (`src/story.ts`). Deux limites : une phrase raconte et n'aide jamais à résoudre (la première d'un chapitre peut nommer sa règle, que l'écran énonce déjà juste au-dessus), et personne ne parle à Bruine. Quand les décors existeront, beaucoup de ces phrases pourront disparaître : ce qui se voit n'a plus besoin d'être écrit.

Quatre statuts, à ne pas mélanger :

- **Demande** : ce qu'Alban a fixé ou validé. Ne change pas sans lui.
- **Fait** : ce que le code fait aujourd'hui.
- **Lecture** : l'habillage d'une règle existante. Aucun code.
- **Proposition** : du nouveau, à valider, avec un coût.

Les chiffres sur les salles 1 à 29 sont mesurés sur la version de la PR 3.

---

## 1. L'histoire

**Demande.** Une petite lutine vit avec son peuple dans un pays desséché. Elle découvre qu'elle peut faire revivre des plantes disparues grâce à des gouttes d'eau cachées. Elle part du désert, traverse les ruines de villes abandonnées, passe des épreuves et monte jusqu'à la grande source, qui rend l'eau et la végétation à son peuple.

**Demande, sur son évolution.** Au début, elle croit que faire pousser les plantes est le bien qu'elle apporte. En route, elle doit rendre l'eau et laisser les plantes se refermer derrière elle ; elle pense que c'est seulement le prix à payer pour avancer. À la fin, elle découvre que c'était cela, le but.

**Validé par Alban** : le joueur voit des indices en route, mais elle ne comprend qu'à la fin ; le pays est sec parce que les anciens ont voulu tout garder ; à la fin, l'eau suffit pour tout garder debout, et c'est en laissant tout se refermer que la source repart ; d'autres plantes poussent à la place des anciennes.

**Récit complet.** Les détails (village, calebasses, noms) sont des propositions.

Le village du Pont porte bien son nom : ses maisons sont bâties contre les piles d'un grand pont de pierre. Dessous, il n'y a que du sable. Personne de vivant n'a vu ce que le pont enjambait.

On y vit de rosée. Le soir, on pose dehors des demi-calebasses ; à l'aube, on lèche ce qui s'est déposé au fond. Sur ces calebasses, on peint des feuilles que personne n'a jamais vues, toujours les mêmes, copiées de mère en fille : celles du jardin d'avant. Les enfants reçoivent des noms de pluies. Il y a au village un Crachin et une Giboulée. La lutine s'appelle **Bruine**, la plus petite pluie qui ait un nom.

Un matin, pieds nus au bord des ruines, elle sent de l'eau dans la pierre : trois gouttes. À côté, une trace en pointillés. Elle s'accroupit, et une plante se relève. Ses feuilles sont celles de la calebasse. Le jardin d'avant peut donc revenir, et elle part le chercher là d'où vient l'eau.

Elle monte. Chaque fois, elle relève une plante, puis doit la laisser se refermer pour continuer. Elle le fait à regret.

Au sommet, elle trouve ce qu'elle cherchait. **Le jardin d'avant est là, debout, intact, et immobile.** Les anciens n'ont jamais voulu le laisser finir. Année après année, ils ont relevé les mêmes plantes et ne les ont plus laissées se refermer, jusqu'à ce que toute l'eau de la source soit prise dedans. Le pays est mort de soif au pied d'un jardin parfait.

Elle pourrait le garder. Elle le laisse se refermer, plante après plante. L'eau repart. Et dans la terre mouillée, quelque chose pousse qu'elle n'a pas appelé : une plante sans pointillé, qui n'est peinte sur aucune calebasse.

### Ce qu'elle découvre exactement

Bruine sait dès la salle 2 qu'il **faut** rendre l'eau : le joueur le sait aussi, il vient de le faire. Une fin qui révélerait « il fallait rendre l'eau » n'apprendrait rien à personne. Ce qu'elle ignore, c'est **pourquoi**. Elle croit que refermer une plante est ce que coûte le voyage. Elle découvre que c'est ce que le voyage devait accomplir.

| | Ce qu'elle croit | Ce qui est vrai |
| --- | --- | --- |
| Relever une plante | C'est ramener la vie | C'est ramener un souvenir de la vie |
| La laisser se refermer | C'est la perdre, pour avancer | C'est rendre l'eau à ce qui n'a pas encore poussé |
| Le jardin d'avant | Il faut le retrouver | Il faut le laisser finir |

### Les deux sœurs

**Proposition**, écrite avec les salles 34 à 99, à valider. « Les anciens ont voulu tout garder » restait abstrait. L'idée devient une dispute entre deux personnes, que Bruine reconstitue sans jamais les voir.

Ondée et Rosée étaient fontainières, sœurs, et tenaient la ville ensemble. Ondée gardait les plantes ouvertes. Rosée voulait les laisser finir. Rosée est partie ; ses empreintes, de la taille de celles de Bruine, descendent vers le désert. Elle est revenue vingt fois demander à sa sœur de rendre l'eau. Ondée est restée seule en haut, a scellé les portes, et a fini par ne plus savoir comment faire autrement. Le peuple du pont descend de Rosée : c'est de la ville haute que vient la première calebasse.

Ce que cela change : Ondée n'est pas une méchante. Elle a gardé ce qu'elle aimait. Le jardin que Bruine referme est le sien.

### Ce que devient la demande de départ

La végétation revient bien, et le peuple est sauvé. Mais ce n'est pas l'ancienne végétation. C'est le seul point où l'histoire s'écarte de la première idée, et c'est aussi ce qui la rend différente des récits de terre à guérir, où tout redevient comme avant.

---

## 2. Comment cela se voit dans le jeu

**Fait** (salles 1 à 29, mesure de la PR 3). Dans 25 salles sur 29, la solution la plus courte passe par au moins une rétraction. Dans 24, il y a plus de segments que de gouttes : toutes les plantes ne peuvent pas y tenir debout en même temps. Le jeu fait donc déjà faire au joueur le geste de l'histoire, sans le lui expliquer.

**Le joueur doit avoir un peu d'avance sur elle.** Une fin que rien n'annonce paraîtrait arbitraire. Des indices sont visibles en route, et Bruine ne les remarque pas. Elle ne comprend qu'au sommet.

### Les indices

- **La pousse sans pointillé.** Là où une plante s'est refermée, une minuscule pousse d'une couleur inconnue sort de la pierre. Bruine n'en tire jamais de conclusion, même quand une phrase de salle la montre. **Fait** : une pousse violette apparaît, dès le repli complet, là où une plante s'est entièrement refermée, à partir du chapitre II (le premier apprend encore ce qu'est une graine). Aucune au chapitre XV, où rien n'a jamais été refermé. C'est l'indice principal : il montre que l'eau rendue sert à autre chose. Il est décoratif et ne doit jamais ressembler à une graine utilisable.
- **Les peintures murales.** Au chapitre II, un jardin et des bassins pleins. Au chapitre III, le même jardin, exactement identique, et des bassins à moitié. Au chapitre VI, toujours le même jardin, et des bassins vides. Rien n'a changé dans le jardin : c'est cela qui doit finir par gêner.

### Son attitude, qui change sans qu'elle comprenne

Chaque attitude dure environ deux secondes, ou jusqu'au prochain geste du joueur. Une simple absence de réaction ne se voit pas : même l'indifférence doit être un geste.

- **Chapitres I et II** : elle saute de joie quand une plante se relève. Quand la plante se referme, elle se jette vers elle, les deux bras tendus, les oreilles basses.
- **Chapitres III à V** : la joie a disparu. Quand la plante se referme, elle lui tourne le dos, tête baissée, yeux fermés.
- **Chapitres VI à XVII** : elle ne regarde plus la plante. Elle est déjà tournée vers la sortie, la main en visière, et tape du pied.
- **Chapitre XVIII, jusqu'au jardin** : elle se tourne vers la plante, reste, et regarde jusqu'au bout. Elle ne sait pas encore pourquoi.

### Règles de rendu

- Une plante se **referme** : feuilles qui se plient, tige qui rentre. Jamais de brun ni de chute de feuilles. Si le geste a l'air d'une mort, le joueur se sentira puni pendant 99 salles.
- Les plantes d'avant sont **exactement identiques** à chaque fois qu'on les relève. Pas de variation aléatoire : elles se répètent, c'est leur nature.
- La pousse nouvelle a une couleur réservée, qui n'apparaît nulle part ailleurs. Un violet conviendrait : le rendu actuel n'en utilise aucun. Elle bouge un peu, toute seule.

---

## 3. Bruine

- **Silhouette** : petite, ronde, pieds nus et larges, une longue tresse. Sur le dos, une demi-calebasse à rosée presque aussi grande qu'elle, portée bombée vers l'extérieur, comme une carapace, et peinte des feuilles du jardin d'avant.
- **Pourquoi la calebasse** : un seul objet explique trois règles. Elle est encombrante, donc Bruine ne saute pas et ne se hisse pas d'une case. Elle est creuse et légère, donc elle freine ses chutes. L'air chaud qui monte des puits s'y engouffre et la ramène au bord (section 4, loi 5).
- **Pourquoi pas un réservoir** : la calebasse est portée à l'envers et ne peut visiblement rien contenir. Si elle ressemblait à une gourde, le joueur chercherait à transporter de l'eau avec, ce que le jeu ne permet pas.
- **Lisible comme lutine sans cliché** : ni bonnet pointu, ni rose, ni baguette. La tresse, les oreilles et les proportions suffisent.
- **Le pouvoir** : elle sent l'eau par les pieds. Quand elle réveille une plante, elle s'accroupit et pose la main sur la pierre ; le bout de sa tresse verdit tant que la plante pousse.
- **Ce qu'elle ne fait jamais** : parler, viser, lancer. Aucun geste de magicienne.

**À éviter absolument : la cape à capuche.** Le personnage d'origine était une silhouette claire encapuchonnée aux yeux lumineux. Dans un désert, avec des ruines, presque sans texte et en marche vers un sommet, elle évoquerait immédiatement *Journey*. La calebasse et les pieds nus servent aussi à s'en éloigner.

**Le pouvoir est-il unique ?** Proposition : non. Les anciens l'avaient tous, et leur ville fonctionnait grâce à lui (loi 3). Il s'est perdu faute d'eau à sentir. Bruine n'est donc pas une élue ; elle est celle qui marchait pieds nus au bon endroit, avant l'aube. À la fin, le don n'a plus d'importance : la plante nouvelle pousse sans elle.

**Limite à connaître.** Le pouvoir est complet dès la salle 1. Les chapitres ajoutent des éléments du monde, pas des capacités. La « découverte du pouvoir » tient donc dans la première salle. Ce qui évolue ensuite, c'est ce qu'elle pense de ce pouvoir (section 2).

---

## 4. Les lois du monde

Chacune habille une règle existante. Si un nouvel élément contredit une loi, on change l'un ou l'autre explicitement.

### Loi 1 — On ne réveille que ce qui a vécu
**Fait** : tracés fixes, sans embranchement.
**Lecture** : le pointillé est l'empreinte d'une plante disparue. Relevée, elle refait exactement le chemin d'autrefois et ne peut rien faire d'autre. Elle porte et elle pousse les pierres, donc elle est bien réelle, mais elle ne grandira jamais plus loin que son souvenir. **C'est la loi que la fin rompt** : la plante nouvelle n'a pas de pointillé, et elle se ramifie.

### Loi 2 — La plante boit où elle passe
**Fait** : un segment boit dans la zone de sa case, pas dans celle de sa graine. Règle la plus contre-intuitive du jeu.
**Lecture** : l'eau est dans la pierre, pas dans la graine. Chaque nœud de la tige boit là où il touche.
**Rendu** : à la pousse, la goutte doit quitter la jauge de la zone et entrer dans *ce* segment. L'histoire ne rendra pas cette règle évidente ; seul ce geste visuel le peut.

### Loi 3 — La ville marchait aux plantes
**Fait** : socles, verrous et portes sont actionnés par les racines.
**Lecture** : les anciens faisaient pousser leurs échelles, leurs ponts et leurs clés. Un socle est une pédale prévue pour une tige. Les portes marquées du même signe (losange, croissant, triangle, carré) appartenaient au même fontainier.
**Pour les « épreuves »** : personne ne les a préparées pour Bruine. Ce sont des gestes quotidiens (ouvrir, monter, traverser) devenus difficiles parce qu'il ne reste que quelques gouttes. C'est plus crédible qu'un temple qui teste ses visiteurs, et cela explique pourquoi un village au pied de la ville n'y entre plus.

### Loi 4 — L'eau se prête
**Fait** : l'eau est immobilisée dans les segments, jamais dépensée.
**Lecture** : une plante qui se referme rend tout ce qu'elle a bu. Les anciens ont cessé de rendre ; toute l'histoire vient de là.

### Loi 5 — L'air chaud remonte
**Fait** : chutes sans dommage ; le vide ramène au dernier appui. Dix des salles 1 à 29 ont du vide ; les salles 35 à 100 n'en ont pas.
**Lecture** : le vide, ce sont les puits des aqueducs. L'air brûlant du désert y monte, gonfle la calebasse et repose Bruine là où elle se tenait.

### Loi 6 — Elle sent à deux pas
**Fait** : halo de 2 cases, diagonales comprises.
**Lecture** : au-delà, ses pieds ne sentent plus rien. Une graine à portée frémit, les autres restent inertes. Le mode `global` reste un outil de test, sans équivalent dans le monde.

### Loi 7 — La pierre garde la trace
**Fait** : les blocs restent où ils tombent, les verrous restent enclenchés.
**Lecture** : l'eau circule, la pierre se souvient. Les verrous sont des loquets à contrepoids, faits pour ne servir qu'une fois.

### Loi 8 — Une vanne s'ouvre quand le bassin est vide
**Fait** : « sceau de sécheresse », actif quand la zone est à 0 goutte. Il se referme si l'eau revient.
**Lecture** : un flotteur. Tant qu'il reste de l'eau dans le bassin, il est haut et tient la vanne fermée. Quand la dernière goutte est passée dans une plante, il descend et la vanne s'ouvre. Les anciens ont construit des portes qui ne cèdent que lorsque toute l'eau est dans les plantes : c'est leur obsession devenue mécanisme, et l'exact contraire de ce que demandera le jardin.
**Vocabulaire** : *vanne à flotteur* plutôt que *sceau de sécheresse*. Le mot « sécheresse » ferait croire à une malédiction, alors que c'est une machine.

### Loi 9 — Deux eaux
**Fait** : deux palettes, `emerald` et `amber`. La troisième, `azure`, arrive avec la loi 15.
**Lecture** : l'eau verte a traversé des roches à cuivre, l'eau ambrée des roches à fer. Elles ne se mélangent pas.

### Lois ajoutées avec les chapitres IX à XVIII

Les règles sont **faites** ; les lectures sont des **propositions**.

| Loi | Règle | Lecture |
| --- | --- | --- |
| 10. Une pédale veut du poids | Socle actif sous Bruine ou un bloc, jamais sous une plante | La place du fontainier. Il fallait quelqu'un à la porte pendant que l'autre faisait pousser : la ville était faite pour être deux |
| 11. La pierre porte la voix | Une plante à conduit répond à sa bouche (et à sa pointe), plus à sa graine | Des galeries d'où l'on soignait des plantes sans les voir |
| 12. Une souche, deux tiges | Deux racines jumelles poussent et se referment ensemble, ou pas du tout | Deux rejets d'une même souche. L'image des deux sœurs |
| 13. Une dalle fendue porte une fois | Elle cède quand Bruine la quitte | Le passage de Rosée. La pierre se souvient (loi 7), y compris de ce qu'elle ne peut plus porter |
| 14. L'autre vanne | Active quand la zone a toutes ses gouttes | Le flotteur de Rosée, inverse exact de la loi 8 : la porte s'ouvre quand on a tout rendu |
| 15. L'eau bleue | Troisième zone | Elle vient droit de la source, sans traverser ni cuivre ni fer |
| 16. Celles qu'on n'a jamais refermées | Une racine peut commencer la salle déjà poussée | On entre dans la partie de la ville qu'Ondée tenait encore. Ce sont des plantes du jardin d'avant |

---

## 5. Le voyage, chapitre par chapitre

L'ordre des sept premiers chapitres n'a pas bougé.

Le dénivelé est l'écart de hauteur entre l'entrée et la sortie, additionné sur les salles du chapitre (mesuré sur la version de la PR 3).

| Chapitre actuel | Lieu | Ce que le lieu montre | Dénivelé |
| --- | --- | --- | --- |
| I. Les Racines (1–4) | **Le bord du sable** : dernières maisons, premières dalles ensablées | Le jardin d'avant peut revenir ; chaque plante doit pourtant se refermer | +5 |
| II. Les Verrous (5–8) | **La ville basse** : portes de rue, seuils, cours fermées | La ville obéit aux plantes | −1 |
| III. Les Bassins (9–12) | **Les citernes** : grands bassins vides, marques d'anciens niveaux sur les murs | Il y a deux eaux ; on les a séparées exprès | +3 |
| IV. Les Monolithes (13–17) | **Le quartier effondré** : façades couchées, pierres de taille tombées | Même les débris servent d'appui | +10 |
| V. Les Pierres d'eau (18–21) | **La falaise** : rampes et monte-charges des porteurs d'eau | On montait l'eau à dos de lutin quand elle a cessé de descendre | +15 |
| VI. Les Vannes (22–25) | **Les barrages** : vannes à flotteur, bassins vidés terrasse après terrasse | Toute l'eau allait aux plantes, et rien ne revenait | +1 |
| VII. Les Greffes (26–29) | **Les jardins de la source** : terrasses tombées, bourgeons suspendus en l'air | Le jardin est tout proche ; Bruine croit toucher au but | +7 |

Suite du voyage, **proposition** (dénivelé non mesuré, aucun décor dessiné) :

| Chapitre | Lieu | Ce que le lieu montre |
| --- | --- | --- |
| VIII. Les Terrasses (30–34) | **Les terrasses** au-dessus des jardins tombés | Le jardin n'est pas là où elle le croyait. Une empreinte de pied nu |
| IX. Les Pédales (35–40) | **La rue des fontainiers** : établis, portes à deux | La ville était faite pour être deux ; elle est seule |
| X. Les Galeries (41–46) | **Les galeries** : bouches de pierre, inscriptions | Deux écritures se disputent |
| XI. Les Jumelles (47–52) | **La maison des deux sœurs** | Qui étaient Ondée et Rosée |
| XII. Les Dalles fendues (53–58) | **Le passage qui cède** | Rosée est partie par là |
| XIII. Les Vannes de Rosée (59–64) | **Ses bassins** | Elle a construit l'inverse de sa sœur, et elle est revenue |
| XIV. L'Eau bleue (65–71) | **La veine de la source** | Il n'en descend presque plus rien |
| XV. Les Plantes debout (72–78) | **Le quartier gardé** | Tout est ouvert, rien de nouveau ne pousse |
| XVI. La Ville haute (79–85) | **Les plus belles maisons** | C'est d'ici que vient le peuple du pont |
| XVII. L'Ascension (86–92) | **La montagne nue** | Bruine commence à s'arrêter |
| XVIII. Le Seuil (93–100) | **Les portes d'Ondée, puis le jardin d'avant** | Ce qu'elle a scellé, et pourquoi |

La falaise tombe sur le chapitre qui monte le plus : c'est un hasard heureux, à exploiter. En revanche, huit salles descendent (3, 6, 8, 11, 12, 15, 23, 24). La montée doit donc se lire dans l'arrière-plan, pas être promise salle par salle.

**Fil visuel** : le pont du village reste visible au loin, derrière chaque chapitre, de plus en plus petit et de plus en plus bas. Le joueur voit d'où il vient et combien il a monté, sans carte ni compteur.

### Ce que deviennent les objets

- **Blocs (IV)** : pierres de taille tombées des maisons.
- **Pierres d'eau (V)** : roches poreuses gorgées d'une goutte, que les porteurs hissaient quand les canaux se sont tus. Elles prêtent leur goutte à la veine où elles reposent (+1 du code).
- **Greffes (VII)** : les tillandsias, ou « filles de l'air », vivent réellement sans terre, accrochées à presque rien. Quand les terrasses sont tombées, les bourgeons sont restés suspendus. Une plante vivante qui les touche les réveille ; si elle se retire, ils se replient.

---

## 6. Les trois moments à mettre en scène

Tout le reste peut attendre. Sans ces trois-là, l'histoire n'existe que dans ce document.

### L'ouverture (avant la salle 1 et salle 1)
Le village sous le pont, les calebasses posées dehors, l'aube. Bruine passe, en ramasse une, la met sur son dos, continue vers les ruines. La salle 1 apparaît **entièrement sèche et grise**. Elle s'accroupit et pose les mains sur la pierre : une onde part d'elle, la veine s'allume et les trois gouttes apparaissent. C'est la découverte du pouvoir. Le même geste, plus rapide, ouvre ensuite chaque salle : montré une seule fois, il ne se comprenait pas (retour d'Alban, 24 décembre).

### Le jardin d'avant (salle 100)
**Fait**, sans la mise en scène : six plantes debout, trois veines, six dalles. Le solveur trouve la sortie en 19 gestes et doit refermer les six plantes ; aucune impasse sur 8 019 états. La goutte qui coule au sol, le silence et les dalles fendillées restent à faire.

Bruine entre dans un jardin entièrement debout. Le silence est total, rien ne bouge. **Pour la première fois, l'eau suffit pour tout garder** : les trois veines contiennent exactement ce que boivent les plantes. Tout le vert est dans les tiges, et la pierre est fendillée partout : c'est déjà ainsi que le jeu dessine une zone vide. Chacune tient une dalle au-dessus d'une tranchée. Quand une plante se referme, sa dalle descend et se pose. Une fois toutes les plantes refermées, les dalles forment le chemin.

Ce n'est pas une énigme, et cela ne doit pas en être une. Le joueur connaît déjà le geste ; il lui reste à le vouloir. Rien ne presse, aucun indice ne clignote.

**Ce qui distingue ce geste des précédents, c'est la goutte.** Dans toutes les autres salles, elle revient à la jauge et resservira. Ici, elle tombe au sol et coule vers la sortie. Sans cela, le joueur refermera les plantes comme d'habitude, pour passer, et la découverte n'aura pas lieu.

**Limite** : le joueur peut relever une plante derrière lui avant de sortir. Rien ne l'en empêche avec les règles actuelles. Le plus simple est que l'eau partie au sol ne revienne plus dans cette seule salle, mais ce serait une exception à « l'eau n'est jamais perdue ». À trancher en voyant la scène.

### La fin
**Fait, en version minimale** : un épilogue de quatre phrases sur la carte de fin. Rien n'est dessiné.

L'eau descend à travers tous les lieux, dans l'ordre inverse du voyage. Les plantes d'avant ne se relèvent pas. Ce sont les petites pousses aperçues en route qui grandissent, sans pointillés, chacune différente. En bas, l'eau passe sous le pont. Au village, quelqu'un peint sur une calebasse une feuille nouvelle.

La dernière image doit être plus verte et plus vivante que tout ce que le jeu a montré. C'est ce qui empêche la fin d'être seulement un deuil.

**Coût** : c'est l'élément le plus cher du projet, puisque les pousses nouvelles n'existent pas encore. Version minimale : l'eau, le pont, une seule plante nouvelle.

---

## 7. Ce que cela change dans le jeu

La priorité 1 est faite (`Bruine.tsx`, `PlantSegment.tsx`, éveil des salles dans `GameCanvas.tsx`) ; pour le reste, voir le tableau. Les énigmes 1 à 34 ne sont pas touchées ; les salles 35 à 100 s'ajoutent après elles.

| Élément | Aujourd'hui | À faire | Priorité |
| --- | --- | --- | --- |
| Personnage | Bruine : calebasse, tresse, pieds nus, accroupissement ; son attitude change selon le chapitre | — | Fait |
| Racines | Plantes à quatre sortes de feuilles, qui s'ouvrent à la pousse et se ferment au repli | — | Fait |
| Entrée des salles | Pierre sèche ; Bruine la touche et une onde révèle l'eau | L'ouverture au village (section 6) | 2 |
| Pousses sans pointillé | Une pousse violette là où une plante s'est refermée | Les faire grandir et varier au fil des chapitres | 3 |
| Jardin d'avant | Salle 100, jouable | La mise en scène (section 6) | 2 |
| Fin | Épilogue écrit, quatre phrases | Descente de l'eau, pont, plante nouvelle | 2 |
| Arrière-plan | Fond sombre uni | Un lieu par chapitre (18), pont au loin. À regrouper, sinon le coût explose | 2 |
| Page | « ruines suspendues » | Ville abandonnée, montée vers la source | 3 |
| Son de zone vide | Craquement sec partout | Sur une vanne : flotteur qui descend, puis eau qui file | 3 |

**Titres.** Le chapitre VI s'appelle *Les Vannes*, la salle 22 *Le Flotteur* et la 25 *Les Deux Vannes*, comme proposé. Reste la 29, « La Canopée des Reliques », dont le titre annonce un jardin que Bruine n'atteint pas.

**Sous-titres.** Supprimés : plusieurs donnaient la solution. La phrase d'histoire a pris leur place.

**Code.** `creature`, `plate`, `dry` et les autres identifiants restent : ce sont des noms de moteur, pas du lore.

---

## 8. Mécaniques futures

Faites depuis la première version de ce tableau : graine déportée (conduits), plantes jumelles, vanne de trop-plein, témoin (pédales), troisième veine (palette bleue).

| Idée | Règle | Dans ce monde | Avis |
| --- | --- | --- | --- |
| Bloc à sa place | Un bloc posé sur sa case agit comme un verrou | Une clé de voûte retrouve son arche | Presque couvert par les pédales, qu'un bloc peut tenir |
| Porter une goutte | Bruine ramasse une pierre d'eau | La calebasse retournée | Déconseillé : vide le chapitre V de son intérêt et change le verbe du jeu |
| Courant d'air | Chute déviée latéralement | L'air chaud des puits | Déconseillé : rouvre les contournements évités en supprimant le saut |
| Siphon | Transfert d'eau entre veines | Contredit la loi 9 | Écarté |

Aides et confort, si on les fait un jour : la parcimonie (`minSteps`) se marque par une fleur sur la plante de sortie ; un indice peut venir d'une peinture murale montrant un ancien au travail au bon endroit.

---

## 9. Points faibles et risques

- **Le canevas est très courant.** Une jeune héroïne au pouvoir caché qui quitte son peuple pour guérir une terre mourante : beaucoup d'œuvres reposent là-dessus (*Vaiana* en est l'exemple le plus connu), et le trio désert, ruines, sommet appartient à *Journey*. Ce qui distingue Racines est la fin : le jardin perdu est retrouvé, et il faut le laisser finir. Si on doit couper, ne pas couper cela.
- **Le désert et la lecture des salles se gênent.** Une zone vidée devient brun-gris et fendillée : c'est exactement l'aspect d'une pierre de désert. Et la veine ambrée est orangée, comme le sable. L'ocre doit rester dans l'arrière-plan, loin et clair ; la pierre jouable garde ses teintes actuelles.
- **Une plante pleine n'est pas une plante réussie.** La bonne longueur est souvent partielle. Pas de fleur ni d'effet joyeux en bout de tracé pendant une salle : le joueur croirait devoir tout faire pousser.
- **La révélation peut ne pas avoir lieu.** Le joueur referme des plantes depuis 99 salles. S'il traite le jardin comme une salle de plus, il finira le jeu sans rien ressentir. C'est le risque principal. À vérifier en test : « pourquoi a-t-elle refermé le jardin ? » Si la réponse est « pour passer », la scène a échoué.
- **La fin peut décevoir.** Le joueur a cherché ce jardin, et on le lui retire. Si la plante nouvelle n'est pas nettement plus belle et plus vivante que les anciennes, il retiendra la perte.
- **La scène finale est imposée.** Le joueur ne choisit pas : refermer est la seule issue. Une fin alternative où il garderait le jardin serait plus forte sur le papier, mais elle demanderait une seconde fin et inviterait à « gagner » la mauvaise. Non retenu.
- **Une lutine attire un public plus jeune que les énigmes.** Hypothèse, sans donnée. Les salles les plus longues dépassent 100 gestes au minimum ; l'apparence ne doit pas promettre un jeu pour petits.
- **Le jeu peut être trop long pour son histoire.** Cent salles, dont une bonne moitié difficiles : beaucoup de joueurs ne verront jamais le jardin, et c'est lui qui donne son sens au reste. Hypothèse sans donnée, à surveiller dès les premiers tests : à quelle salle arrête-t-on ? Un accès à la fin pour ceux qui calent serait une réponse.
- **Tout cela est du dessin.** Aucun élément de la section 7 n'est gratuit. Montrer la priorité 1 à quelqu'un avant de lancer les décors.

## 10. Encore ouvert

Rien de bloquant : sans avis contraire d'Alban, on garde la proposition.

1. **Le pouvoir** : oublié de tous (proposé), ou propre à elle seule ?
2. **Le nom** : Bruine est provisoire. Il apparaît maintenant dans les phrases des salles.
3. **Après le jardin** : peut-on relever une plante derrière soi avant de sortir (section 6, « Limite ») ? À décider en voyant la scène.
4. **Ondée et Rosée** (section 1) : garde-t-on la dispute des deux sœurs ?
5. **Les phrases à l'écran** : provisoires en attendant les décors, ou définitives ?
