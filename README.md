# Orientation Bénin 2.0

Simulateur d'orientation universitaire pour les nouveaux bacheliers du Bénin,
basé sur le *Guide d'Orientation Universitaire 2024-2025* (MESRS/DGES).

> Plateforme indépendante — non affiliée officiellement au Ministère de
> l'Enseignement Supérieur. Les résultats sont des **estimations
> indicatives** ; le classement définitif est arrêté par la commission
> nationale de sélection sur `apresmonbac.bj`.

## Modèle économique (v3.0)

| Fonctionnalité | Prix | Description |
|---|---|---|
| **Simulateur de vœux** (`/simulateur/saisie`) | **Gratuit, illimité** | Choix de 3 vœux hiérarchisés, moyenne de classement, probabilités, PDF. |
| **Consultation Bourse** (`/consultation/saisie`) | **200 FCFA** | L'utilisateur saisit toutes ses notes + sa passion (optionnelle) ; l'algorithme scanne les 44 filières et recommande automatiquement les 3 qui maximisent ses chances de bourse ou d'aide. |

## Nouveautés v4

- **Authentification par compte + mot de passe** (prénom, nom, téléphone,
  mot de passe, série optionnelle), avec inscription → connexion
  automatique, puis reconnexion possible. Stockage démo en `localStorage`
  (multi-comptes) — la persistance multi-appareils réelle nécessite de
  brancher le backend fourni. Voir [`docs/FONCTIONNALITES.md`](docs/FONCTIONNALITES.md#authentification-compte--mot-de-passe).
- **Vocabulaire simplifié** : "vœu" → "choix", suppression du mot
  "matching", explications reformulées en français courant.
- **Sélection des 3 choix repensée** : barre de choix fixée en haut d'écran
  (toujours visible), confirmation immédiate par notification, badge de
  sélection visuel sur chaque carte.
- **112 filières référencées** (contre 44), avec matières correctement
  différenciées par série quand le Guide l'exige, et exclusion propre des
  filières à Concours (hors périmètre de la formule de classement).
- **Favoris remplacés par un Test d'orientation** (6 questions, sans
  jargon) qui recommande un secteur et relie directement à la Consultation
  Bourse ou à la recherche par métier.
- **Comparateur et mobile** : affichage en cartes responsive (plus de
  colonnes cachées), corrections de débordement sur petits écrans.

## Nouveautés v3

- **Nouvelle fonctionnalité payante "Consultation Bourse"** : matching
  automatique sur l'ensemble des filières disponibles à partir de toutes
  les notes du candidat et de sa passion déclarée, avec pour objectif
  explicite de maximiser ses chances de bourse ou d'aide/secours. Détail
  complet de l'algorithme : [`docs/ALGORITHME.md`](docs/ALGORITHME.md#6-consultation-bourse--le-moteur-de-matching-fonctionnalité-payante-200-fcfa).
- **Le simulateur classique devient 100% gratuit** — plus aucune étape de
  paiement dans ce parcours.
- **Retrait direct d'un vœu** (bouton ✕) dans la liste des 3 choix, sans
  avoir à retrouver la carte d'origine.
- **Correctifs de données** : une série de BAC non reconnue qui aurait
  provoqué une erreur a été corrigée, et les grilles de coefficients ont été
  complétées pour réduire les incohérences matière/série. Détail dans
  [`docs/FONCTIONNALITES.md`](docs/FONCTIONNALITES.md).

## Nouveautés v2

- **Identité visuelle refondue** aux couleurs du drapeau béninois (vert,
  jaune/or, rouge) inspirée d'apresmonbac.bj, illustrations SVG originales,
  slider héros animé, mode sombre/clair.
- **Algorithme d'orientation entièrement revu** : passage d'un seuil fixe à
  un modèle probabiliste tenant compte de la sélectivité réelle de chaque
  filière, simulation d'affectation façon "vœux hiérarchisés", et
  vérification de la règle "au moins une Faculté Classique parmi vos 3
  choix". Détails complets : [`docs/ALGORITHME.md`](docs/ALGORITHME.md).
- **Nouvelles fonctionnalités** : favoris, historique de simulations,
  comparateur de filières, barre de navigation mobile, notifications toast,
  confettis de célébration, code-splitting des routes. Détails complets :
  [`docs/FONCTIONNALITES.md`](docs/FONCTIONNALITES.md).

## Structure du projet

```
orientation-benin/
├── docs/
│   ├── ALGORITHME.md       Explication détaillée du moteur de calcul/probabilités
│   └── FONCTIONNALITES.md  Catalogue complet des fonctionnalités et animations
├── frontend/                React 18 + Vite + Tailwind CSS + React Router + Framer Motion
│   └── src/
│       ├── assets/           Illustrations SVG originales (pas de photos externes hotlinkées)
│       ├── data/              Référentiel BAC (séries, coefficients) + 44 filières réelles
│       ├── utils/              algorithmeOrientation.js — calcul, probabilités, matching bourse
│       ├── context/            Auth, Theme, Simulation (gratuit), Matching (payant), Favorites, Compare, Toast
│       ├── components/         Navbar, Footer, HeroSlider, GaugeStatus, ProbabilityBar, BottomNav...
│       └── pages/
│           ├── simulateur/       Saisie, Résultats (gratuit, illimité)
│           ├── consultation/     Saisie, Paywall, Résultats (payant, 200 FCFA — matching bourse)
│           └── ...               Landing, Onboarding, Dashboard, Universités, Débouchés Pro,
│                                  Favoris, Historique, Comparateur, Profil
└── backend/                  Node.js + Express + Mongoose (MongoDB Atlas)
    ├── models/                 User, Simulation, Payment
    ├── routes/ controllers/    API REST (/api/auth, /api/simulations, /api/payments, /api/universites)
    ├── services/payment/       Stubs FedaPay / KKiaPay (Mobile Money MTN/Moov)
    └── middleware/              JWT auth, rate limiting, validation, error handling
```

## Démarrage rapide

### Frontend
```bash
cd frontend
npm install
cp .env.example .env      # renseigner VITE_API_BASE_URL, clés publiques FedaPay/KKiaPay
npm run dev                # http://localhost:5173
npm run build               # build de prod (routes en lazy-loading, ~305 kB gzip pour le bundle principal)
```

### Backend
```bash
cd backend
npm install
cp .env.example .env      # renseigner MONGODB_URI, JWT_SECRET, clés FedaPay/KKiaPay
node scripts/seedFilieres.js  # peuple MongoDB (collection Filiere) depuis data/filieresSeed.js
npm run dev                 # http://localhost:5000
```

Le frontend fonctionne en mode autonome dès `npm run dev` (données en
mémoire + authentification locale simplifiée, historique/comparateur en
`localStorage`) — utile pour la démo/design review sans backend. Pour une
intégration complète, connectez le frontend à l'API via `VITE_API_BASE_URL`
et remplacez les appels locaux des contextes par des appels `axios` vers `/api/*`.

## Consultation Bourse v2 — moteur "Cascading Queue Simulation" (backend)

Un second moteur de matching, plus fidèle au fonctionnement réel
d'apresmonbac.bj, vit désormais côté backend : `POST
/api/simulateur/matching-premium` simule une file d'attente par Mention BAC
(Très Bien → Bien → Assez Bien → Passable) contre les quotas réels de
chaque filière. Détail complet du fonctionnement, des règles et des choix
de calibrage : [`docs/ALGORITHME.md`](docs/ALGORITHME.md#7-consultation-bourse-v2-backend--cascading-queue-simulation).
Ce moteur coexiste avec le moteur frontend existant (autonome, sans
backend) ; le brancher comme source de vérité de la page
`/consultation/resultats` est la prochaine étape d'intégration.

## Formule officielle de calcul

```
M = (m1×x + m2×y + m3×z) / (x + y + z)
```
où `m` = note obtenue (/20) et `x,y,z` = coefficients de la matière dans la
série du BAC. Voir [`docs/ALGORITHME.md`](docs/ALGORITHME.md) pour le détail
complet du modèle de probabilités et de la simulation d'affectation qui
s'appuient sur cette formule.

## Jeu de données des filières

`frontend/src/data/filieres.js` (dupliqué côté backend dans
`backend/data/filieresSeed.js`) contient 44 filières extraites du Guide
(UAC, UP, UNSTIM, UNA), chacune taguée `typeEtablissement: 'classique' |
'professionnelle'` pour la règle de stratégie de vœux. Structure conçue pour
être étendue facilement — ajoutez un objet par filière pour couvrir
l'intégralité du Guide (EPES, écoles inter-États, UADC, Sèmè City, etc.),
ou migrez ces données vers une collection MongoDB administrable depuis un
back-office.

## Paiement Mobile Money (200 FCFA)

Le paywall (`/simulateur/paywall`) simule un paiement MTN MoMo / Moov Money.
Les services `backend/services/payment/fedapay.service.js` et
`kkiapay.service.js` sont des **stubs structurés** prêts pour l'intégration
réelle — voir les commentaires `TODO` dans chaque fichier, et configurer les
webhooks `/api/payments/webhook/fedapay` et `/webhook/kkiapay`. La
vérification de signature HMAC doit impérativement être complétée avant
mise en production.

## Sécurité

JWT, mots de passe hashés (`bcryptjs`), `helmet`, `express-rate-limit`,
`express-validator`, CORS restreint à `CLIENT_URL`. Le moteur de calcul est
**revalidé côté serveur** (`backend/services/moyenneCalculator.js`) — jamais
de confiance aveugle dans un résultat envoyé par le client.

## Prochaines étapes suggérées

- Compléter le jeu de données pour couvrir l'intégralité des ~90 filières et
  établissements du Guide (y compris EPES, UADC, Sèmè City, Écoles Inter-États).
- Remplacer les coefficients indicatifs (séries hors C/D) par l'arrêté
  officiel complet des coefficients du BAC béninois.
- Brancher l'authentification Google réelle (`google-auth-library`) et
  l'OTP SMS pour la connexion par téléphone.
- Ajouter un back-office admin pour gérer les filières/quotas sans
  redéploiement, et faire persister favoris/historique/comparateur côté
  serveur (actuellement en `localStorage` uniquement).
- Générer une icône/manifest PWA complets (`vite-plugin-pwa`) pour
  l'installation hors-ligne sur mobile.
