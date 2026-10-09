# ENERGY GYM - Frontend SPA

Single Page Application (SPA) moderne, réactive et performante pour le tableau de bord de gestion de la salle de sport **ENERGY GYM** (Manager Portal). Conçue avec **Vite + React (TypeScript)**, **Tailwind CSS**, **TanStack React Query**, et **Lucide Icons**.

---

## Fonctionnalités Clés

- **Authentification Sécurisée (`/login`)** :
  - Connexion exclusive des gérants via Supabase Auth / JWT Bearer Token.
  - Inscription désactivée (accès manager privé).
  - Redirection automatique et persistance de session dans le `localStorage`.

- **Gestion des Membres (`/members`) - Espace Principal** :
  - Recherche en temps réel (par nom, prénom ou numéro de téléphone).
  - Bouton rouge d'ajout rapide `+` avec modal d'inscription et sélecteur de photo de profil avec icône crayon.
  - Liste épurée des adhérents avec initiales et statuts.
  - Fiche détaillée de l'adhérent sélectionné avec coordonnées, formule active et historique des passages.
  - **Check-In Rapide (60 min)** : enregistre l'accès en un clic et décrémente automatiquement les séances restantes.
  - **Attribution d'Abonnement** : ajout direct de forfaits (Pass 10/20/30 séances, abonnement mensuel ou annuel illimité).

- **Suivi des Abonnements (`/subscriptions`)** :
  - Tableau de bord complet de tous les abonnements et pass actifs ou expirés.
  - Filtrage rapide par texte (adhérent ou formule) et par statut (Tous, Actifs, Inactifs).
  - Modal d'attribution directe d'un forfait à un membre.

- **Journal des Séances (`/sessions`)** :
  - Historique chronologique des passages avec filtres par adhérent et plage de dates (du / au).
  - Possibilité d'annuler un check-in (recrédite automatiquement la séance sur le forfait du membre).

- **Support & Contact (`/contact`)** :
  - Espace d'assistance dédié aux managers de club.

- **Thème & Expérience Utilisateur** :
  - Thème sombre (**Dark Mode**) activé par défaut avec toggle rapide Dark / Light.
  - Palette dominante Rouge `#DC2626` / `#EF4444`.
  - Notifications Toasts animées (alertes rouges sur erreur et notifications vertes sur succès).

---

## Architecture du Projet

```text
frontend/
├── public/
│   ├── image.png                 # Logo officiel ENERGY GYM
│   └── favicon.svg

├── src/
│   ├── components/
│   │   ├── layout/               # Sidebar repliable, AppLayout
│   │   ├── members/              # MemberList, MemberCard, AddMemberModal
│   │   ├── subscriptions/        # AddSubscriptionModal
│   │   └── ui/                   # Button, Input, Modal, Badge
│   ├── context/
│   │   ├── AuthContext.tsx       # Gestion de la session JWT et du logout
│   │   ├── ThemeContext.tsx      # Dark / Light mode switcher
│   │   ├── ToastContext.tsx      # Système d'alertes & notifications
│   │   └── NavigationContext.tsx # Router SPA fluide
│   ├── pages/
│   │   ├── LoginPage.tsx         # Page de connexion gérant
│   │   ├── MembersPage.tsx       # Tableau de bord principal des adhérents
│   │   ├── SubscriptionsPage.tsx # Suivi des forfaits et abonnements
│   │   ├── SessionsPage.tsx      # Journal des check-ins
│   │   └── ContactPage.tsx       # Page de contact / assistance
│   ├── services/
│   │   ├── api.ts                # Client Axios avec intercepteur Bearer token
│   │   ├── authService.ts        # POST /auth/login
│   │   ├── memberService.ts      # Endpoints /members
│   │   ├── subscriptionService.ts# Endpoints /subscriptions
│   │   └── sessionService.ts     # Endpoints /sessions
│   ├── types/
│   │   └── index.ts              # Modèles TypeScript stricts
│   ├── App.tsx                   # Fournisseurs globaux et routage
│   ├── main.tsx                  # Montage React
│   └── index.css                 # Configuration Tailwind CSS v4
├── .env                          # Configuration d'environnement (VITE_API_URL)
└── package.json
```

---

## Démarrage Rapide

### 1. Prérequis
- Node.js >= 18
- Backend FastAPI démarré sur `http://localhost:8000`

### 2. Configuration (`.env`)
```env
VITE_API_URL=http://localhost:8000
```

### 3. Lancer le serveur de développement
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`.

### 4. Compiler pour la production
```bash
npm run build
```
