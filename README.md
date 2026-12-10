# TaskFlow — Smart Task Manager

TaskFlow est une application web responsive de gestion des tâches du quotidien, construite avec HTML5, CSS3 et JavaScript Vanilla. Les données sont stockées localement dans le navigateur.

## Fonctionnalités

- CRUD complet : création, modification, suppression et changement de statut.
- Catégories Personnel, Travail, Études et Projets.
- Priorités basse, normale et haute.
- Recherche instantanée, filtres combinables et tris.
- Tableau de bord avec totaux, tâches terminées, en attente, en retard et progression.
- Thèmes clair et sombre persistants.
- Export JSON et import JSON validé.
- Interface clavier accessible, modales natives et notifications.
- Persistance locale et gestion des erreurs de stockage.

## Architecture

```text
css/
  style.css         Fondations, variables de thème et mise en page
  components.css    Composants visuels
  responsive.css    Adaptations tablette et mobile
js/
  app.js            Orchestration de l'application
  modules/
    taskManager.js  Opérations métier sur les tâches
    storage.js      localStorage et import/export
    filters.js      Recherche, filtres et tris
    dashboard.js    Calcul des statistiques
    ui.js           Rendu DOM sécurisé
  utils/
    validators.js   Validation des données
    dateUtils.js    Utilitaires de dates
tests/
  taskManager.test.js
  storage.test.js
  validators.test.js
```

La logique métier est indépendante du DOM autant que possible. Les modules UI utilisent `textContent` et `createElement` pour les données utilisateur afin d'éviter les injections XSS.

## Prérequis

- Node.js 20 ou supérieur
- npm
- Git

## Installation

```powers
npm install
npm run dev
```

Le serveur Vite affiche généralement l'adresse `http://localhost:5173`.

## Commandes

```powers
npm run dev
npm run build
npm run preview
npm test
npm run test:watch
```

## Tests

Vitest couvre notamment :

- création, modification, suppression et changement de statut ;
- filtres, tris et statistiques ;
- validation des entrées et dates ;
- sauvegarde/restauration localStorage ;
- rejet des données locales ou importées invalides.

## Import et export

La commande **Exporter JSON** télécharge les tâches courantes.

L'import accepte un tableau JSON contenant des tâches au format valide. Les fichiers sont limités à 5 Mo et à 10 000 tâches. Toute donnée invalide est rejetée sans écraser les données existantes.

## GitHub Pages

La configuration Vite utilise actuellement :

```js
base: '/taskflow/'
```

Cette valeur convient si le dépôt GitHub s'appelle `taskflow`. Si le dépôt porte un autre nom, remplacez-la par `/<nom-du-repository>/`.

Le workflow `.github/workflows/deploy.yml` installe les dépendances, exécute les tests, construit le projet et publie `dist/` avec les actions officielles GitHub Pages.

Dans les paramètres du dépôt GitHub :

1. Ouvrez **Settings** puis **Pages**.
2. Sélectionnez **GitHub Actions** comme source.
3. Poussez la branche `main` après configuration du remote.
4. Lancez ou attendez le workflow **Deploy TaskFlow to GitHub Pages**.

## Sécurité des données

- Pas de backend ni de données transmises à un serveur.
- Les tâches restent dans le navigateur.
- Exportez régulièrement vos données avant de changer de navigateur ou d'effacer le stockage.
- Un fichier JSON externe peut remplacer les tâches locales après une validation réussie.
