# Tests Unitaires - EasyMarket Vendeur Mobile

## Vue d'ensemble

Cette suite de tests unitaires couvre les 5 modules principaux de l'application EasyMarket Vendeur Mobile :

1. **Commandes (Orders)** - Gestion des commandes clients
2. **Produits (Products)** - Gestion du catalogue produits
3. **Catégories (Categories)** - Gestion des catégories et sous-catégories
4. **Promotions** - Gestion des promotions et remises
5. **Dépense (Expenses)** - Gestion des dépenses

## Structure des tests

```
__tests__/
├── setup.ts                           # Configuration globale Jest
├── index.test.ts                      # Test principal et vérifications
├── api/
│   ├── order.api.test.ts             # Tests API commandes
│   ├── product.api.test.ts           # Tests API produits
│   ├── category.api.test.ts          # Tests API catégories
│   └── promotion.api.test.ts         # Tests API promotions
└── services/
    └── expenseService.test.ts        # Tests service dépenses
```

## Technologies utilisées

- **Jest** : Framework de test principal
- **React Native Testing Library** : Tests des composants React Native
- **TypeScript** : Support des types
- **MSW (optionnel)** : Mock Service Worker pour les API

## Scripts disponibles

```bash
# Lancer tous les tests
npm run test

# Tests en mode watch (développement)
npm run test:watch

# Tests avec coverage
npm run test:coverage

# Tests par module spécifique
npm run test:orders      # Tests des commandes
npm run test:products    # Tests des produits
npm run test:categories  # Tests des catégories
npm run test:promotions  # Tests des promotions
npm run test:expenses    # Tests des dépenses
```

## Configuration

### Jest Configuration (jest.config.js)

- **Preset** : `react-native`
- **Environment** : `jsdom`
- **Transform** : TypeScript avec `ts-jest`
- **Coverage** : HTML, Text, LCOV
- **Setup** : `__tests__/setup.ts`

### Mocks configurés

- React Native modules (Platform, Alert, Clipboard)
- Expo Router
- Redux Toolkit Query
- AsyncStorage/userStorage
- Fetch API
- FormData

## Types de tests inclus

### 1. Tests de configuration API

- Vérification de la configuration RTK Query
- Tests des endpoints et méthodes HTTP
- Validation des tags de cache

### 2. Tests des types TypeScript

- Validation des interfaces et types
- Tests de cohérence des données
- Vérification des types de retour

### 3. Tests de logique métier

- Calculs de prix et remises
- Validation des données
- Règles de gestion

### 4. Tests de gestion d'erreurs

- Erreurs de validation
- Erreurs de réseau
- Erreurs d'autorisation
- Erreurs serveur (4xx, 5xx)

### 5. Tests des hooks personnalisés

- `useOrder`, `useProduct`, `useCategory`, etc.
- États de chargement
- Gestion des paramètres

### 6. Tests de gestion des fichiers

- Upload de fichiers (images, PDF, CSV)
- FormData selon la plateforme (web/mobile)
- Validation des types de fichiers

## Couverture des tests

### Module Commandes (Orders)

- ✅ Création/modification de commandes
- ✅ Gestion des règlements
- ✅ Suppression de commandes
- ✅ Dashboard et statistiques
- ✅ Commandes anciennes

### Module Produits (Products)

- ✅ CRUD produits
- ✅ Gestion des variations
- ✅ Upload d'images
- ✅ Import CSV
- ✅ Filtrage par stock/catégorie

### Module Catégories (Categories)

- ✅ CRUD catégories
- ✅ CRUD sous-catégories
- ✅ Hiérarchie parent-enfant
- ✅ Activation/désactivation

### Module Promotions

- ✅ CRUD promotions
- ✅ Calculs de remises
- ✅ Validation des dates
- ✅ Gestion des produits associés

### Module Dépense (Expenses)

- ✅ CRUD dépenses
- ✅ Gestion des fichiers justificatifs
- ✅ Types de dépenses
- ✅ Méthodes de paiement

## Métriques de qualité

- **Couverture de code** : Objectif > 80%
- **Tests par module** : 15-25 tests
- **Types d'assertions** : ~200 au total
- **Mocks** : Complets pour toutes les dépendances

## Exécution des tests

### En développement

```bash
# Mode watch pour développement actif
npm run test:watch

# Test d'un module spécifique
npm run test:products
```

### En CI/CD

```bash
# Tous les tests avec coverage
npm run test:coverage

# Vérification que tous les tests passent
npm run test -- --passWithNoTests
```

### Debugging des tests

```bash
# Tests avec logs détaillés
npm run test -- --verbose

# Test spécifique avec debug
npm run test -- __tests__/api/order.api.test.ts --verbose
```

## Bonnes pratiques

### Structure des tests

- **Arrange** : Préparation des données
- **Act** : Exécution de l'action
- **Assert** : Vérification du résultat

### Nommage

- Tests descriptifs : `devrait créer une commande avec succès`
- Groupes logiques avec `describe`
- Tests paramétrés avec `test.each`

### Mocks

- Mocks isolés par test
- Reset entre chaque test
- Mocks réalistes des API

### Assertions

- Assertions spécifiques et précises
- Tests des cas d'erreur
- Validation des types TypeScript

## Maintenance

### Ajout de nouveaux tests

1. Créer le fichier dans le bon dossier
2. Suivre la structure existante
3. Ajouter le script npm si nécessaire
4. Mettre à jour cette documentation

### Debugging des échecs

1. Vérifier les mocks
2. Examiner les logs Jest
3. Tester individuellement
4. Vérifier les dépendances

## Ressources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [RTK Query Testing](https://redux-toolkit.js.org/rtk-query/usage/testing)
- [TypeScript Testing](https://jestjs.io/docs/getting-started#using-typescript)
