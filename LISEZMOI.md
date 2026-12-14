# Magot, version site

Ce dossier contient tout ce qu'il faut pour mettre Magot en ligne gratuitement sur GitHub Pages.

- `index.html` : l'application (recopiée automatiquement à chaque recompilation de l'installeur).
- `players.js` et `servers.js` : nombre de joueurs (Steam) et liste des serveurs EU (robrunwiki.net).
- `scripts/update-data.mjs` et `.github/workflows/update-data.yml` : GitHub les remet à jour toutes les 10 minutes.

## Mise en ligne (à faire une fois)

1. Créer un compte sur github.com.
2. Créer un dépôt public (par exemple `magot`) et y envoyer le contenu de ce dossier.
3. Dans le dépôt : Settings → Pages → Source « Deploy from a branch », branche `main`, dossier `/ (root)`.
4. Dans Settings → Actions → General → Workflow permissions : cocher « Read and write permissions ».
5. Le site sera à l'adresse `https://<ton-pseudo>.github.io/magot/`.

## À savoir

- Les repères, gains et réglages restent dans le navigateur de chaque visiteur (rien n'est partagé).
- Les cartes, photos et données de bâtiments viennent de MetaForge : demander leur accord avant de publier.
