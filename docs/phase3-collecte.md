# Phase 3 : mesurer si la simulation apprend quelque chose

**Statut : rien n'est collecté.** La question de vérification est en place
après la simulation (`<Quiz part="check">`). Sa réponse est transmise à
`reportAnswer()` dans `lib/quiz-report.ts`, une fonction vide. Ce document
liste les options pour la remplir, **à choisir par toi** ; aucune n'est
déployée.

## Ce qu'on veut savoir

Pour chaque page, la proportion de bonnes réponses à la question de
vérification. Il faut, au mieux, la comparer à la proportion de bonnes
réponses à la prédiction (posée avant la simulation). Pour cela, il suffit de
quatre nombres par page :

| | juste | faux |
|---|---|---|
| prédiction (avant) | n₁ | n₂ |
| vérification (après) | n₃ | n₄ |

Ces compteurs ne permettent pas de suivre une personne : ils ne disent pas si
celui qui s'est trompé avant a réussi après. Pour mesurer le gain
individuellement, il faudrait relier les deux réponses d'un même visiteur. Ce
serait un identifiant, même temporaire, et cela sort de ce que tu as demandé
(« sans identifiant personnel »).

Limites connues, quelle que soit l'option : les deux populations ne sont pas
les mêmes (on peut sauter la prédiction), personne n'est obligé de jouer le
jeu, et la question de vérification n'est pas la même question que la
prédiction. Le chiffre est un indicateur, pas une mesure d'apprentissage.

## Option A : aucune collecte, mesure en TD

`reportAnswer` reste vide. En TD, on fait lire la page, on fait répondre la
prédiction puis la vérification, et on compte à main levée ou sur papier.

- **RGPD** : rien à faire. La page `legal/privacy` est exacte telle quelle.
- **Avantages** : population connue (un groupe de TD), on peut relier avant
  et après sur papier anonyme, et on peut discuter des erreurs à chaud.
- **Inconvénients** : petit effectif, un seul contexte, pas de données sur
  l'usage libre du site.

## Option B : événements Umami

Umami est déjà chargé sur toutes les pages (`app/[locale]/layout.tsx`). La
collecte tiendrait en une ligne :

```ts
window.umami?.track("check-answer", { page: report.module, question: report.question, correct: report.correct });
```

Il faudrait aussi l'appeler pour la prédiction (aujourd'hui son `onResult`
est vide).

- **Avantages** : rien à déployer, et le tableau de bord existe déjà.
- **Ce qui est réellement stocké** : Umami rattache chaque événement à sa
  **session**, l'empreinte IP + user-agent du mois décrite dans
  `legal/privacy`. Ce ne sont donc pas des compteurs anonymes, mais des
  événements pseudonymes reliés à une visite. On pourrait relier la
  prédiction et la vérification d'une même visite (le contraire de « sans
  identifiant personnel »), et le joindre aux pages lues, au pays, à la ville.
- **RGPD, à vérifier** :
  - ajouter cette finalité à `legal/privacy` (« mesurer si les exercices sont
    réussis ») et décrire les données ;
  - vérifier que l'intérêt légitime couvre une finalité pédagogique et pas
    seulement l'audience ;
  - la durée de conservation est aujourd'hui « sans suppression
    automatique », ce qui est le point le plus faible face aux
    recommandations de la CNIL sur la mesure d'audience (durée limitée). C'est
    à régler de toute façon, même sans cette option.

## Option C : compteurs agrégés dans l'API

Un point d'entrée `POST /v1/feedback/answer`, corps
`{ question, part, correct }`, qui incrémente un compteur
`(question, part, correct) → n` dans la base de l'API. Pas d'horodatage par
réponse, pas d'IP en base, pas de session.

- **Avantages** : c'est littéralement le tableau ci-dessus, rien d'autre. On
  ne peut relier aucune réponse à une visite, même en le voulant.
- **Inconvénients** : du code à écrire dans `eigora-api` (point d'entrée,
  table, limite de débit contre le remplissage), donc aussi une décision côté
  API. Le reverse proxy journalise quand même l'IP de chaque requête, comme
  pour tout le site : c'est déjà couvert par les « journaux techniques » de
  `legal/privacy`.
- **RGPD** : les compteurs eux-mêmes ne sont pas des données personnelles. Il
  faut une phrase dans `legal/privacy` (« les réponses aux questions de
  vérification sont comptées, sans être rattachées à une visite »), et
  vérifier que les journaux du proxy pour ce chemin suivent la durée déjà
  annoncée.

## Recommandation

**A tout de suite, C si les chiffres du TD donnent envie d'en savoir plus.**
B est la moins chère à brancher, mais c'est la seule qui stocke plus que ce
qu'on veut savoir, et elle demande de toute façon de reprendre
`legal/privacy`.

## Incohérence trouvée dans les pages légales (indépendante du choix)

`legal/notice` dit :

> Le site ne demande aucune inscription et n'utilise aucun outil de mesure
> d'audience.

(en anglais : « runs no analytics »). Or `legal/privacy` décrit Umami, et
`app/[locale]/layout.tsx` charge bien `analytics.tampipo.fr/script.js` sur
chaque page. Le commentaire en tête de `lib/legal-pages.ts` dit aussi « runs
no analytics ».

Proposition, **non appliquée**, pour la phrase de `notice` :

> Le site ne demande aucune inscription. Il mesure son audience avec un outil
> auto-hébergé, sans cookie ; le détail figure sur la page Confidentialité.

Et dans le commentaire de `lib/legal-pages.ts`, remplacer « runs no
analytics » par « runs self-hosted, cookieless analytics (Umami) ».
