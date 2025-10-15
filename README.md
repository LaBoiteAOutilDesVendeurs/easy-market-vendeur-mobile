# Easy Market Vendeur Mobile

## 📖 Table des matières
- [📱 Vue d'ensemble](#-vue-densemble)
- [🔧 Configuration et installation](#-configuration-et-installation)
- [ Démarrage rapide](#-démarrage-rapide)
- [🏗️ Architecture](#️-architecture)
- [ Technologies utilisées](#-technologies-utilisées)
- [📋 Fonctionnalités](#-fonctionnalités)
- [🌍 Environnements](#-environnements)
- [📱 Configuration des plateformes](#-configuration-des-plateformes)
- [🔌 API et services](#-api-et-services)
- [🎨 Thème et design](#-thème-et-design)
- [📊 Gestion d'état](#-gestion-détat)
- [🔐 Sécurité](#-sécurité)
- [📱 Fonctionnalités avancées](#-fonctionnalités-avancées)
- [📤 Import/Export](#-importexport-de-données)
- [🧪 Tests](#-tests)
- [📦 Build et déploiement](#-build-et-déploiement)
- [🔧 Dépannage](#-dépannage)
- [🐛 Débogage](#-débogage)
- [📚 Ressources et documentation](#-ressources-et-documentation)
- [🤝 Contribution](#-contribution)
- [📞 Support](#-support)

## 📱 Vue d'ensemble

Easy Market Vendeur Mobile est une application React Native développée avec Expo Router pour la gestion complète d'un commerce multi-vendeurs. L'application permet aux vendeurs de gérer leurs produits, commandes, dépenses, promotions et d'analyser leurs performances commerciales.

## 🔧 Configuration et installation

### Prérequis
- Node.js (version 18 ou supérieure)
- npm ou yarn
- Expo CLI
- Android Studio (pour Android)
- Xcode (pour iOS, macOS uniquement)
- Expo Go (pour emulation)

### Installation

1. **Cloner le repository**
```bash
git clone https://github.com/VolkenoMakers/easy-market-vendeur-mobile.git
cd easy-market-vendeur-mobile
```

2. **Installer les dépendances**
```bash
yarn install
# ou
npm install
```

3. **Configuration des variables d'environnement**
Créer un fichier `.env` à la racine du projet :
```env
API_URL=https://dev-api.easymarket.com
ENV=development
```

4. **Lancer l'application**
```bash
# Démarrer Expo
yarn start
# ou
npm start

# Lancer sur Android
yarn android
# ou
npm run android

# Lancer sur iOS
yarn ios
# ou
npm run ios
```

##  Démarrage rapide

### 1. Installation
```bash
git clone https://github.com/VolkenoMakers/easy-market-vendeur-mobile.git
cd easy-market-vendeur-mobile
yarn install
```

### 2. Configuration
Créer le fichier `.env` :
```env
API_URL=https://dev-api.easymarket.com
ENV=development
```

### 3. Lancement
```bash
yarn start
```
Scannez le QR code avec Expo Go sur votre téléphone.

### 🎯 Objectifs
- **Gestion complète** des commandes et produits
- **Analyse en temps réel** des performances
- **Multi-vendeurs** avec gestion des permissions
- **Interface intuitive** optimisée mobile et tablette
- **Synchronisation** cloud avec sauvegarde automatique

## 🏗️ Architecture du projet

### Structure des dossiers

```
easy-market-vendeur-mobile/
├── app/                          # Navigation et écrans (Expo Router)
│   ├── (auth)/                   # Authentification
│   ├── (tabs)/                   # Onglets principaux
│   │   ├── (orders)/             # Gestion des commandes
│   │   ├── (products)/           # Gestion des produits
│   │   ├── (categories)/         # Gestion des catégories
│   │   └── (modules)/            # Modules additionnels
│   └── (profile)/                # Profil utilisateur
├── components/                   # Composants réutilisables
├── services/                     # Services métier
├── stores/                       # Stores Zustand
├── redux/                        # Gestion d'état Redux
│   └── slices/                   # Slices Redux
├── utils/                        # Utilitaires et helpers
│   ├── api/                      # Services API
│   ├── hooks/                    # Hooks personnalisés
│   └── bluetooth/                # Services Bluetooth
├── theme/                        # Configuration du thème
├── constants/                    # Constantes de l'application
├── types.ts                      # Types TypeScript
├── assets/                       # Ressources statiques
└── shared/                       # Composants partagés
```

##  Technologies utilisées

### Core
- **React Native** (0.79.5) - Framework mobile
- **Expo** (53.0.19) - Plateforme de développement
- **Expo Router** - Navigation basée sur les fichiers
- **TypeScript** - Typage statique

### Gestion d'état
- **Redux Toolkit** - Gestion d'état global
- **Zustand** - Gestion d'état local
- **React Redux** - Intégration Redux

### UI/UX
- **React Native Elements** (@rneui) - Composants UI
- **React Native Vector Icons** - Icônes
- **React Native Gesture Handler** - Gestes
- **React Native Reanimated** - Animations
- **Bottom Sheet Modal** - Modales glissantes

### Navigation
- **Expo Router** - Navigation basée sur les fichiers
- **React Navigation** - Navigation native

### API et données
- **RTK Query** - Gestion des requêtes API
- **Axios** - Client HTTP
- **AsyncStorage** - Stockage local

### Fonctionnalités avancées
- **Expo Camera** - Accès à la caméra
- **Expo Image Picker** - Sélection d'images
- **Expo Notifications** - Notifications push
- **React Native Chart Kit** - Graphiques
- **React Native WebView** - Affichage web
- **React Native Ble Plx** - Bluetooth Low Energy

## 📋 Fonctionnalités principales

### 🔐 Authentification
- **Connexion** (`/(auth)/login.tsx`)
- **Mot de passe oublié** (`/(auth)/forget-password.tsx`)
- **Réinitialisation du mot de passe** (`/(auth)/reset-password.tsx`)
- Gestion des tokens JWT
- Persistance de session

### 🏠 Tableau de bord (Accueil)
- **Vue d'ensemble des performances** (`/(tabs)/home.tsx`)
- Statistiques en temps réel
- Graphiques de chiffre d'affaires
- Filtres par période (jour, semaine, mois, année)
- Dernières commandes
- Top produits vendus
- Analyse par canal d'acquisition

### 📦 Gestion des commandes
- **Liste des commandes** (`/(tabs)/(orders)/index.tsx`)
- **Ajout de commande** (`/(tabs)/(orders)/add-order.tsx`)
- **Détail de commande** (`/(tabs)/(orders)/detail-order.tsx`)
- **Mise à jour de commande** (`/(tabs)/(orders)/update-order.tsx`)
- **Ajout d'informations client** (`/(tabs)/(orders)/add-infos-client.tsx`)
- **Choix du mode de paiement** (`/(tabs)/(orders)/choice-payment-method.tsx`)
- **Sélection de contact** (`/(tabs)/(orders)/choice-contact.tsx`)

#### Statuts des commandes
- `NOUVELLE_COMMANDE` - Commande créée
- `EN_COURS_DE_TRAITEMENT` - En cours de traitement
- `EN_COURS_DE_LIVRAISON` - En cours de livraison
- `LIVRE` - Livrée
- `ANNULE` - Annulée

#### Modes de paiement
| Méthode | Description | Région |
|---------|-------------|---------|
| Orange Money | Mobile money Orange | Sénégal |
| Wave | Mobile money Wave | Sénégal |
| Espèces | Paiement en espèces | Toutes |
| Virement bancaire | Transfert bancaire | Toutes |
| Stripe | Paiement en ligne | International |
| Payoneer | Paiement international | International |
| PayPal | Paiement en ligne | International |
| Chèque | Paiement par chèque | Toutes |
| Money Flooz | Mobile money | Togo |
| TMoney | Mobile money | Togo |
| PayGate | Passerelle de paiement | Afrique |
| PayTech | Passerelle de paiement | Afrique |

### 🛍️ Gestion des produits
- **Liste des produits** (`/(tabs)/(products)/index.tsx`)
- **Ajout de produit** (`/(tabs)/(products)/add-product.tsx`)
- **Détail de produit** (`/(tabs)/(products)/detail-product.tsx`)
- **Mise à jour de produit** (`/(tabs)/(products)/update-product.tsx`)

#### Types de produits
- `taille_unique` - Produit avec une seule taille
- `taille_variable` - Produit avec plusieurs tailles
- `taille_unique_avec_couleur` - Produit avec une taille et plusieurs couleurs

#### Gestion des variations
- Tailles et couleurs
- Stock par variation
- Seuils d'alerte
- Images par variation

### 📂 Gestion des catégories
- **Liste des catégories** (`/(tabs)/(categories)/`)
- **Ajout de catégorie** (`/(tabs)/(categories)/add-category.tsx`)
- **Ajout de sous-catégorie** (`/(tabs)/(categories)/add-sub-category.tsx`)
- **Détail de catégorie** (`/(tabs)/(categories)/detail-category.tsx`)
- **Mise à jour** (`/(tabs)/(categories)/update-category.tsx`)

### 🧾 Modules additionnels
- **Gestion des dépenses** (`/(tabs)/(modules)/depenses.tsx`)
- **Ajout de dépense** (`/(tabs)/(modules)/add-depense.tsx`)
- **Détail de dépense** (`/(tabs)/(modules)/detail-depense.tsx`)
- **Promotions** (`/(tabs)/(modules)/promotions.tsx`)
- **Ajout de promotion** (`/(tabs)/(modules)/add-promotion.tsx`)
- **Gestion des vendeurs** (`/(tabs)/(modules)/vendeurs.tsx`)
- **Ajout de vendeur** (`/(tabs)/(modules)/add-vendeur.tsx`)

### 👤 Profil utilisateur
- **Profil** (`/(profile)/profile.tsx`)
- **Mise à jour du profil** (`/(profile)/update-profile.tsx`)
- **Changement de mot de passe** (`/(profile)/update-password.tsx`)
- **Signature** (`/(profile)/signature.tsx`)
- **Notifications** (`/(profile)/notifications.tsx`)

## 🌍 Environnements

| Environnement | URL API | Description |
|---------------|---------|-------------|
| **Développement** | `https://dev-api.easymarket.com` | Tests et développement |
| **Staging** | `https://staging-api.easymarket.com` | Tests de pré-production |
| **Production** | `https://api.easymarket.com` | Environnement de production |

## 📱 Configuration des plateformes

### Android
- **Package name** : `com.easymarketpro.dev`
- **Version code** : 26
- **Permissions** : Caméra, Stockage, Notifications, Audio
- **Google Services** : Configuration Firebase

### iOS
- **Bundle identifier** : `io.easymarketpro.dev`
- **Build number** : 2.0.8
- **Permissions** : Caméra, Photos, Notifications
- **Google Maps API Key** configuré

## 🔌 API et services

### Structure des API
```
utils/api/
├── common.api.tsx      # Fonctions communes
├── auth/               # Authentification
├── order.api.ts        # Commandes
├── product.api.ts      # Produits
├── category.api.ts     # Catégories
├── user.api.ts         # Utilisateurs
├── promotion.api.ts    # Promotions
└── statistiques/       # Statistiques
```

### Gestion des requêtes
- **RTK Query** pour la gestion des requêtes API
- **Cache automatique** et invalidation
- **Gestion des erreurs** centralisée
- **Authentification** par token JWT

## 🎨 Thème et design

### Configuration du thème
```typescript
// theme/theme.tsx
export const theme = {
  colors: {
    primary: '#007AFF',
    secondary: '#8E8E93',
    background: '#FFFFFF',
    // ...
  },
  // ...
};
```

### Composants UI
- **React Native Elements** pour les composants de base
- **Composants personnalisés** dans `components/`
- **Responsive design** avec support tablette
- **Mode sombre/clair** automatique

## 📊 Gestion d'état

### Redux Store
```typescript
// redux/root.ts
const store = configureStore({
  reducer: {
    user: userSlice,
    orders: orderFormSlice,
    sellers: sellersSlice,
    notifications: notificationCountSlice,
    // ...
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});
```

### Slices Redux
- **user.slice.ts** - Gestion de l'utilisateur
- **order-form.slice.ts** - Formulaire de commande
- **sellers.slice.ts** - Gestion des vendeurs
- **notification-count.slice.ts** - Compteur de notifications
- **status.slice.ts** - État de connexion

### Zustand Stores
- **expenseStore.ts** - Gestion des dépenses

## 🔐 Sécurité

### Authentification
- **JWT Tokens** pour l'authentification
- **Refresh tokens** automatiques
- **Persistance sécurisée** des données
- **Gestion des permissions** par rôle

### Permissions
- **VENDEUR** - Accès complet à toutes les fonctionnalités
- **GERANT** - Accès limité aux fonctionnalités de vente

## 📱 Fonctionnalités avancées

### Notifications push
- **Notifications en temps réel** pour les nouvelles commandes
- **Notifications de seuil** pour les stocks
- **Notifications de dépenses**
- **Gestion des tokens** Firebase

### Bluetooth
- **Connexion aux imprimantes** Bluetooth
- **Impression de tickets** de caisse
- **Gestion des appareils** connectés

### 📥📤 Import/Export de données

#### Import de produits
- **Format supporté** : Fichiers Excel (.xlsx, .xls)
- **Colonnes requises** :
  - Nom du produit
  - Description
  - Prix
  - Catégorie
  - Stock initial
  - Seuil d'alerte
  - Type de produit
- **Fonctionnalités** :
  - Validation automatique des données
  - Gestion des erreurs avec rapport détaillé
  - Import en lot avec progression
  - Support des variations (tailles, couleurs)
  - Images associées aux produits

#### Export de données
- **Formats supportés** :
  - **PDF** : Rapports détaillés et factures
  - **Excel** : Données tabulaires
  - **CSV** : Données brutes
- **Types d'export** :
  - **Rapports de vente** : Chiffre d'affaires, commandes, produits
  - **Inventaire** : Stock, produits, catégories
  - **Statistiques** : Analyses de performance
  - **Factures** : Documents de facturation
  - **Données clients** : Informations clientèle

#### Sauvegarde et restauration
- **Sauvegarde automatique** des données locales
- **Synchronisation cloud** avec le serveur
- **Restauration** des données en cas de perte
- **Versioning** des sauvegardes
- **Chiffrement** des données sensibles

#### API d'import/export
```typescript
// Import de produits
const importProducts = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('vendeur', vendeurId);
  formData.append('categorie', categorieId);
  
  return await api.post('/import/products/', formData);
};

// Export de données
const exportData = async (type: 'sales' | 'inventory' | 'clients', format: 'pdf' | 'excel' | 'csv') => {
  return await api.get(`/export/${type}/`, {
    params: { format },
    responseType: 'blob'
  });
};
```

#### Configuration des imports
- **Templates Excel** pré-formatés disponibles
- **Validation en temps réel** des données
- **Mapping personnalisé** des colonnes
- **Gestion des doublons** avec options de fusion
- **Notifications** de progression et résultats

## 🧪 Tests

### Configuration Jest
```json
{
  "jest": {
    "preset": "jest-expo"
  }
}
```

### Lancer les tests
```bash
yarn test
# ou
npm test
```

## 📦 Build et déploiement

### Build pour production
```bash
# Build Android
eas build --platform android

# Build iOS
eas build --platform ios
```

## 🔧 Dépannage

### Erreurs fréquentes

#### Metro bundler
```bash
yarn start --reset-cache
```

#### Build Android
```bash
cd android
./gradlew clean
cd ..
yarn android
```

#### Pods iOS
```bash
cd ios
pod install
cd ..
yarn ios
```

#### Cache Expo
```bash
expo r -c
```

#### Permissions
- Vérifier les permissions dans `app.json`
- Redémarrer l'application après modification

### Métriques clés
- **Temps de chargement** des écrans
- **Taux de crash** de l'application
- **Performance** des requêtes API
- **Usage** des fonctionnalités principales

## 🐛 Débogage

### Outils de développement
- **React Native Debugger**
- **Flipper** pour l'inspection
- **Logs** détaillés dans la console

### Gestion des erreurs
- **Error boundaries** pour capturer les erreurs
- **Logs d'erreur** centralisés
- **Messages d'erreur** utilisateur-friendly

## 📚 Ressources et documentation

### Guides de développement
- **Conventions de code** établies
- **Architecture** documentée
- **Workflow Git** défini
- **Code review** guidelines

### Diagrammes d'architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   UI Components │    │   Redux Store   │    │   API Services  │
│                 │◄──►│                 │◄──►│                 │
│ - Screens       │    │ - User Slice    │    │ - Auth API      │
│ - Components    │    │ - Orders Slice  │    │ - Orders API    │
│ - Forms         │    │ - Products Slice│    │ - Products API  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Navigation    │    │   Local Storage │    │   Backend API   │
│                 │    │                 │    │                 │
│ - Expo Router   │    │ - AsyncStorage  │    │ - REST API      │
│ - Tab Navigation│    │ - Secure Store  │    │ - WebSocket     │
│ - Stack Navigation│  │ - User Settings │    │ - File Upload   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🤝 Contribution

### Standards de code
- **ESLint** pour la qualité du code
- **Prettier** pour le formatage
- **TypeScript strict** pour la sécurité des types

### Workflow Git
1. **Fork** du repository
2. **Branch** feature/ pour les nouvelles fonctionnalités
3. **Commit** avec messages descriptifs
4. **Pull Request** avec description détaillée
5. **Review** et validation

## 📞 Support

### Contact
- **Email** : easymarket.volkeno@gmail.com

### Maintenance
- **Mises à jour** régulières des dépendances
- **Sécurité** et corrections de bugs
- **Nouvelles fonctionnalités** selon les besoins

---

**Version** : 2.0.8  
**Dernière mise à jour** : 2025  
**Développé par** : [Volkeno Team](https://volkeno.com)  

[![React Native](https://img.shields.io/badge/React%20Native-0.79.5-blue)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-53.0.19-black)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)

---