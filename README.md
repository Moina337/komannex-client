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
- `src/app/core/repositories/` : repository mock actif et squelette du repository HTTP.
- `src/app/core/services/catalog.service.ts` : chargement unique, cache réactif, regroupements et état du catalogue.
- `src/app/core/config/search-aliases.ts` : alias modifiables pour la recherche locale.
- `src/app/shared/ui/` : composants réutilisables, dont `Breadcrumb`, `FilterChips` et `StateView`.
- `src/app/features/` : accueil, recherche et page générique de navigation hiérarchique.

## Ajouter des données locales

Ajouter un objet dans `DOCUMENTS` dans `src/app/core/data/mock-data.ts`. Chaque document porte ses propres informations d’examen, de série facultative et de matière. Les cartes et les niveaux de navigation sont regroupés à partir de ces documents ; aucune liste d’examens ou de matières n’est maintenue séparément.

Tous les documents du mock sont des exemples (`isSample: true`, `fileUrl: '#'`). Pour un PDF réel, fournir son URL dans `fileUrl`, indiquer éventuellement `sizeBytes`, puis mettre `isSample` à `false`.

## Brancher l’API

Le provider actif se trouve dans `src/app/app.config.ts` :

```ts
{ provide: ExamRepository, useClass: MockExamRepository }
```

Pour activer l’API, remplacer `MockExamRepository` par `ApiExamRepository`. Configurer la racine d’API dans `src/app/core/config/api.config.ts`. Le repository appelle `GET {API_BASE_URL}/documents`. L’URL et la sélection du repository sont les seuls points à adapter ; les composants utilisent `CatalogService`.

### Contrat JSON attendu

La réponse est un tableau JSON de documents :

```json
[
  {
    "id": "bac-d-svt-2025",
    "exam": {
      "id": "bac",
      "name": "Baccalauréat",
      "description": "Sujets du baccalauréat",
      "icon": "cap"
    },
    "track": {
      "id": "d",
      "name": "Série D"
    },
    "subject": {
      "id": "svt",
      "name": "SVT",
      "icon": "leaf"
    },
    "year": 2025,
    "fileUrl": "https://example.test/documents/bac-d-svt-2025.pdf",
    "sizeBytes": 1258291,
    "isSample": false
  }
]
```

`track`, `description`, `icon`, `sizeBytes` et `isSample` sont facultatifs selon les interfaces TypeScript. Pour un parcours sans série, omettre `track`. Le backend doit renvoyer les mêmes formes imbriquées pour chaque document.

## Recherche

La recherche est locale et instantanée sur le catalogue chargé en mémoire. Pour ajouter des abréviations, modifier `SEARCH_ALIASES` dans `src/app/core/config/search-aliases.ts`.
