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
Les données sont gardées sur la tablette (la caisse marche sans Internet) et copiées dans Supabase dès qu'il y a du réseau.
Base : `supabase/migrations/20261207_caisse.sql`. Un compte Supabase n'a accès aux données que s'il est ajouté dans la table `members`.
Sur tablette : ouvrir la page puis « Ajouter à l'écran d'accueil » pour l'utiliser en plein écran.
