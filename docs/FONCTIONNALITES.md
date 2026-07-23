# Catalogue des fonctionnalités — Orientation Bénin 2.0

## Identité visuelle
- Palette officielle du drapeau béninois : **vert** (`#0a6b3d`, couleur
  primaire "royal"), **jaune/or** (`#fcd116`, accent CTA), **rouge**
  (`#e8112d`, alertes/danger). Barre tricolore (`.flag-bar`) sous la navbar.
- Typographie : Plus Jakarta Sans (titres) + Inter (texte courant).
- Mode sombre/clair avec bascule animée (icône qui pivote).
- Illustrations SVG originales sur mesure (`src/assets/illustrations.jsx`)
  plutôt que des photos hotlinkées externes — légèreté, fiabilité hors-ligne
  et cohérence chromatique totale avec la charte, un choix pertinent pour une
  PWA visant des connexions parfois limitées.

## Pages publiques
- **Landing (`/`)** : hero animé + slider personnalisé, section "Comment ça
  marche" (4 étapes), grille de fonctionnalités, témoignages, FAQ accordéon,
  CTA final. Entièrement animée au scroll (`whileInView`).
- **Onboarding (`/onboarding`)** : connexion téléphone ou Google (stub prêt
  pour OAuth réel), illustration contextuelle.

## Espace connecté
- **Dashboard** : sélection de série BAC, statistiques animées (compteurs),
  raccourcis vers toutes les fonctionnalités.
- **Simulateur (3 étapes)** :
  1. `Saisie` — sélection série, jusqu'à 3 vœux hiérarchisés, formulaire de
     notes 100% dynamique (n'affiche que les matières réellement nécessaires),
     avertissement en direct si aucun vœu n'est une Faculté Classique.
  2. `Paywall` — paiement Mobile Money (MTN/Moov) simulé, prêt pour
     FedaPay/KKiaPay.
  3. `Resultats` — moyenne détaillée, barre de probabilité tricolore
     (bourse/aide/payant), bannière "affectation la plus probable", badges
     de stratégie (Sûr/Équilibré/Ambitieux), confettis automatiques si une
     bourse est probable, export PDF complet.
- **Universités** : annuaire interactif UAC/UP/UNSTIM/UNA, filtrage par
  entité, recherche, favoris et comparateur intégrés à chaque fiche.
- **Débouchés Pro** : recherche inversée métier → filière → série BAC.
- **Favoris** : filières sauvegardées (persistant en `localStorage`).
- **Historique** : 20 dernières simulations conservées localement, avec
  suppression individuelle.
- **Comparateur** : jusqu'à 3 filières côte à côte (quotas, matières,
  débouchés), accessible depuis n'importe quelle fiche filière.

## Navigation & UX mobile
- Barre de navigation basse fixe (5 icônes) sur mobile, avec indicateur actif
  animé (pastille glissante `layoutId`).
- Menu mobile en accordéon animé dans la navbar.
- Transitions de page fluides (`AnimatePresence` + fade/slide) sur toutes
  les routes, avec chargement paresseux (`React.lazy`) par page.

## Système de notifications
- Toasts animés (succès/erreur/info) empilables, auto-dismiss, accessibles
  via `useToast()` depuis n'importe quel composant.

## Animations (bonus demandé)
- Slider héros : glisser-déposer (drag), défilement automatique avec barre
  de progression, pause au survol, transitions élastiques.
- Cartes filières : apparition en fondu au scroll, effet de survol (léger
  soulèvement), cœur "favori" qui pulse au clic.
- Compteurs de statistiques qui s'incrémentent à l'entrée dans le viewport.
- Barres de jauge et de probabilité qui se remplissent progressivement.
- Confettis (canvas-confetti) déclenchés automatiquement dès qu'une
  simulation indique une forte chance de bourse.
- Icône de thème (soleil/lune) qui pivote au changement de mode.
- Micro-interactions `whileTap`/`whileHover` sur la quasi-totalité des
  boutons (retour tactile immédiat, important sur mobile).

## Sécurité (rappel, inchangé depuis la v1)
JWT, bcrypt, helmet, rate-limiting, validation des entrées, CORS restreint,
webhooks de paiement à signature vérifiable (stub à compléter avant
production). Voir README principal.

---

## v2.1 — Refonte design "pro" + audit des éléments non fonctionnels

Suite à un audit qualité, les éléments suivants — qui étaient purement
décoratifs ou incohérents — ont été corrigés ou rendus réellement
fonctionnels :

| Élément | Avant | Après |
|---|---|---|
| Statut "Premium/Gratuit" (Dashboard) | Toujours "Gratuit", ne changeait jamais | Passe réellement à "Premium" après la 1ère simulation payée (`updateProfile({isPremium:true})`) |
| Classe CSS `.card-hover` | Définie mais utilisée nulle part | Appliquée aux cartes interactives (FAQ, fonctionnalités, étapes) |
| `components/Loader.jsx` | Composant orphelin, plus importé nulle part | Supprimé (code mort) |
| Historique des simulations | Un nouvel enregistrement était créé à chaque visite de `/resultats`, y compris en navigation arrière/avant sans changement | Déduplication par signature (série + filières + moyennes) |
| Bouton "Continuer avec Google" | Connexion instantanée sans aucun retour visuel, pouvait sembler cassé | État de chargement + mention explicite "Connexion Google simplifiée en environnement de démonstration" |
| Paiement Mobile Money | Simulation silencieuse | Badge "Mode démonstration" assumé, validation de numéro en temps réel, état de succès animé |
| Bordures en mode sombre | Mélange incohérent de teintes vertes et neutres selon les composants | Unifiées sur `white/10`–`white/15` pour un rendu "verre dépoli" cohérent partout |
| Logo | Icône générique Lucide dans un carré coloré | Monogramme "OB" dessiné sur mesure (`components/Logo.jsx`), réutilisé partout (navbar, footer, onboarding) |
| Pied de page | Faux numéro de téléphone et faux compte Facebook (placeholders non cliquables) | Contenu honnête : liens réels (apresmonbac.bj, pages internes) + avertissement clair |
| Témoignages (Landing) | Présentés sans context | Mention explicite "témoignages illustratifs représentant des profils types" |

## v2.1 — Nouvelles fonctionnalités "pro"

- **Palette de commandes (⌘K / Ctrl+K)** : recherche instantanée dans les
  pages ET dans les 44 filières, navigation clavier complète
  (`components/CommandPalette.jsx`).
- **Menu de profil** avec avatar (initiales), statut de compte, accès rapide
  à Profil/Favoris/Historique/Déconnexion (`components/ProfileMenu.jsx`).
- **Page Profil (`/profil`)** : modification du nom et de la série BAC
  (persisté), statistiques réelles d'utilisation (nb. de simulations, nb.
  de favoris).
- **Indicateur d'étapes (`StepProgress`)** sur tout le parcours Simulateur
  (Vœux & notes → Paiement → Résultats), avec retour en arrière cliquable
  sur les étapes déjà complétées.
- **Aperçu flouté en temps réel** du vœu n°1 dès que ses notes sont saisies
  — donne une vraie valeur perçue avant le paywall, incite à débloquer sans
  jamais révéler le détail gratuitement.
- **Récapitulatif des vœux** affiché sur l'écran de paiement (quelles
  filières seront débloquées), pour la transparence et la confiance.
- **Validation de notes en direct** (0–20) avec message d'erreur inline.
- **Scroll-to-top automatique** à chaque changement de page.
- **Ombre de navbar au scroll** et halos décoratifs sur les héros — profondeur
  visuelle plus soutenue, moins "plat".

---

## v3.0 — Consultation Bourse (nouvelle fonctionnalité payante) + simulateur gratuit

### Changement de modèle économique
- Le **Simulateur de vœux** (3 choix, notes, moyenne, probabilités) est
  désormais **100% gratuit et illimité**, sans aucune étape de paiement.
- Une **nouvelle fonctionnalité payante (200 FCFA)**, la **Consultation
  Bourse**, a été ajoutée : `/consultation/saisie` → `/consultation/paywall`
  → `/consultation/resultats`.

### Consultation Bourse — comment ça marche pour l'utilisateur
1. Le bachelier choisit sa série, puis saisit **toutes** ses notes du BAC
   (pas seulement celles de 3 filières précises).
2. Il indique, en option, un secteur de passion (parmi les 9 secteurs de la
   base) et le métier dont il rêve (texte libre, à titre indicatif).
3. Après paiement (200 FCFA, Mobile Money), l'algorithme analyse toutes les
   filières compatibles avec sa série et lui recommande automatiquement les
   **3 qui maximisent ses chances de bourse ou d'aide/secours**, en tenant
   compte de sa passion sans jamais sacrifier ses vraies chances.
4. Chaque recommandation affiche sa moyenne, ses probabilités détaillées,
   si elle correspond à la passion déclarée, et pourquoi elle a été choisie.
5. Rapport PDF téléchargeable, historique dédié (badge "Consultation
   Bourse" distinct des simulations gratuites).

Détail complet de l'algorithme : [`docs/ALGORITHME.md`](ALGORITHME.md#6-consultation-bourse--le-moteur-de-matching-fonctionnalité-payante-200-fcfa).

### Amélioration UX du choix des 3 vœux (simulateur gratuit)
Chaque vœu sélectionné affiche désormais un bouton ✕ dédié dans la liste
latérale "Vos vœux", permettant de retirer un choix instantanément — sans
avoir à retrouver la carte d'origine, qui peut avoir disparu du filtre ou
du défilement. L'aperçu en direct de la moyenne (vœu n°1) n'est plus flouté
puisque la session est désormais gratuite : le résultat est affiché en clair.

### Correctifs de données (qualité et fiabilité)
- Une série "EA" non reconnue dans un enregistrement (École Nationale
  Supérieure des Travaux Publics) aurait provoqué une erreur de calcul —
  corrigée.
- Ajout du coefficient "Anglais" aux grilles des séries E/F1-F4/G1-G3/DT,
  résolvant une quinzaine d'incohérences entre les matières demandées par
  certaines filières et les matières réellement examinables dans ces séries.
- Le moteur de matching applique désormais un filtre de sécurité strict
  (`filieresEligibles`) qui exclut toute filière dont une matière ne peut
  pas être validée pour la série choisie, plutôt que de risquer un calcul
  erroné avec une note manquante remplacée par zéro.

---

## v4.0 — Authentification réelle, vocabulaire simplifié, corrections UX/données

### Authentification (compte + mot de passe)
- Remplacement de la connexion "démo" (un clic, sans compte) par un vrai
  système d'inscription : prénom, nom, téléphone, mot de passe (+ série du
  BAC en option), avec connexion automatique après inscription.
- Un utilisateur peut se déconnecter puis se reconnecter avec son numéro et
  son mot de passe.
- **Limite honnête à connaître** : les comptes sont actuellement stockés
  dans le `localStorage` du navigateur (`context/AuthContext.jsx`), ce qui
  permet de tester tout le cycle inscription/déconnexion/reconnexion sans
  backend. Le localStorage étant propre à chaque appareil/navigateur, se
  reconnecter *depuis un autre téléphone* avec les mêmes identifiants
  nécessite de brancher ce frontend sur le backend Node/Express déjà fourni
  (JWT + bcrypt + MongoDB), via `VITE_API_BASE_URL`. Voir README.

### Vocabulaire simplifié
- "Vœu"/"Vœux" → "choix" partout dans l'interface.
- "Matching" (jargon anglais) → "recherche automatique".
- "Affectation la plus probable" → "Le choix où vous avez le plus de
  chances d'être retenu(e)", avec une explication en une phrase simple.

### Choix des 3 filières — correctifs UX
- **Barre de choix fixée en haut de l'écran** (sticky), toujours visible
  même en parcourant une longue liste de filières — fini le défilement
  jusqu'en bas pour voir ses choix.
- **Confirmation immédiate** par notification (toast) à chaque ajout/retrait
  d'un choix, y compris un message clair si les 3 choix sont déjà pris.
- **Badge visuel "coche"** superposé sur la carte d'une filière sélectionnée,
  en plus du contour doré — la sélection est désormais impossible à manquer.
- Retrait d'un choix en un clic (bouton ✕), depuis la barre du haut ou la
  liste latérale.

### Filières et matières — corrections de fond
- **Filière "Concours" exclue du simulateur** : certaines filières (ex.
  Journalisme à l'ENSTIC, Sciences Infirmières) sont admises sur concours et
  non sur classement — notre formule de moyenne pondérée ne s'y applique
  donc pas. Elles restent visibles dans l'annuaire des universités mais ne
  sont plus proposées dans le simulateur ni dans la Consultation Bourse.
- **Matières différenciées par série** : pour ~15 filières où le Guide
  précise des matières différentes selon la série du candidat (ex. Droit en
  série G2 : "Étude de cas" remplace "Hist-Géo"), un nouveau champ
  `matieresParSerie` permet de demander exactement les bonnes matières —
  au lieu d'un même jeu de matières générique pour toutes les séries
  recommandées.
- Complément des grilles de coefficients (SVT ajoutée aux séries A1/A2/B,
  Étude de cas et Économie ajoutées à la série G1) pour refléter fidèlement
  des filières réellement ouvertes à ces séries dans le Guide.
- **112 filières** désormais référencées (contre 44 initialement), avec un
  audit de cohérence automatisé qui confirme 0 incohérence matière/série
  restante sur l'ensemble des filières en mode Classement.

### Nouvelle fonctionnalité : Test d'orientation (remplace les Favoris)
- Les Favoris ont été retirés (fonctionnalité jugée peu engageante) et
  remplacés par un **test d'orientation en 6 questions**, sans jargon,
  qui recommande un domaine (secteur) selon les intérêts de l'utilisateur,
  avec des exemples concrets de filières et un lien direct vers la
  Consultation Bourse (passion pré-remplie) ou la recherche par métier.

### Comparateur — affichage responsive corrigé
- Remplacement du tableau HTML (qui masquait des colonnes sur petit écran)
  par une grille de cartes empilées sur mobile et côte à côte sur desktop —
  toutes les informations sont désormais visibles sans défilement horizontal
  caché.

### Responsivité mobile
- Audit et correction des zones à risque de débordement (noms de filières
  longs dans les jauges de résultats et l'historique), passages en
  `flex-wrap`/`truncate`/`min-w-0` où nécessaire.
