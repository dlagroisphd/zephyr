ZÉPHYR — Installation V1
1. Créer un projet sur https://console.firebase.google.com/ et ajouter une application Web. Copier sa configuration dans config.js.
2. Authentication > Sign-in method : activer Email/Password. Dans Users, créer les deux comptes et copier leurs UID.
3. Firestore Database : créer la base en mode production. Dans Rules, coller firestore.rules en remplaçant UID_1 et UID_2 par les deux UID, puis publier. Ne pas utiliser de règles publiques.
4. Déposer tous les fichiers dans un dépôt GitHub, activer GitHub Pages (Settings > Pages > Deploy from a branch, main, root). Ne jamais déposer les mots de passe dans le dépôt. La configuration Web Firebase n'est pas un secret; les règles protègent les données.
5. Ouvrir l'URL HTTPS obtenue, se connecter avec chacun des comptes et vérifier qu'un accident test apparaît sur les deux appareils. Supprimer ensuite le test.
6. Android Chrome : menu > Ajouter à l'écran d'accueil / Installer. iPhone Safari : Partager > Sur l'écran d'accueil.
Cette V1 nécessite Internet; elle n'est pas conçue pour l'enregistrement hors connexion. L'heure de découverte utilise l'horloge locale du téléphone. Aucun hébergement ni test réel Firebase n'a été effectué.
