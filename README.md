# KOMANNEX — Angular 19 (standalone)

Catalogue gratuit de sujets PDF d’examens aux Comores, consultables et téléchargeables sans compte.

## Lancer le projet

Prérequis : Node.js 20+.

```bash
npm install
npm start
npm run build
```

## Architecture

- `src/app/core/models/` : contrat générique `Exam`, `Track`, `Subject` et `PdfDocument`.
- `src/app/core/data/mock-data.ts` : catalogue local de démonstration ; les examens, séries, matières et années sont déduits des documents.
- `src/app/core/repositories/` : repository API actif et repository mock sélectionnable par environnement.
- `src/app/core/services/catalog.service.ts` : chargement unique, cache réactif, regroupements et état du catalogue.
- `src/app/core/config/search-aliases.ts` : alias modifiables pour la recherche locale.
- `src/app/shared/ui/` : composants réutilisables, dont `Breadcrumb`, `FilterChips` et `StateView`.
- `src/app/features/` : accueil, recherche et page générique de navigation hiérarchique.

## Données locales ou API

L’API est utilisée par défaut. Pour activer les données de démonstration en développement, passer `useMockData` à `true` dans `src/environments/environment.development.ts`. L’avis sur les exemples s’active automatiquement avec ce réglage. Ajouter ou modifier les documents locaux dans `src/app/core/data/mock-data.ts`.

Les URL de l’API sont définies par environnement : `http://localhost:8080/api` en développement et `https://api.example.com/api` comme placeholder de production. Remplacer le placeholder dans `src/environments/environment.ts` avant le déploiement. Le repository appelle `GET {apiBaseUrl}/documents`.

### Contrat JSON attendu

La réponse est un tableau JSON de documents. `track`, `sizeBytes`, `description` et `icon` peuvent être absents :

```json
[
  {
    "id": "bac-d-svt-2025",
    "exam": {
      "id": "bac",
      "name": "Baccalauréat",
      "description": "Sujets du baccalauréat",
      "icon": "cap",
      "order": 2
    },
    "track": {
      "id": "d",
      "name": "Série D",
      "order": 4
    },
    "subject": {
      "id": "svt",
      "name": "SVT",
      "icon": "leaf",
      "order": 6
    },
    "year": 2025,
    "session": "NORMALE",
    "fileUrl": "https://example.test/files/bac-d-svt-2025.pdf",
    "downloadUrl": "https://example.test/files/bac-d-svt-2025.pdf?download=true",
    "sizeBytes": 1258291,
    "addedAt": "2026-12-16T09:30:00Z"
  }
]
```

`session` vaut `NORMALE` ou `RATTRAPAGE`. Pour un parcours sans série, omettre `track`. Les identifiants sont des slugs ; chaque ordre est un nombre.

## Recherche

La recherche est locale et instantanée sur le catalogue chargé en mémoire. Pour ajouter des abréviations, modifier `SEARCH_ALIASES` dans `src/app/core/config/search-aliases.ts`.
