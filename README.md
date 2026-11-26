# Shoot Your Moment — site vitrine

Site statique (HTML/CSS/JS, sans build), prêt à déposer chez n'importe quel hébergeur statique (Netlify, Cloudflare Pages, GitHub Pages, OVH…).

## Structure
- `index.html` : accueil + pages Sport / Événements / Mariages / Portraits (navigation par ancres `#sport`, `#mariages`…)
- `mentions-legales.html` : mentions légales et RGPD
- `assets/img/` : photos (WebP)
- `assets/css/style.css`, `assets/js/main.js`, `assets/fonts/` (polices hébergées localement, pas de Google Fonts)

## À remplacer avant la mise en ligne
1. **Photos provisoires** : `assets/img/*-provisoire-*.webp` (5 par galerie Événements, Mariages et Portraits). Remplacer les fichiers et mettre à jour les légendes, le `alt` et les attributs `width`/`height` dans `index.html`.
2. **Coordonnées fictives** : `contact@shootyourmoment.fr`, `06 12 34 56 78` et `@shootyourmoment` dans `index.html` (bloc Contact et JSON-LD dans le `<head>`) et dans `mentions-legales.html`.
3. **Mentions légales** : adresse, SIRET et hébergeur (passages surlignés).
4. **Formulaire** : créer un formulaire sur https://formspree.io (gratuit jusqu'à 50 envois/mois) et remplacer `VOTRE_ID` dans l'attribut `action` du formulaire. Tant que ce n'est pas fait, le bouton affiche un message « formulaire de démonstration ».
5. **Domaine** : remplacer `https://www.shootyourmoment.fr` dans `index.html`, `robots.txt` et `sitemap.xml`.
6. **Indexation Google** : supprimer `<meta name="robots" content="noindex">` dans `index.html` le jour du lancement.

## Motion design
Tout est dans `assets/css/motion.css` et `assets/js/motion.js`, sans bibliothèque externe : intro « obturateur » (une fois par visite), viseur avec timecode et mise au point qui suit la souris, titres révélés lettre à lettre, bandeau et pellicule qui réagissent au scroll, transition « rideau » entre les pages, curseur viseur, flash à l'agrandissement d'une photo, grain argentique.
Tout est désactivé automatiquement si le visiteur a demandé à réduire les animations dans son système. Pour couper l'intro, supprimer le bloc `<div class="intro">` dans `index.html`.

## Ajouter une photo dans une galerie
Copier un bloc `<figure class="photo-card">…</figure>` dans la `photo-grid` de la section voulue. La visionneuse (précédente/suivante, flèches du clavier) la prend en compte automatiquement.
