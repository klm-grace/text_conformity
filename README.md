# 📝 Analyseur de Conformité de Texte

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-22+-339933?style=flat&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat&logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=flat&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat&logo=docker&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-100%25-success?style=flat)

**Application full-stack d'analyse de conformité textuelle avec microservices**

_Architecture moderne et évolutive avec logging centralisé et tests complets_

</div>

## 📑 Table des Matières

- [Prérequis](#-prérequis)
- [Installation Rapide](#-installation-rapide)
- [Architecture](#-architecture)
- [Tests](#-tests)
- [Fonctionnalités](#-fonctionnalités)
- [Dépannage](#-dépannage)

---

## 🔧 Prérequis

- Node.js 22+
- Docker & Docker Compose
- PostgreSQL 17

> 💡 **Astuce :** Tous les logs sont centralisés dans le Logger Service et enregistrés dans `logs/log-YYYY-MM-DD.txt`. Pour un suivi en temps réel, utilisez `tail -f logs/log-$(date +%Y-%m-%d).txt` dans votre terminal !

---

## 🚀 Installation Rapide

**Méthode recommandée (scripts automatisés) :**

> [!TIP]
> Les scripts vérifient automatiquement la présence des fichiers `.env` nécessaires. Si des fichiers manquent, ils afficheront la liste complète avec les fichiers `.env.example` correspondants à suivre.

### Développement

```bash
./setup.sh
```

Le script démarre automatiquement **logger** et **PostgreSQL** dans Docker. Les trois autres services (backend, frontend, analysis-service) doivent être démarrés manuellement dans des terminaux distincts avec `npm run dev`.

<details>
<summary>📸 Voir le résultat de l'exécution</summary>

![Setup Output](images/setup-output.png)

</details>

### Production

```bash
./deploy.sh
```

Le script build et déploie tous les services dans Docker. Accédez simplement au frontend sur http://localhost:5000 et le tour est joué !

<details>
<summary>📸 Voir le résultat du déploiement</summary>

![Deploy Output](images/deploy-output.png)

</details>

Ces scripts gèrent automatiquement la configuration, les vérifications de dépendances et le démarrage des services.

---

## 📋 Installation Manuelle

Si vous préférez configurer manuellement :

### Configuration des variables d'environnement

Suivez les fichiers `.env.example` dans chaque dossier (`backend/`, `frontend/`, `analysis-service/`, `logger/`, `postgres/`).

> [!IMPORTANT]
> **Différence entre développement et production :**
>
> - **Développement** : Tous les services utilisent `localhost`
> - **Production (Docker)** :
>   - **Communication interne** : Les services backend communiquent entre eux via les noms de services Docker Compose (`postgres`, `logger`, `analysis-service`)
>   - **Accès externe** : Tous les services restent accessibles depuis l'hôte via `localhost:port`
>   - **Frontend** : Utilise toujours `localhost` (les variables `VITE_*` sont pour le navigateur, qui accède via l'hôte)

### Installation

> ⚠️ **Recommandation :** Utilisez plutôt `./setup.sh` ou `./deploy.sh` pour un démarrage rapide et automatisé !

```bash
# Créer le dossier de données PostgreSQL (IMPORTANT !)
mkdir -p postgres_data/data

# Installer les dépendances de chaque service
cd backend && npm install
cd ../frontend && npm install
cd ../analysis-service && npm install
cd ../logger && npm install

# Démarrage DÉVELOPPEMENT manuel
# 1. Copier les fichiers .env.development pour les services Docker
cp postgres/.env.development postgres/.env
cp logger/.env.development logger/.env

# 2. Démarrer uniquement PostgreSQL et Logger avec Docker (syntaxe recommandée)
docker compose up -d postgres logger

# 3. Démarrer les autres services en mode dev
cd backend && npm run dev      # Terminal 1
cd frontend && npm run dev     # Terminal 2
cd analysis-service && npm run dev  # Terminal 3

# Démarrage PRODUCTION manuel
# 1. Copier les fichiers .env.production pour les services Docker
cp postgres/.env.production postgres/.env
cp logger/.env.production logger/.env

# 2. Tous les services démarrent dans Docker
docker compose up -d
```

> 💡 **Note :** Utilisez `docker compose` (sans tiret) - c'est la syntaxe recommandée par Docker, pas `docker-compose`.

---

## 🏗️ Architecture et Choix Techniques

### Vue d'ensemble

J'ai conçu cette application avec une architecture microservices pour plusieurs raisons stratégiques :

1. **Séparation des responsabilités** : Chaque service a un rôle unique et peut être développé, testé et déployé indépendamment
2. **Scalabilité** : Je peux faire évoluer horizontalement le service d'analyse selon les besoins si le volume de requêtes augmente
3. **Maintenance** : Les bugs et mises à jour sont isolés par service
4. **Résilience** : Si un service échoue, les autres continuent de fonctionner

### Services

```
┌─────────────┐
│  Frontend   │ (React + Vite) Port 5000
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Backend   │ (Express + TypeORM) Port 5001
└──────┬──────┘
       │
       ├────────────────┬─────────────────┐
       │                │                 │
       ▼                ▼                 ▼
┌─────────────┐  ┌──────────────┐  ┌─────────────┐
│  Analysis   ├─→│   Logger     │  │  PostgreSQL │
│   Service   │  │   Service    │  │             │
└─────────────┘  └──────────────┘  └─────────────┘
    Port 5002        Port 5003          Port 5432
```

#### 1. Frontend (React + TypeScript + Vite)

**Stack :** React 18, TypeScript, Vite, aio-store, aio-inputs, Lucide React, Recharts

**Pourquoi ces choix ?**

- **Vite** : Compilation ultra-rapide et HMR instantané pour améliorer la productivité en développement
- **TypeScript** : Typage fort pour réduire les bugs et améliorer la maintenabilité
- **aio-store** : State management léger et performant, alternative moderne à Redux pour ce type d'application
- **aio-inputs** : Gestion de formulaires moderne avec système de two-way binding automatique simplifiant grandement la gestion des formulaires
- **Lucide React** : Icônes SVG légères et consistantes
- **Recharts** : Graphiques réactifs simples à intégrer

**Fonctionnalités clés :**

- Interface responsive (mobile, tablet, desktop)
- Thème clair/sombre/système avec persistance
- SSE (Server-Sent Events) pour les mises à jour en temps réel
- Navigation drawer mobile
- Gestion d'état centralisée avec stores dédiés

#### 2. Backend (Express + TypeORM)

**Stack :** Node.js, Express, TypeORM, PostgreSQL, Zod

**Pourquoi ces choix ?**

- **Express** : Framework minimaliste et éprouvé pour les APIs REST
- **TypeORM** : ORM mature avec support TypeScript natif, migrations automatiques
- **Zod** : Validation runtime avec inférence de types TypeScript
- **PostgreSQL** : Base relationnelle robuste pour la persistence des analyses

**Architecture :**

- Pattern Repository pour l'accès aux données
- Middleware d'erreur centralisé
- Validation des entrées avec Zod
- Healthcheck pour Docker
- SSE pour la diffusion des statistiques en temps réel

**Pourquoi un backend séparé ?**
J'ai choisi de ne pas faire appel directement au service d'analyse depuis le frontend pour :

- Centraliser la logique métier
- Gérer la persistence en base de données
- Contrôler l'accès et la sécurité
- Agréger les statistiques

#### 3. Analysis Service (Microservice dédié)

**Stack :** Node.js, Express

**Pourquoi un service séparé ?**

- **Isolation** : L'algorithme d'analyse peut être mis à jour sans toucher au backend
- **Performance** : Peut être dimensionné indépendamment si nécessaire
- **Testabilité** : Tests unitaires focalisés sur la logique d'analyse
- **Réutilisabilité** : D'autres applications peuvent consommer ce service

**Algorithme d'analyse :**

```
Score = BaseScore + BonusLongueur - (MotsInterdits × Pénalité)
```

- Score de base configurable
- Bonus si texte > seuil de caractères
- Détection de mots interdits avec variations (case-insensitive, obfuscation)
- Bornes min/max pour le score final

#### 4. Logger Service (Centralisé)

**Stack :** Node.js, Express, Winston, SSE

**Pourquoi un service de logging centralisé ?**

- **Debugging** : Voir tous les logs de tous les services en un seul endroit
- **Traçabilité** : Suivre le flux complet d'une requête à travers les services
- **Performance** : Logs asynchrones qui n'impactent pas les services métier
- **Monitoring** : Facilite la détection d'erreurs et l'analyse de performance
- **Conservation** : L'objectif principal est de **préserver l'historique complet** de chaque événement système pour audit, debugging différé et analyse rétrospective

**Fonctionnalités :**

- Logs structurés avec niveaux (ERROR, WARNING, INFO, DEBUG, HTTP)
- Contexte enrichi (service, intent, flow, données)
- Streaming temps réel via SSE
- **Fichiers journaliers** : Générés quotidiennement au format `logs/log-YYYY-MM-DD.txt`
- Rotation automatique des fichiers de logs
- Archivage des anciens logs

> 💡 **Astuce monitoring :** Les logs sont écrits dans `logs/log-YYYY-MM-DD.txt`. Pour un monitoring en temps réel, ouvrez-les dans VS Code ou (préféré) utilisez `tail -f logs/log-$(date +%Y-%m-%d).txt` dans votre terminal !

<details>
<summary>📸 Voir exemple de logs en temps réel</summary>

![Log Output](images/log-output.png)

_Exemple de logs centralisés avec tail -f_

</details>

**Intents de logging :**

```typescript
(STARTUP,
  SHUTDOWN,
  REQUEST_START,
  REQUEST_END,
  DATABASE_QUERY,
  SERVICE_CALL,
  SERVICE_RESPONSE,
  VALIDATION,
  ERROR_HANDLER);
```

#### 5. PostgreSQL

**Pourquoi PostgreSQL ?**

- Robustesse et fiabilité éprouvées
- Support JSON pour données non structurées si besoin
- Transactions ACID
- Excellent support TypeORM
- D'excellentes performances pour ce volume de données

### Gestion des erreurs

J'ai implémenté une stratégie d'erreur en couches :

1. **Erreurs métier** : Gérées dans les services (validation, Axios, DB)
2. **Erreurs HTTP** : Middleware centralisé dans chaque API
3. **Logging** : Toutes les erreurs loggées avec contexte complet

**Pourquoi ne pas tout centraliser dans le middleware global ?**
Pour la **performance**. Vérifier tous les types d'erreur possibles dans un seul handler ralentit le traitement. J'ai préféré gérer les erreurs spécifiques (Axios, DB, Zod) au plus près de leur source avec un contexte riche, et garder le handler global uniquement pour les erreurs inattendues.

### Tests

**Chaque service dispose de sa propre suite de tests avec 100% de couverture :**

**Frontend :**

- E2E avec Cypress (63 tests, 100% de couverture fonctionnelle)
- Tests de toutes les pages, flows utilisateur, responsive design
- Interception API pour tests déterministes

**Backend :**

- Tests unitaires avec Vitest
- **100% de couverture** sur les repositories et services critiques
- Mocks pour isolation des tests

**Analysis Service :**

- Tests unitaires avec Vitest
- **100% de couverture** sur la logique d'analyse
- Tests des edge cases (textes vides, mots interdits, variations)

**Logger Service :**

- Tests unitaires avec Vitest
- **100% de couverture** (FileManager, LoggerService)
- Tests de rotation de logs, archivage, streaming SSE

**Pourquoi Cypress pour l'E2E ?**

- Excellente expérience développeur
- Debugging visuel
- Tests fiables et rapides
- Support TypeScript natif

### Performance

**Optimisations mises en œuvre :**

- Compilation frontend optimisée avec Vite (code splitting, tree shaking)
- Docker multi-stage builds pour images légères
- Nginx pour servir le frontend (production)
- Des index PostgreSQL sur les colonnes fréquemment requêtées
- SSE au lieu de polling pour les mises à jour en temps réel
- Debouncing sur les actions utilisateur

### Déploiement

**Docker Compose** pour orchestrer tous les services :

- Réseaux isolés
- Healthchecks sur chaque service
- Gestion des dépendances entre services
- Volumes pour la persistance des données PostgreSQL
- Redémarrage automatique

**Pourquoi Docker ?**

- Environnements reproductibles
- Isolation des services
- Déploiement simplifié
- Portable (dev = prod)

---

## 📁 Structure du Projet

```
text_conformity/
├── backend/                    # API principale
│   ├── src/
│   │   ├── config/            # Configuration (DB, env)
│   │   ├── controllers/       # Contrôleurs HTTP
│   │   ├── middleware/        # Middlewares (erreur, CORS)
│   │   ├── models/            # Entités TypeORM
│   │   ├── repositories/      # Accès données
│   │   ├── routes/            # Routes Express
│   │   ├── services/          # Logique métier
│   │   ├── types/             # Types TypeScript
│   │   ├── utils/             # Utilitaires (logger client)
│   │   └── validators/        # Schémas Zod
│   ├── tests/                 # Tests unitaires
│   ├── .env.development       # Variables dev
│   ├── .env.production        # Variables prod
│   └── Dockerfile             # Image Docker
│
├── frontend/                   # Application React
│   ├── src/
│   │   ├── components/        # Composants React
│   │   │   ├── forms/        # Formulaires
│   │   │   ├── layout/       # Navigation, layout
│   │   │   ├── modals/       # Modals
│   │   │   ├── table/        # Table historique
│   │   │   └── ui/           # Composants UI réutilisables
│   │   ├── config/           # Configuration
│   │   ├── constants/        # Constantes
│   │   ├── pages/            # Pages principales
│   │   ├── services/         # Appels API
│   │   ├── store/            # State management (aio-store)
│   │   ├── styles/           # CSS global
│   │   ├── types/            # Types TypeScript
│   │   └── utils/            # Utilitaires
│   ├── .env.development      # Variables dev
│   ├── .env.production       # Variables prod
│   ├── nginx.conf            # Config Nginx (prod)
│   └── Dockerfile            # Image Docker
│
├── analysis-service/          # Microservice d'analyse
│   ├── src/
│   │   ├── config/           # Configuration
│   │   ├── controllers/      # Controller analyse
│   │   ├── middleware/       # Middlewares
│   │   ├── routes/           # Routes
│   │   ├── services/         # Logique analyse
│   │   ├── types/            # Types
│   │   └── utils/            # Logger client
│   ├── tests/                # Tests
│   ├── .env.development      # Variables dev
│   ├── .env.production       # Variables prod
│   └── Dockerfile            # Image Docker
│
├── logger/                    # Service de logging centralisé
│   ├── src/
│   │   ├── config/           # Configuration
│   │   ├── middleware/       # Middlewares
│   │   ├── routes/           # Routes (stream, health)
│   │   ├── services/         # LoggerService, FileManager
│   │   ├── types/            # Types
│   │   └── utils/            # Client logger
│   ├── tests/                # Tests (100% coverage)
│   │   └── unit/            # Tests unitaires
│   ├── .env.development      # Variables dev
│   ├── .env.production       # Variables prod
│   └── Dockerfile            # Image Docker
│
├── cypress/                   # Tests E2E
│   ├── e2e/                  # Tests Cypress
│   │   └── analysis.cy.ts   # Suite complète (63 tests)
│   ├── support/              # Support Cypress
│   ├── screenshots/          # Screenshots tests échoués
│   ├── videos/               # Vidéos tests
│   └── cypress.config.ts     # Config Cypress
│
├── logs/                      # Logs centralisés (log-YYYY-MM-DD.txt)
│   └── log-*.txt             # Fichiers journaliers (gitignored)
│
├── postgres/                  # Configuration PostgreSQL
│   ├── .env.example          # Exemple de configuration
│   ├── .env.development      # Variables développement
│   └── .env.production       # Variables production
│
├── postgres_data/             # Données PostgreSQL (gitignored)
│   └── data/                 # Volume Docker pour persistence
│
├── images/                    # Screenshots pour README
│   ├── setup-output.png      # Sortie setup.sh
│   ├── deploy-output.png     # Sortie deploy.sh
│   ├── test-output.png       # Résultats tests
│   └── log-output.png        # Logs temps réel
│
├── docker-compose.yml         # Orchestration services
├── setup.sh                   # Script setup développement
├── deploy.sh                  # Script déploiement production
└── README.md                  # Ce fichier
```

---

## 🔧 Scripts Disponibles

### Backend / Analysis Service / Logger

```bash
npm run dev            # Développement avec watch
npm run build          # Compilation TypeScript
npm start              # Production
npm test               # Tests unitaires
npm run test:coverage  # Tests avec coverage
```

### Frontend

```bash
npm run dev        # Serveur dev Vite
npm run build      # Build production
npm run preview    # Preview build
```

### Cypress

```bash
npm test           # Run E2E tests (headless)
npm run test:open  # Open Cypress UI
```

---

## 🌐 URLs des Services

**Développement :**

- Frontend : http://localhost:5000
- Backend API : http://localhost:5001
- Analysis Service : http://localhost:5002
- Logger Service : http://localhost:5003
- PostgreSQL : localhost:5432

**Production (Docker) :**

- Frontend : http://localhost:5000
- Backend API : http://localhost:5001/api
- Analysis Service : http://localhost:5002
- Logger Service : http://localhost:5003
- PostgreSQL : localhost:5432

---

## 🧪 Tests

### Tests E2E (Cypress)

```bash
cd cypress
npm test
```

**Coverage :**

- 63 tests, 100% de réussite
- Navigation (desktop, mobile drawer, thème, reset)
- Home Page (chart, analyse, résultats, SSE)
- History Page (CRUD, pagination)
- Logs Page (SSE, tabs, health check)
- Parcours utilisateur complets
- Responsive design (mobile → desktop)
- Gestion d'erreurs

```bash
# Logger service
cd logger
npm test                  # Tests
npm run test:coverage     # Coverage (100%)

# Backend
cd backend
npm test
npm run test:coverage     # Coverage (100%)

# Analysis Service
cd analysis-service
npm test
npm run test:coverage     # Coverage (100%)
```

<details>
<summary>📸 Voir tous les résultats de tests (Cypress E2E + Tests unitaires des 3 services)</summary>

![All Tests Output](images/test-output.png)

_Cypress (63 tests) + Backend (100%) + Analysis-Service (100%) + Logger (100%)_

</details>

---

## 🎯 Fonctionnalités

### Analyse de Texte

- Score basé sur longueur et mots interdits
- Détection intelligente (case-insensitive, variations)
- Mise en évidence des mots interdits dans le résultat
- Copie du texte analysé
- Modal d'explication du calcul

### Historique

- Liste paginée des analyses
- Tri par date (DESC)
- Actions : voir détails, copier, modifier, supprimer
- Suppression en masse
- Filtrage par nombre d'items par page
- Badges visuels par niveau de conformité

### Statistiques Temps Réel

- Total d'analyses
- Score moyen global
- Graphique d'évolution journalière
- Mise à jour automatique via SSE

### Logs Temps Réel

- Stream SSE des logs de tous les services
- Vue Raw et Formatted
- Filtrage par niveau
- Health check backend
- Défilement automatique + contrôles manuels

### UI/UX

- Thème clair/sombre/système
- Navigation responsive
- Mobile drawer
- Notifications toast
- États de chargement
- Modals de confirmation
- Messages d'erreur contextuels

---

## 🐛 Dépannage

### Problème : Services ne démarrent pas

**Vérifiez les fichiers .env :**

```bash
# Chaque service doit avoir son .env.development ou .env.production
ls -la backend/.env.*
ls -la frontend/.env.*
ls -la analysis-service/.env.*
ls -la logger/.env.*
```

### Problème : Erreur de connexion entre services

**En développement :** Utilisez `localhost`

```env
LOGGER_URL=http://localhost:5003
DB_HOST=localhost
```

**En production (Docker) :** Utilisez les noms de services

```env
LOGGER_URL=http://logger:5003
DB_HOST=postgres
ANALYSIS_SERVICE_URL=http://analysis-service:5002
```

**Note :** Frontend utilise toujours `localhost` car les variables Vite sont pour le navigateur.

### Problème : PostgreSQL ne démarre pas

**Vérifiez les fichiers .env :**

- **`./setup.sh`** copie automatiquement `.env.development` → `.env` pour PostgreSQL et Logger
- **`./deploy.sh`** copie automatiquement `.env.production` → `.env` pour PostgreSQL et Logger
- **Configuration manuelle** : Créez votre `.env` basé sur `.env.example` dans chaque dossier

**Exemple postgres/.env :**

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=text_conformity
```

### Problème : Frontend ne se connecte pas au backend

**Frontend utilise TOUJOURS `localhost` (même en production) :**

Les variables `VITE_*` sont utilisées par le navigateur, qui accède aux services via l'hôte machine.

```env
VITE_API_URL=http://localhost:5001
VITE_LOGGER_URL=http://localhost:5003
```

---

## 📝 Améliorations Futures

- [ ] Authentification des utilisateurs (JWT)
- [ ] Historique personnel par utilisateur
- [ ] Export des analyses (CSV, PDF)
- [ ] API rate limiting
- [ ] Webhooks pour notifications
- [ ] Stack ELK (Elasticsearch, Logstash, Kibana) pour agrégation et visualisation avancée des logs
- [ ] Métriques Prometheus + Grafana
- [ ] CI/CD avec GitHub Actions
- [ ] Déploiement Kubernetes
- [ ] Tests de charge (K6)
- [ ] Internationalisation (i18n)

---

## 👤 Auteur

Développé avec ❤️ en utilisant les meilleures pratiques de développement full-stack moderne.

> 💡 **Note finale :** Tous les logs sont centralisés et sauvegardés quotidiennement dans `logs/`. Utilisez `tail -f logs/log-$(date +%Y-%m-%d).txt` pour un suivi en temps réel !

---

## 📄 Licence & Contexte

Ce projet est un exercice pédagogique démontrant une architecture microservices complète.

**Note importante :** Le test technique original ne demandait qu'une simple méthode POST pour l'analyse. J'ai choisi de développer une application complète avec CRUD, historique, statistiques en temps réel, logs centralisés, tests exhaustifs et architecture microservices **pour mieux démontrer mes capacités techniques** aux évaluateurs.

Merci pour cette opportunité ! J'espère avoir l'opportunité de collaborer avec vous sur des projets encore plus ambitieux et stimulants.

**Let's build something great together! 🚀**
