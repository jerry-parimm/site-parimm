# Site PARIMM (parimm.com)

- Site statique (pages HTML). La branche `main` est la version en ligne. Chez o2switch, le site est dans le dossier
  `~/site/parimmj` (copie Git de ce dépôt, mise en place par Alain) ; le CRM y récupère `main` chaque minute (git pull),
  la tâche Cron d'Alain reste en secours. Ne jamais modifier les fichiers directement sur le serveur.
- Chaque modification va sur `main` sans redemander, après avoir vérifié les pages.
- Les annonces (nos-biens) et le formulaire de contact viennent du CRM (crm.parimm.com/api/public/site/…).
- Alain (société Advensoft) s'occupe d'o2switch (cPanel, Terminal, tâches Cron) : toujours l'appeler « Alain ».
- Jerry, propriétaire de l'agence, n'est pas développeur : répondre en français simple, sans jargon.
- Ne jamais mettre de données clients ni de mot de passe dans le dépôt.
- Plus d'aperçu (artefact) à republier : le site se met à jour tout seul en ligne (demande de Jerry, 11/12).
- Pages légales : une seule page `/infos-legales/` à onglets (mentions légales, confidentialité, CGU) ; les anciennes adresses
  redirigent vers le bon onglet (`.htaccess` + petites pages de renvoi). Pied de page : « Infos légales » + Instagram + TikTok.
- Favicons (18/12) : dessin du logo (P + maison) sans fond, 8 % de marge : favicon.ico (16/32/48), favicon-96x96.png, favicon.svg (tracé, bleu plus clair en mode sombre), apple-touch-icon.png 180 (logo blanc sur bleu #305499), web-app-manifest-192x192.png et 512 (site.webmanifest). Mêmes fichiers dans le CRM (public/).
