# Site PARIMM (parimm.com)

- Site statique (pages HTML). La branche `main` est la version en ligne. Chez o2switch, le site est dans le dossier
  `~/site/parimmj` (copie Git de ce dépôt, mise en place par Alain) ; le CRM y récupère `main` chaque minute (git pull),
  la tâche Cron d'Alain reste en secours. Ne jamais modifier les fichiers directement sur le serveur.
- Chaque modification va sur `main` sans redemander, après avoir vérifié les pages.
- Les annonces (nos-biens) et le formulaire de contact viennent du CRM (crm.parimm.com/api/public/site/…).
- Alain (société Advensoft) s'occupe d'o2switch (cPanel, Terminal, tâches Cron) : toujours l'appeler « Alain ».
- Jerry, propriétaire de l'agence, n'est pas développeur : répondre en français simple, sans jargon.
- Ne jamais mettre de données clients ni de mot de passe dans le dépôt.
- **Aperçu du site pour Jerry** : après chaque modification du site (ou des scripts du CRM qu'il affiche : annonces, contact,
  estimation), reconstruire et republier l'artefact https://claude.ai/artifact/EjvtTEjLyUgQXecYWgjFEM sans redemander :
  `python3 crm-parimm/scripts/apercu-site/build.py site-parimm <dossier>` puis publication avec l'URL (champ `url`),
  la page `index.html` et les autres fichiers du dossier (liste JSON affichée par le script). Annonces fictives, rien n'est envoyé.
