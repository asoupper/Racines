# Direction de Racines

[Tableau de bord](README.md) · [Parcours de vérification](VALIDATION.md)

## Image

La référence validée est **racines-image de reference.webp**. Elle montre Bruine à gauche face à un pont végétal, un soleil pêche, des falaises sombres à rebords dorés et une porte ornée de deux rameaux. La consulter pour les proportions, les valeurs, les ombres et la matière. Si elle manque au fil courant, demander la référence avant de promettre une correspondance exacte.

- Papier découpé en strates, grain perceptible, ombres de contact et ombres portées, lumières chaudes. Conserver la silhouette continue de la roche malgré la grille.
- Graines petites, recroquevillées et sans feuille. Tiges souples et feuilles effilées. Les ronces forment des arceaux entrelacés brun rouille avec des pointes sur les deux bords.
- Distinguer passage, obstacle, ressource et danger à la taille de jeu. Les glyphes relient visuellement les petits interrupteurs aux portes. Éviter les câbles permanents et les cadenas flottants.
- Le rappel ne doit pas recolorer les falaises. Garder visibles les changements réels de réserve et d’état des mécanismes.

## Bruine

Lutine du désert à silhouette élancée, de profil, pieds nus, longue tresse sombre, tunique rouge, foulard doré et calebasse ocre. Conserver la finesse des appuis. Les pans du foulard suivent le mouvement avec retard, se soulèvent en chute et retombent pendant l’invocation.

Repères de la [PR 17](https://github.com/asoupper/Racines/pull/17) pour le mode papier, hors réduction des mouvements.

| Moment | Durée |
| --- | --- |
| Pas en marche continue | 265 ms |
| Mise en position sur un genou | 400 ms en pousse, 480 ms au rappel |
| Pause avant le départ de l’eau | 290 ms |
| Trajet du premier filet | 390 ms |
| Premier changement de la plante depuis le début du geste | 1 080 ms en pousse, 1 160 ms au rappel |
| Segments suivants en maintien | 200 ms par segment |
| Main au cœur après le rappel | 620 ms de remontée, 850 ms de maintien, 480 ms de détente |

Le personnage reste dans la largeur d’une case pendant le pouvoir. Le filet lumineux peut en sortir. La plante attend l’arrivée de l’eau. La chute et les interruptions doivent rester prioritaires.

## Son

Intention artistique — partir du souffle discret d’un désert vide, puis enrichir le paysage avec le retour de l’eau, de la végétation et des insectes. Faire évoluer les thèmes avec douceur. Écouter le premier tableau au casque pour détecter un vent trop fort. Le réglage du volume doit rester accessible depuis le jeu.

## Récit

Bruine découvre trois gouttes sous ses pieds. Les premières feuilles lui rappellent celles de sa calebasse et la poussent à chercher le jardin d’avant. Préserver la relation entre le jardin, le village et Giboulée. Consulter [les textes et l’épilogue](../src/story.ts) avant de retoucher une phrase. Le récit donne un sens au voyage. Le didacticiel et les indices expliquent les actions.
