# Saveurs du Maroc

Site vitrine du restaurant Saveurs du Maroc, à Nîmes : https://saveursdumaroc.online

Site statique (HTML, CSS, JS), sans étape de build. Hébergé sur Vercel : chaque push sur `main` met le site en ligne.

- `index.html` : la page
- `assets/` : polices, logo, photos
- `robots.txt`, `sitemap.xml` : pour Google

## Modifier la carte
Les plats et les prix sont dans `index.html` (`DISHES`, `MENU`, `FORMULAS`), identiques au menu imprimé et à la caisse.
Après une modification, lancer `node scripts/prerender.js` : le menu, les avis et les infos Google (JSON-LD)
sont réécrits en HTML dans la page pour que Google, les aperçus de liens et les outils d'IA les voient.

## Caisse (démo)

La caisse est dans `caisse/index.html` et s'ouvre sur https://saveursdumaroc.online/caisse/ (non indexée par Google).
Codes de démo : patron `1234`, employé `0000` (à changer dans Réglages › Codes d'accès).
Les données restent pour l'instant dans le navigateur de la tablette ; `supabase/schema.sql` prépare la future base en ligne.
Sur tablette : ouvrir la page puis « Ajouter à l'écran d'accueil » pour l'utiliser en plein écran.
