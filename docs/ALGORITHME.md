# Documentation de l'algorithme d'orientation (v2)

Ce document explique en détail comment Orientation Bénin 2.0 calcule la
moyenne de classement, estime les chances d'un candidat, et simule
l'affectation sur ses 3 vœux — ainsi que les limites honnêtes de ce modèle.

Fichiers sources :
- Frontend : `frontend/src/utils/algorithmeOrientation.js`
- Backend (revalidation serveur) : `backend/services/moyenneCalculator.js`
- Données : `frontend/src/data/bacSeries.js`, `frontend/src/data/filieres.js`

---

## 1. Le calcul officiel de la moyenne

Reprend **exactement** la formule du Guide MESRS 2024-2025 (p.8-9) :

```
M = (m1×x + m2×y + m3×z) / (x + y + z)
```

- `m1, m2, m3` = notes obtenues (/20) dans les 3 matières fondamentales de la filière
- `x, y, z` = coefficients de ces matières **dans la série du candidat**

Exemple concret donné par le Guide et repris tel quel :
- Médecine, Bac D : `M = (SVT×5 + Maths×4 + PCT×4) / 13`
- Médecine, Bac C : `M = (SVT×2 + Maths×6 + PCT×5) / 13`

Ces deux exemples sont les **seules valeurs numériques officielles**
disponibles dans le Guide. Les coefficients des autres séries/matières
(`bacSeries.js > COEFFICIENTS`) sont des valeurs standards généralement
appliquées au BAC béninois — **à corriger avec l'arrêté officiel complet
si vous en disposez**, le code est conçu pour que ce soit un simple
remplacement d'objet.

## 2. Pourquoi un modèle probabiliste plutôt qu'un seuil fixe ?

**Version 1 (dépassée)** utilisait des seuils fixes : `moyenne ≥ 14` = bourse,
`≥ 11` = aide, etc., quelle que soit la filière. C'est trompeur : une moyenne
de 13 peut être une bourse garantie sur une filière à 900 places d'aide, et
un échec cuisant sur une filière à 8 places de bourse pour 3000 candidats
(cf. Médecine, Droit...).

**Version 2** introduit un **indice de sélectivité par filière** :

```js
indiceSelectivite(filiere) // 0 (ouvert) → 100 (très sélectif)
```

Calculé à partir de :
1. La part que représentent les bourses dans le total bourses+aides
   (moins il y a de bourses proportionnellement, plus c'est sélectif).
2. Le volume absolu de places (une filière à 900 places est structurellement
   plus accessible qu'une filière à 15 places).

Ce score est ensuite combiné à la position de la moyenne obtenue sur une
échelle réaliste 8→16 pour produire trois probabilités indépendantes
(`probBourse`, `probAide`, `probPayant`), affichées sous forme de barre
tricolore dans les résultats.

### Limite assumée
Ce n'est **toujours pas** un accès aux moyennes réelles des autres candidats
(donnée non publique). C'est une heuristique. Le texte affiché aux
utilisateurs le rappelle explicitement à chaque écran de résultats.

## 3. La règle "Faculté Classique"

Le Guide (p.9) recommande : *"Il est fortement recommandé de choisir au
moins une formation dans une Faculté Classique parmi les trois choix."*

Chaque filière du jeu de données porte un champ `typeEtablissement`
(`'classique'` si l'établissement commence par "Faculté", sinon
`'professionnelle'`). `validerStrategieChoix()` vérifie cette règle en
temps réel pendant la saisie des 3 vœux et affiche un avertissement si elle
n'est pas respectée — ce que ne fait *aucune* simulation à seuil fixe.

## 4. Simulation d'affectation façon "vœux hiérarchisés"

Sur apresmonbac.bj comme sur la plupart des systèmes d'admission à vœux
multiples (Parcoursup, CAMES...), un candidat éligible sur plusieurs
filières n'est retenu que sur **une seule** — la plus prioritaire parmi
celles où il est admissible.

`simulerAffectation(choixOrdonnes)` reproduit ce principe :
1. Parcourt les 3 vœux dans l'ordre saisi par l'utilisateur (vœu 1 = priorité).
2. Retourne le premier dont le score de confiance dépasse un seuil (40%).
3. Si aucun ne dépasse le seuil, retient le vœu 1 par défaut (comme le
   système réel retomberait sur un accès payant plutôt qu'un rejet total).

Elle produit aussi un **classement stratégique** des 3 vœux : `Sûr`,
`Équilibré`, `Ambitieux` — par ordre décroissant de score de confiance,
affiché comme badge sur chaque carte de résultat. Cela aide concrètement
l'utilisateur à savoir s'il a bien hiérarchisé ses vœux (le vœu "Sûr"
devrait idéalement être en position 1, l'"Ambitieux" en position 3).

## 5. Pistes d'amélioration futures

- Remplacer l'indice de sélectivité heuristique par des **statistiques
  historiques réelles** (moyenne du dernier admis par filière et par
  année), si le MESRS les publie.
- Permettre à l'algorithme d'apprendre d'année en année à partir des
  résultats réels saisis par les utilisateurs (avec leur consentement).
- Modéliser explicitement la contrainte "3 vœux minimum 1 classique" comme
  un filtre bloquant plutôt qu'un simple avertissement, si le MESRS le
  rend obligatoire dans une future édition du Guide.

---

## 6. Consultation Bourse — le moteur de matching (fonctionnalité payante, 200 FCFA)

Contrairement au Simulateur classique (l'utilisateur choisit 3 vœux puis on
calcule ses chances), la Consultation Bourse fait l'INVERSE : le bachelier
saisit **toutes** ses notes pour sa série, plus éventuellement un secteur de
passion, et l'algorithme scanne **toutes les filières de la base** pour
proposer automatiquement les 3 qui maximisent ses chances de bourse ou
d'aide/secours universitaire.

Fichier : `matcherFilieresPourBourse(serie, notes, passionSecteur)` dans
`frontend/src/utils/algorithmeOrientation.js`.

### Étape 1 — Filtrage de sécurité (`filieresEligibles`)

Une filière n'est évaluée que si **toutes** ses matières de classement sont
interrogeables pour la série choisie (présentes dans `COEFFICIENTS[serie]`).
**Aucune note manquante n'est jamais remplacée par une valeur par défaut** —
une filière incompatible est simplement exclue du matching plutôt que de
produire un résultat basé sur une note fictive à 0. C'est un choix de
robustesse délibéré suite à un audit de cohérence des données (voir
`docs/FONCTIONNALITES.md` pour le détail des corrections apportées).

### Étape 2 — Score composite

Pour chaque filière éligible :
```
composite = probBourse × 1.0 + probAide × 0.45 + probPayant × 0.05
```
La bourse pèse plus que l'aide, qui pèse plus que le payant — conformément à
l'objectif explicite de la fonctionnalité : maximiser les chances de bourse
avant tout.

### Étape 3 — Bonus de passion

Si un secteur de passion est déclaré et correspond au secteur de la
filière : `+16` points de bonus. Ce bonus est volontairement modéré — il
peut départager des filières aux chances proches, mais ne fait jamais
remonter une filière très en dessous en chances réelles de bourse. Cela
répond directement à la consigne : *"si ses notes ne lui permettent pas de
faire quelque chose de sa passion, le matching se fait sur les autres
filières, l'objectif étant de lui faire avoir une bourse."*

### Étape 4 — Transparence sur la passion

Le système explique toujours sa décision :
- Si une filière de la passion déclarée figure dans le top 3 → message positif.
- Sinon, si des filières de ce secteur existent mais avec de faibles chances
  → message honnête chiffré ("chances plus limitées, environ X% cumulés").
- Si aucune filière de ce secteur n'existe dans la base pour cette série →
  message qui le précise clairement.

### Couverture des données par série (état actuel)

| Série | Filières analysables |
|---|---|
| C, D | 41-43 (excellente couverture) |
| A1, A2, B, E, DEAT | 6-10 (bonne couverture) |
| F1-F4, DT, G1-G3 | 0-4 (couverture limitée — affiché honnêtement à l'utilisateur) |

La Consultation Bourse affiche un message explicite si moins de 6 filières
sont analysables pour la série choisie, et propose de se rabattre sur le
Simulateur gratuit si la couverture est nulle. Compléter le jeu de données
avec des matières correctement différenciées par série pour G1/G2/G3/F-séries
(cf. le Guide, qui précise des matières différentes selon la série pour une
même filière — ex: Droit en G2/G3 utilise "Maths" et non "Philosophie") est
la principale piste d'amélioration de couverture pour une prochaine itération.

---

## 7. Consultation Bourse v2 (backend) — Cascading Queue Simulation

Cette section documente le **nouveau moteur backend** (`backend/services/cascadingQueueService.js`
+ `controllers/simulateurPremium.controller.js`), qui remplace le modèle
probabiliste "à seuils" du frontend (section 2) par une **simulation de
file d'attente en cascade**, beaucoup plus proche du fonctionnement réel
d'apresmonbac.bj. Les deux moteurs coexistent actuellement : le frontend
(`algorithmeOrientation.js`) reste autonome et fonctionne sans backend ; ce
nouveau moteur serveur est prêt à être branché comme source de vérité une
fois MongoDB connecté (voir §7.7 "Comment l'activer").

### 7.1 Principe général

Le vrai système d'admission classe tous les candidats d'une filière du
meilleur au moins bon, puis distribue les places dans cet ordre jusqu'à
épuisement des quotas. Comme on ne connaît pas la moyenne exacte de chaque
candidat concurrent, on simplifie en **regroupant les candidats par Mention
BAC** — Très Bien, Bien, Assez Bien, Passable — et on simule la distribution
des places **mention par mention**, dans cet ordre strict. C'est la "file
d'attente en cascade" : chaque groupe de mention ne peut prétendre aux
places que si les groupes de mention supérieure n'ont pas déjà tout pris.

### 7.2 Étape 1 — Calculer la Mention du candidat

Contrairement à la "moyenne de classement" (qui ne porte que sur les 3
matières d'UNE filière précise, pondérées par leurs coefficients), la
Mention BAC se base sur la **moyenne générale** du candidat sur toutes les
matières de sa série. Le contrôleur la recalcule server-side à partir des
notes fournies :

```js
moyenneGenerale = calculerMoyenne(serie, SERIES_MATIERES[serie], notes).moyenne
mention = moyenneGenerale >= 16 ? 'tresBien'
        : moyenneGenerale >= 14 ? 'bien'
        : moyenneGenerale >= 12 ? 'assezBien'
        : 'passable'
```

### 7.3 Étape 2 — Estimer la concurrence par filière

Le MESRS ne publie pas le nombre réel de candidats par mention et par
filière. `services/concurrenceEstimation.js` en fournit une **estimation
transparente**, construite à partir de deux facteurs volontairement
**indépendants** :

1. **`intensite`** (volume total de candidats) — dépend de la taille du
   quota (paliers : ≤30 → ratio 6×, ≤100 → 4×, ≤400 → 2,5×, au-delà → 1,6×),
   du secteur (Santé, Droit, Numérique, Économie = "très demandés" ×1,5) et
   du type d'établissement (Faculté classique ×1,15).
2. **`eliteness`** (à quel point le vivier de candidats est concentré sur
   les mentions hautes) — dépend aussi de la taille du quota, séparément.

> **Erreur de calibrage détectée et corrigée pendant les tests** : la
> première version pilotait le volume de candidats à partir du ratio
> bourse/total (`quotaBourse / quotaTotal`), qui mesure en réalité la
> **rareté de la bourse**, pas la popularité de la filière. Résultat :
> Droit (111 bourses pour 1200 aides) se voyait attribuer ~15 000
> candidats estimés — largement disproportionné. Le correctif sépare
> clairement "combien de monde postule" (facteur `intensite`, basé sur la
> taille et le secteur) de "quelle part obtient une bourse" (géré
> uniquement par `quotas.bourse` dans la logique de cascade, §7.4). Vérifié
> par test : Droit tombe à ~3 600 candidats estimés (ratio 2,8×), un ordre
> de grandeur beaucoup plus défendable pour une grande faculté généraliste.

### 7.4 Étape 3 — La cascade (règles exactes)

Notations : `Q_B` = places de bourse, `Q_T` = `Q_B` + places d'aide/FPP,
`concurrence.X` = nombre de candidats estimés de mention X.

**Chances de BOURSE :**

| Mention du candidat | Condition | Résultat |
|---|---|---|
| Très Bien | `concurrence.tresBien ≤ Q_B` | Très Élevée (Garantie) |
| Très Bien | `concurrence.tresBien > Q_B` | Moyenne à Élevée |
| Bien | `concurrence.tresBien ≥ Q_B` | Quasi-nulle |
| Bien | `concurrence.tresBien < Q_B` | Moyenne |
| Assez Bien | `tresBien+bien ≥ Q_B` | Quasi-nulle |
| Assez Bien | `tresBien+bien < Q_B` | Faible |
| Passable | — | Nulle |

**Chances d'AIDE / FPP (Secours) :**

| Mention du candidat | Condition | Résultat |
|---|---|---|
| Très Bien | — | Garantie |
| Bien | `concurrence.tresBien ≥ Q_T` | Faible |
| Bien | sinon | Très Élevée |
| Assez Bien | `tresBien+bien ≥ Q_T` | Faible à Quasi-nulle |
| Assez Bien | sinon | Moyenne à Élevée |
| Passable | `tresBien+bien+assezBien ≥ Q_T` | Faible à Quasi-nulle |
| Passable | sinon | Moyenne |

Ces règles sont implémentées telles quelles dans `evaluerChanceBourse()` et
`evaluerChanceAideOuFpp()`, et **vérifiées par une batterie de tests**
reproduisant chaque branche de la spécification (voir historique de
développement — tous les cas passent).

### 7.5 Étape 4 — Classement et sélection du Top 5

Chaque combinaison (chance bourse, chance aide/FPP) est convertie en score
numérique interne (ex. Garantie=100, Quasi-nulle=5, Nulle=0 pour la bourse ;
barème équivalent pour l'aide/FPP) :

```
score = score_bourse × 1.0 + score_aide × 0.5
      + (secteur de la filière == passion déclarée ? +12 : 0)
```

Les filières sont triées par score décroissant ; les 5 meilleures sont
renvoyées. Le score interne n'est jamais exposé au client — seuls les
libellés qualitatifs et l'explication le sont.

### 7.6 Étape 5 — L'explication générée

`genererExplication()` compose un texte français qui :
- rappelle le volume de candidatures estimé face au nombre de places,
- explique la position du candidat dans la file (ex. "vos 150 places de
  bourse ne suffiraient à saturer même avec tous les candidats de votre
  mention"),
- couvre séparément la bourse et l'aide/FPP, pour que l'utilisateur
  comprenne pourquoi une filière peut avoir une bourse quasi-nulle mais une
  aide/FPP très élevée (cas fréquent).

### 7.7 Comment l'activer

1. Configurer `MONGODB_URI` dans `backend/.env`.
2. Peupler la collection : `node backend/scripts/seedFilieres.js` (upsert
   idempotent depuis `data/filieresSeed.js`, calcule `concurrenceEstimee`
   automatiquement).
3. Le endpoint `POST /api/simulateur/matching-premium` (authentifié) est
   utilisable immédiatement — payload `{ bacSerie, notes, passionSecteur? }`.
4. Pour en faire la source de vérité de la page `/consultation/resultats`
   du frontend, remplacer l'appel à `matcherFilieresPourBourse()` (moteur
   local) par un `fetch`/`axios` vers ce endpoint.

### 7.8 Limites assumées

- `concurrenceEstimee` reste une **estimation**, pas une donnée officielle
  publiée — elle est recalculée par le script de seed et peut être
  recalibrée si de meilleures données deviennent disponibles.
- Le modèle suppose une distribution des mentions stable d'une année sur
  l'autre ; il ne s'auto-ajuste pas à partir des résultats réels observés
  (piste d'amélioration future : réentraîner les paramètres à partir des
  historiques de classement publiés par le MESRS, s'ils deviennent
  accessibles).
