# Saveurs du Maroc

Site vitrine du restaurant Saveurs du Maroc, à Nîmes : https://saveursdumaroc.online

Site statique (HTML, CSS, JS). Hébergé sur Vercel : chaque push sur `main` met le site en ligne.
Les pages HTML à la racine sont générées : on les modifie dans `src/`, puis on lance `node scripts/build.js` et on committe le résultat.

- Pages : `/` (accueil), `/carte`, `/reservation`, `/commander`, `/a-propos` (fichiers `index.html`, `carte.html`… ; Vercel les sert sans `.html`)
- `src/layout.html` : le haut de page commun (bandeau horaires / téléphone / Instagram / Uber Eats, barre de menu) et le pied de page
- `src/pages/*.html` : le contenu de chaque page ; la 1re ligne donne son titre, sa description et son adresse
- `assets/css/site.css`, `assets/js/site.js` : styles et scripts communs (textes FR/EN dans `T`)
- `assets/` : polices, logo, photos
- `robots.txt`, `sitemap.xml` : pour Google

## Liens
Dans `assets/js/site.js` : `INSTAGRAM`, `GOOGLE_REVIEWS`, et `UBER_EATS` (pour l'instant une recherche Uber Eats ;
mettre le lien exact de la boutique). Relancer ensuite `node scripts/build.js`.

## Modifier la carte
Les plats et les prix sont dans `assets/js/site.js` (`DISHES`, `MENU`, `FORMULAS`), identiques au menu imprimé et à la caisse.
Après une modification, lancer `node scripts/prerender.js` : le menu, les avis et les infos Google (JSON-LD)
sont réécrits en HTML dans les pages pour que Google, les aperçus de liens et les outils d'IA les voient.

## Caisse (démo)

La caisse est dans `caisse/index.html` et s'ouvre sur https://saveursdumaroc.online/caisse/ (non indexée par Google).
Codes de démo : patron `1234`, employé `0000` (à changer dans Réglages › Codes d'accès).
Les données sont gardées sur la tablette (la caisse marche sans Internet) et copiées dans Supabase dès qu'il y a du réseau.
Base : `supabase/migrations/20261207_caisse.sql`. Un compte Supabase n'a accès aux données que s'il est ajouté dans la table `members`.
Sur tablette : ouvrir la page puis « Ajouter à l'écran d'accueil » pour l'utiliser en plein écran.
