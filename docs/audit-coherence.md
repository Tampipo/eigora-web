# Audit de cohérence : notations, paramètres, unités

État du site sur la branche `feat/phase2-course-structure`, décembre 2026.
**Rien n'a été modifié pour cet audit** : chaque point se termine par une
proposition, à valider avant d'agir.

Méthode : extraction des formules de chaque page `content/en/{qm,statphys}/*.mdx`
(les pages `fr` ont la même structure, vérifiée par `npm run check:course` sur
les pages au gabarit), comptage des symboles, relecture des passages en
contexte, puis comparaison avec les composants et les questions issues de
Mnemo (`content/quizzes/qm.ts`).

## 1. Un même symbole, plusieurs sens

| Symbole | Sens | Où | Gravité |
|---|---|---|---|
| $\sigma$ | $2mV_0a^2/\hbar^2$, force de la barrière | `barrier` (texte, 5 fois) | **forte** |
| $\sigma$ | largeur du paquet gaussien, $\psi \propto e^{-(x-x_0)^2/4\sigma^2}$ | `harmonic` ; curseur de `barrier` | **forte** |
| $\sigma$ | matrices de Pauli | `spin` | faible (contexte distinct) |
| $\beta$ | constante de décroissance hors du puits | `well-bound-states` | moyenne |
| $\beta$ | $1/k_BT$ | `ensembles` | moyenne |
| $T$ | coefficient de transmission | `barrier` | faible (chapitres distincts) |
| $T$ | température | `statphys/*` | faible |
| $R$ | rayon $\sqrt{2mV_0a^2}/\hbar$ du cercle | `well-bound-states` | faible |
| $R$ | état « droite » $\lvert R\rangle$ | `maser` | faible |

**Le cas grave est $\sigma$ sur la page `barrier`** : la même page utilise
$\sigma = 2mV_0a^2/\hbar^2$ dans la formule de $T$, et $\sigma$ pour la largeur
du paquet dans la simulation (curseur, et $\Delta k = 1/2\sigma$). Un étudiant
qui fait l'exercice numérique puis règle le curseur « $\sigma$ » manipule deux
grandeurs différentes sous le même nom.

*Proposition* : garder $\sigma$ pour la largeur du paquet (cohérent avec
`harmonic` et avec `eigora`), et renommer la force de la barrière. Voir le point 2,
qui donne le nom naturel.

## 2. La même combinaison $2mV_0a^2/\hbar^2$, deux noms et deux « $a$ »

| Page | Notation | Ce que désigne $a$ |
|---|---|---|
| `well-bound-states` | $R^2 = 2mV_0a^2/\hbar^2$ | **demi-largeur** du puits ($\lvert x\rvert < a$) |
| `barrier` | $\sigma = 2mV_0a^2/\hbar^2$ | **largeur totale** de la barrière |

La combinaison est la même, mais pas sa signification géométrique : le puits
de largeur totale $L$ a $R^2 = mV_0L^2/2\hbar^2$, la barrière de largeur $L$ a
$\sigma = 2mV_0L^2/\hbar^2$, quatre fois plus. Lues l'une après l'autre (c'est
la chaîne de la phase 1), les deux pages laissent croire que $R^2$ et $\sigma$
sont la même grandeur.

*Proposition* : sur `barrier`, noter la force $R^2$ comme sur la page du puits,
et dire explicitement que $a$ y est la largeur **totale** (ou passer à une
demi-largeur, mais cela changerait les formules et la simulation ; je ne le
recommande pas).

## 3. Nombres d'onde et décroissance

| Page / source | Dans la région permise | Dans la région interdite |
|---|---|---|
| `well-bound-states` | $k$ | $\beta$ |
| `barrier` | $k$ | $\kappa$ |
| questions Mnemo (#618–#663) | $q$ (puits), $k$ | $\kappa$ |

*Proposition* : $\kappa$ partout pour la décroissance (libère $\beta$ pour
$1/k_BT$, et s'accorde avec `barrier` et les notes). Sur la page du puits, cela
touche environ 10 occurrences, plus la figure (`FiniteWellGraphical`, légende
« $Y = \beta a$ »). Garder $k$ dans la région permise ; les questions Mnemo qui
utilisent $q$ peuvent rester telles quelles ou être alignées.

## 4. Unités

- Les simulations travaillent toutes en unités atomiques ($\hbar = m = 1$),
  mais seules `maser`, `schrodinger` (depuis la phase 0) et le tutoriel
  `getting-started` le disent.
- `barrier` donne des valeurs numériques ($V_0 = 3$, $a = 1$, $k_0 = 2$,
  $E(k_0) = 2$) sans préciser l'unité, tout en écrivant les formules avec
  $\hbar$ et $m$. $E = k^2/2$ n'est vrai qu'en unités atomiques.
- `statphys/ensembles` annonce « $k_B = 1$ throughout », mais `coexistence` et
  `monte-carlo` écrivent $k_B$ explicitement (3 et 1 fois). Rien de faux (chaque
  page est cohérente avec elle-même), mais « throughout » laisse croire à une
  convention de chapitre.

*Proposition* : une phrase « Unités » identique en tête de chaque page de
simulation (comme dans `getting-started`), et la convention $k_B = 1$ soit
appliquée à tout le chapitre statphys, soit limitée explicitement à `ensembles`.

## 5. Largeurs et indices des puits

- Puits infini : largeur $L$ (`well-2d` : $L_x$, $L_y$), ou $L = 2a$ dans la
  limite de `well-bound-states`. Les questions Mnemo du test d'entrée de
  `well-bound-states` (#618, #622) utilisent un puits infini sur $[0, a]$, donc
  de largeur $a$, alors que la page appelle $a$ la demi-largeur.
- Indices : $n = 0$ pour le fondamental dans `harmonic` et dans le comptage des
  branches de `well-bound-states` ($X = n\pi/2$) ; $n = 1$ dans `measurement`,
  `orbitals`, `well-2d`, et pour $\phi_n \propto \sin(n\pi x/a)$ dans Mnemo.
  C'est l'usage courant pour chaque système, mais rien ne le dit.

*Proposition* : dans le test d'entrée de `well-bound-states`, réécrire #618 et
#622 sur $[-a, a]$ (ou préciser « largeur $a$ » dans l'énoncé) ; ajouter une
incise « on numérote à partir de $n = 0$ / $1$ » là où une page commence.

## 6. Ordre des paramètres

- Texte : toujours $V_0$ puis $a$ (« $V_0 = 3$, $a = 1$ »). Les composants :
  `BarrierScattering` prend `{ E, V0, a, sigma }` (ordre des curseurs : $E$,
  $V_0$ ; $a$, $\sigma$) ; l'API prend `{ height, width }`. Cohérent.
- `FiniteWellGraphical`, `FiniteWellStates`, `InfiniteLeftWellStates` ne
  prennent que `radius` ($R$) : impossible de régler $V_0$ et $a$ séparément,
  ce qui est voulu (seul $R$ compte), mais à rappeler si un exercice de type
  « règle les curseurs » est ajouté sur cette page.

Pas d'incohérence ici.

## 7. Langue et format des nombres

- Textes anglais codés en dur dans des simulations affichées sur les pages
  françaises : `AmmoniaInversion`, `PositionBins`, `SuperpositionPhases`,
  `WavepacketEvolution` (boutons, légendes, messages de connexion).
  `BarrierScattering` est traduit depuis la phase 1.
- Les nombres affichés par les simulations utilisent le point décimal sur les
  pages françaises (`toFixed`), alors que le texte écrit $0{,}192$. Les
  exercices numériques acceptent la virgule et affichent la réponse au format
  de la langue.

*Proposition* : traduire les quatre composants (même méthode que
`BarrierScattering`), et formater les valeurs affichées selon la langue.

## 8. Opérateurs et notations de Dirac

- Pages : $\hat H$, $\hat A$, kets écrits $\lvert\psi\rangle$.
- Questions Mnemo : $\widehat{H}$, `\ket{}` / `\braket{}{}` (rendus grâce aux
  macros ajoutées à `Tex`).

Le rendu est proche, mais un chapeau large et un chapeau étroit côte à côte
sur la même page se remarquent. *Proposition* : remplacer `\widehat` par
`\hat` dans `content/quizzes/qm.ts` (substitution mécanique).

## 9. Formulations physiques à revoir (hors notation)

Signalées ici parce que rencontrées pendant l'audit ; **non modifiées**.

1. `well-bound-states`, premier paragraphe : le puits infini « se résout par une
   règle : faire tenir un nombre **demi-entier de longueurs d'onde** entre les
   parois ». La condition est $L = n\lambda/2$ : un nombre *entier de
   demi-longueurs d'onde* (soit un nombre de longueurs d'onde multiple de
   $1/2$, entier pour $n$ pair). « Demi-entier » désigne d'ordinaire
   $n + \tfrac12$, ce qui est faux ici. Même tournure en anglais
   (« half-integer number of wavelengths »).
2. Pages légales : `legal/notice` dit que le site « n'utilise aucun outil de
   mesure d'audience » (« runs no analytics »), alors que `legal/privacy`
   décrit Umami, qui est bien chargé par `app/[locale]/layout.tsx`. Le
   commentaire de `lib/legal-pages.ts` dit aussi « runs no analytics ». Voir
   le rapport de phase 3.

## Récapitulatif des propositions, par coût

| # | Changement | Coût | Touche la physique ? |
|---|---|---|---|
| 1, 2 | $\sigma \to R^2$ sur `barrier`, préciser $a$ = largeur totale | faible | notation seulement |
| 3 | $\beta \to \kappa$ sur `well-bound-states` (+ figure) | moyen | notation seulement |
| 4 | phrase « Unités » sur chaque page de simulation | faible | non |
| 5 | réécrire #618, #622 avec la largeur de la page | faible | énoncés de questions |
| 7 | traduire 4 simulations, format des nombres | moyen | non |
| 8 | `\widehat` → `\hat` dans les questions | faible | non |
| 9.1 | « nombre entier de demi-longueurs d'onde » | faible | **oui, à valider** |
| 9.2 | corriger `legal/notice` | faible | non (texte légal) |
