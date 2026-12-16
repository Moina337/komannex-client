# KOMANNEX — Angular 19 (standalone)

Catalogue gratuit de sujets PDF d’examens aux Comores, consultables et téléchargeables sans compte.

## Lancer le projet

Prérequis : Node.js 20+.

```bash
npm install
npm start
npm run build
```

Le serveur Angular de développement relaie `/api` vers `http://localhost:8080` via `proxy.conf.json`. L’API doit donc
être lancée sur le port 8080. En production, configurez le serveur web pour servir l’API sous la même origine et le
même préfixe `/api` que le site ; l’application utilise des URL relatives dans les deux environnements.

## Administration

L’interface d’administration est accessible à `/admin/login` et est réservée à l’administrateur configuré par
l’API. Une fois connecté, `/admin` permet de gérer les documents et `/admin/documents/nouveau` d’ajouter un sujet.
La session est portée par les cookies HttpOnly de l’API ; aucun jeton ni mot de passe n’est conservé dans le stockage
du navigateur. En mode démonstration (`useMockData: true`), l’administration est désactivée.

Le code d’administration est chargé à la demande. Pour un déploiement, conservez le backend et le frontend sur la
même origine afin que les cookies de session et la protection CSRF fonctionnent correctement.

## Architecture

- `src/app/core/models/` : contrat générique `Exam`, `Track`, `Subject` et `PdfDocument`.
- `src/app/core/data/mock-data.ts` : catalogue local de démonstration ; les examens, séries, matières et années sont déduits des documents.
- `src/app/core/repositories/` : repository API actif et repository mock sélectionnable par environnement.
- `src/app/core/services/catalog.service.ts` : chargement unique, cache réactif, regroupements et état du catalogue.
- `src/app/core/config/search-aliases.ts` : alias modifiables pour la recherche locale.
- `src/app/shared/ui/` : composants réutilisables, dont `Breadcrumb`, `FilterChips` et `StateView`.
- `src/app/features/` : accueil, recherche et page générique de navigation hiérarchique.
- `src/app/admin/` : interface d’administration chargée en lazy loading, authentification, liste et création.
- `src/app/layouts/` : mises en page publique et administration.

## Données locales ou API

L’API est utilisée par défaut. Pour activer les données de démonstration en développement, passer `useMockData` à `true` dans `src/environments/environment.development.ts`. L’avis sur les exemples s’active automatiquement avec ce réglage. Ajouter ou modifier les documents locaux dans `src/app/core/data/mock-data.ts`.

L’API publique appelle `GET {apiBaseUrl}/documents`, où `apiBaseUrl` vaut `/api` en développement et en production.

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
