# La dernière fontaine — L’eau, les graines et le pouvoir de Bruine

[Plan de production](README.md) · [Scénario d’origine](SCENARIO.md)

## Ce qui est fixé pour les cinématiques

Une graine se découvre en gros plan, nichée dans une anfractuosité. En plan large, elle est **invisible**, y compris après la rétraction. La tige émerge exactement de la fissure montrée en gros plan et s’y résorbe. Repérer ce point sur le décor avant d’animer la plante. Cette consigne ne change pas la visibilité des graines dans les tableaux jouables.

Conserver le papier découpé, le grain et les ombres, la silhouette élancée de Bruine, sa tresse sombre et son foulard doré. Prendre pour référence visuelle privée « racines-image de reference.webp ». Privilégier des feuilles effilées, nervurées, qui se déplient successivement. Le filet d’eau atteint la plante avant sa transformation.

## Ce que fait déjà le jeu

Dans [les règles](../../src/engine/rules.ts), Bruine agit à proximité de la graine ou de la pointe d’une plante déployée. La portée ordinaire est de deux cases, diagonales comprises. Un conduit peut remplacer la graine comme point de contact. Certaines plantes sont jumelées.

La réserve appartient à une **zone**. Chaque segment mobilise une goutte de la zone qu’il traverse. Une salle peut réunir plusieurs zones indépendantes. Les pierres d’eau mobiles modifient la capacité locale. Une plante déjà déployée à l’arrivée occupe une partie de la réserve. Ce que le joueur voit dans une salle ne mesure donc pas le contenu de la calebasse.

## Six lois proposées pour le récit

Ces explications restent à valider. Elles ne demandent aucun changement de règle.

| Loi | Conséquence pour le récit |
|---|---|
| Conservation | La magie déplace l’eau. Elle ne peut ni la créer ni la détruire. |
| Dormance | Chaque roche peut conserver une quantité différente d’eau pendant des siècles. |
| Appel du vivant | Une graine attire faiblement l’eau. Bruine perçoit cette tension à proximité, même les yeux fermés. |
| Lien | Bruine guide l’eau entre la roche et le vivant. Elle ne sait pas la verser directement dans un récipient. |
| Réversibilité | La rétraction rend l’eau à la roche concernée. La graine retourne au repos. |
| Mémoire | Les plantes façonnées par les anciens retrouvent les trajets inscrits dans la pierre. Les conduits prolongent cette connexion. |

### Comment viser une graine invisible ?

Bruine ressent une traction dans l’eau. En se concentrant, elle distingue plusieurs appels et peut en suivre un. Quand la tige grandit, elle retrouve cette sensation au bout de la pousse. Un seul pouvoir suffit ainsi à expliquer la perception et le geste.

> Bruine ferma les yeux. Elle sentait les dernières gouttes d’eau emprisonnées dans la pierre. Mais cette fois, quelque chose attirait l’eau à soi.
>
> — Tu as soif, toi aussi ?
>
> Et pour la première fois de sa vie, elle laissa l’eau suivre son chemin.

En plan large, garder le regard sur la main et le trajet lumineux. Couper au gros plan sur la fissure au moment où l’eau l’atteint. Revenir au plan large lorsque la tige en sort.

### Pourquoi y a-t-il plus d’eau dans certaines salles ?

| État proposé | Où se trouve l’eau ? | Qui peut l’utiliser ? |
|---|---|---|
| Libre | Rivière, fontaine, bassin ou calebasse | Les habitants peuvent la recueillir. |
| Dormante | Pores et fissures de la roche | Bruine peut la guider vers une plante. |
| Captive | Racines et constructions végétales entretenues par la magie | Elle reste mobilisée jusqu’au rappel. |

Une zone peut contenir cinq gouttes alors que la précédente n’en contenait que trois. Si deux sont déjà engagées dans une tige, il en reste trois disponibles. Cet exemple illustre le calcul, sans attribuer ces valeurs à un tableau précis.

L’abondance près des hauteurs doit éveiller un soupçon. Les réserves peuvent varier librement selon l’énigme. Aucune croissance régulière de salle en salle n’est requise.

> Au village, il fallait attendre une journée entière pour recueillir quelques gouttes. Ici, la montagne en était pleine.

### Pourquoi ne pas remplir les calebasses sur place ?

**Insert possible dans l’introduction.** Bruine pose une calebasse vide sur la pierre. Les gouttes frémissent. Rien ne tombe dans le récipient. Une pousse apparaît tout près.

> — Elle a encore soif ?
>
> — Nous aussi…

Réunir cet essai et la première germination en une seule scène si l’insert est retenu. Une fontaine permet de libérer l’eau de la roche pour les habitants. Bruine doit donc remonter le réseau jusqu’à la cause de l’interruption.

### Pourquoi les plantes forment-elles des ponts ?

> Les anciens avaient appris aux plantes à construire des ponts, des escaliers et des portes. Les hommes avaient disparu. Les plantes, elles, n’avaient pas oublié.

La mémoire des constructions donne un sens aux trajectoires prédéfinies. Montrer une ancienne empreinte dans la pierre sans tracer la solution d’une énigme.

## Points de continuité à trancher

- **Dernière réserve.** Préciser dans une prochaine révision que l’arbre détourne le dernier canal qui alimentait le village. Les réserves locales des roches existent toujours.
- **Premier rappel.** La lumière parcourt les gravures et révèle le chemin. Le bassin reste sec. Le rappel d’une petite pousse restitue seulement sa réserve locale. La phrase de l’acte I suggérant que chaque rappel réalimente la vallée est à revoir.
- **Dernier rappel.** Il faut montrer pourquoi la distribution reprend. Une piste serait de voir la racine du grand arbre libérer la dérivation de Rosée. L’eau peut alors redescendre et la fontaine la rendre accessible. Établir que les anciennes ne pouvaient maintenir qu’un débit réduit tant que l’arbre accaparait le reste.
- **Dernière pousse.** Les constructions magiques retiennent l’eau et suivent un tracé. La graine plantée en terre humide germe librement, sans intervention de Bruine. Décider si la magie entretenait seulement le grand arbre ou si elle l’avait transformé. La première explication rend sa germination naturelle plus claire.
