# Riskiness Movie Tracker Extension

Extension Chrome MV3 permettant de consulter et modifier Movie Tracker depuis le popup du navigateur.

## Fonctionnement

- lecture via `GET /movie-tracker/entries`
- création et modification via `POST /movie-tracker/entries`
- suppression via `POST /movie-tracker/entries` avec l'opération `remove`
- récupération des jetons CSRF depuis `/login` et `/movie-tracker`
- session partagée avec `riskiness.jtools.fr`
- URL issue des réglages Chrome, avec contrôle de l'onglet actif

## Architecture

Le popup suit une architecture SOLID légère :

```text
popup.js
└── src/
    ├── domain/          règles métier pures
    ├── application/     services et cas d'utilisation
    ├── infrastructure/  API Riskiness, stockage et onglets Chrome
    └── ui/              formulaire, liste, dialogues et contrôleur
```

Les dépendances suivent cette direction :

```text
UI -> Application -> Infrastructure
       |
       v
     Domain
```

`popup.js` est uniquement le point d'assemblage. Les vues ne font aucun appel réseau et les adaptateurs réseau ne connaissent pas le DOM.

## Installation locale

1. Ouvrir `chrome://extensions`.
2. Activer le mode développeur.
3. Cliquer sur `Charger l'extension non empaquetée`.
4. Sélectionner `EXTENSION WEB/movie_tracker`.

## Réglage de l'URL

Dans les réglages de l'extension, saisir l'URL de base du site :

`https://riskiness.jtools.fr`
