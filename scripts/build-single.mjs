// Regroupe le bundle de dist/ en une seule page HTML autonome (dist/racines.html),
// pour partager une version jouable par simple lien. À lancer après `vite build`.
import { readFileSync, writeFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const read = (href) => readFileSync(new URL(`.${href}`, dist), 'utf8');

// Description lue par la recherche d'artefacts de claude.ai.
const searchMeta =
  `<meta name="claude:search" content="Racines, jeu de puzzle-plateforme 2D sur grille. On guide Bruine, une petite lutine sans saut, dans des ruines asséchées, en relevant et en refermant des plantes qui boivent l'eau des pierres. 100 salles en 18 chapitres, jouables au clavier ou à la souris, avec un panneau de test et un solveur. Fond sombre, pierres vertes et ambrées." />`;

const html = readFileSync(new URL('index.html', dist), 'utf8')
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
    (_, src) =>
      `<script type="module">${read(src).replace(/<\/script/gi, '<\\/script')}</script>`
  )
  .replace(
    /<link rel="stylesheet"[^>]*href="(\/[^"]+)"[^>]*>/g,
    (_, href) => `<style>${read(href)}</style>`
  )
  .replace('</title>', () => `</title>\n    ${searchMeta}`);

if (/(src|href)="\/assets\//.test(html)) {
  throw new Error('Des fichiers du bundle ne sont pas intégrés à la page.');
}
writeFileSync(new URL('racines.html', dist), html);
console.log(`dist/racines.html : ${Math.round(html.length / 1024)} Ko`);
