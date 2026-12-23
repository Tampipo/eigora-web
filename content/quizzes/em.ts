// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// Questions of the electromagnetism pages, in both locales. See
// content/quizzes/qm.ts for the format. Written with the pages; awaiting
// validation.

import type { PageQuiz } from "@/lib/quiz";

export type EmQuizModule = "diffraction";

export const EM_QUIZZES: Record<EmQuizModule, PageQuiz> = {
  diffraction: {
    entry: [
      {
        id: "em-diffraction-entry-1",
        statement: {
          en: "Two waves of the same frequency and amplitude reach a point. One of them has travelled $\\lambda/2$ further than the other. What is the intensity there?",
          fr: "Deux ondes de même fréquence et de même amplitude arrivent en un point. L'une a parcouru $\\lambda/2$ de plus que l'autre. Quelle est l'intensité en ce point ?",
        },
        choices: [
          {
            text: {
              en: "Zero: the two waves are opposite at every instant",
              fr: "Nulle : les deux ondes sont opposées à chaque instant",
            },
            correct: true,
          },
          {
            text: {
              en: "The sum of the two intensities: energies add up",
              fr: "La somme des deux intensités : les énergies s'ajoutent",
            },
          },
          {
            text: {
              en: "It goes from zero to a maximum as time passes",
              fr: "Elle passe de zéro à un maximum au cours du temps",
            },
          },
          {
            text: {
              en: "Half of the maximum, since the delay is half a wavelength",
              fr: "La moitié du maximum, puisque le retard est d'une demi-longueur d'onde",
            },
          },
        ],
        explanation: {
          en: "Half a wavelength is a phase shift of $\\pi$: one wave is always the opposite of the other, and their sum is zero at every instant. Intensities add up only when the phase between the two waves keeps changing at random.",
          fr: "Une demi-longueur d'onde fait un déphasage de $\\pi$ : une onde est toujours l'opposée de l'autre, et leur somme est nulle à chaque instant. Les intensités ne s'ajoutent que si la phase entre les deux ondes change sans cesse au hasard.",
        },
      },
      {
        id: "em-diffraction-entry-2",
        statement: {
          en: "Two identical waves arrive in phase. Each of them alone would give the intensity $I_0$. What is the intensity when both are there?",
          fr: "Deux ondes identiques arrivent en phase. Chacune, seule, donnerait l'intensité $I_0$. Quelle est l'intensité quand les deux sont là ?",
        },
        choices: [
          { text: { en: "$4I_0$", fr: "$4I_0$" }, correct: true },
          { text: { en: "$2I_0$", fr: "$2I_0$" } },
          { text: { en: "$\\sqrt{2}\\,I_0$", fr: "$\\sqrt{2}\\,I_0$" } },
          { text: { en: "$I_0$", fr: "$I_0$" } },
        ],
        explanation: {
          en: "Amplitudes add up, then the sum is squared: $(E+E)^2 = 4E^2$. The extra energy is taken from the places where the waves cancel.",
          fr: "On ajoute les amplitudes, puis on élève au carré : $(E+E)^2 = 4E^2$. L'énergie en plus est prise aux endroits où les ondes se compensent.",
        },
      },
      {
        id: "em-diffraction-entry-3",
        statement: {
          en: "A function equals 1 on an interval of width $a$ and 0 elsewhere. Its width $a$ is divided by two. What happens to its Fourier transform?",
          fr: "Une fonction vaut 1 sur un intervalle de largeur $a$ et 0 ailleurs. On divise sa largeur $a$ par deux. Que devient sa transformée de Fourier ?",
        },
        choices: [
          {
            text: { en: "It becomes twice as wide", fr: "Elle devient deux fois plus large" },
            correct: true,
          },
          { text: { en: "It becomes twice as narrow", fr: "Elle devient deux fois plus étroite" } },
          {
            text: {
              en: "It keeps its width and only becomes weaker",
              fr: "Elle garde sa largeur et devient seulement plus faible",
            },
          },
          { text: { en: "It is shifted", fr: "Elle est décalée" } },
        ],
        explanation: {
          en: "The transform is proportional to $\\sin(\\alpha a/2)/(\\alpha a/2)$, whose first zero is at $\\alpha = 2\\pi/a$: half the width, a zero twice as far. It does become weaker too, since the area is halved, but its width changes.",
          fr: "La transformée est proportionnelle à $\\sin(\\alpha a/2)/(\\alpha a/2)$, dont le premier zéro est en $\\alpha = 2\\pi/a$ : largeur divisée par deux, zéro deux fois plus loin. Elle devient aussi plus faible, puisque l'aire est divisée par deux, mais sa largeur change bien.",
        },
      },
    ],
    trap: {
      id: "em-diffraction-trap",
      statement: {
        en: "Light goes through two slits of width $a = 2\\lambda$ whose centres are $d = 3\\lambda$ apart. Each slit is then narrowed to $a = 1\\lambda$, without moving its centre. What changes in the pattern far away?",
        fr: "De la lumière traverse deux fentes de largeur $a = 2\\lambda$, dont les centres sont distants de $d = 3\\lambda$. On réduit ensuite chaque fente à $a = 1\\lambda$, sans déplacer son centre. Qu'est-ce qui change dans le motif, très loin ?",
      },
      choices: [
        {
          text: {
            en: "The dark fringes stay where they are, but the light spreads over a wider angle",
            fr: "Les franges sombres restent où elles sont, mais la lumière s'étale sur un angle plus large",
          },
          correct: true,
        },
        {
          text: {
            en: "The whole pattern gets narrower, since the slits do",
            fr: "Tout le motif se resserre, comme les fentes",
          },
        },
        {
          text: {
            en: "The fringes move apart, since the gap between the slits has grown",
            fr: "Les franges s'écartent, puisque l'espace entre les fentes a grandi",
          },
        },
        {
          text: {
            en: "Nothing but the brightness: less light gets through",
            fr: "Rien, sauf la luminosité : il passe moins de lumière",
          },
        },
      ],
      explanation: {
        en: "The dark fringes come from the delay between the two slits, set by the distance $d$ between their centres: they do not move. The width $a$ sets the angle over which each slit sends its light, and this angle grows when $a$ shrinks: the first zero of the dashed curve goes from $\\sin\\theta = 1/2$ to $\\sin\\theta = 1$.",
        fr: "Les franges sombres viennent du retard entre les deux fentes, fixé par la distance $d$ entre leurs centres : elles ne bougent pas. La largeur $a$ fixe l'angle sur lequel chaque fente envoie sa lumière, et cet angle grandit quand $a$ diminue : le premier zéro de la courbe en tirets passe de $\\sin\\theta = 1/2$ à $\\sin\\theta = 1$.",
      },
    },
    check: {
      id: "em-diffraction-check",
      statement: {
        en: "The width and the spacing of the slits are kept, but there are now six slits instead of two. What changes in the pattern far away?",
        fr: "On garde la largeur et l'espacement des fentes, mais il y en a maintenant six au lieu de deux. Qu'est-ce qui change dans le motif, très loin ?",
      },
      choices: [
        {
          text: {
            en: "The bright peaks stay in the same directions and become much thinner",
            fr: "Les pics brillants restent dans les mêmes directions et deviennent beaucoup plus fins",
          },
          correct: true,
        },
        {
          text: {
            en: "There are three times as many bright peaks, three times closer",
            fr: "Il y a trois fois plus de pics brillants, trois fois plus serrés",
          },
        },
        {
          text: {
            en: "The bright peaks stay in the same directions and become wider, since the lit region is wider",
            fr: "Les pics brillants restent dans les mêmes directions et s'élargissent, puisque la zone éclairée est plus large",
          },
        },
        {
          text: {
            en: "The light spreads over a wider angle",
            fr: "La lumière s'étale sur un angle plus large",
          },
        },
      ],
      explanation: {
        en: "In the direction of a peak, neighbouring slits are late by a whole number of wavelengths: this depends on $d$ only. A little to the side, the six delays add up and the waves cancel sooner than with two slits, hence peaks of width about $\\lambda/(Nd)$. The angle covered by the light depends on $a$, which has not changed.",
        fr: "Dans la direction d'un pic, deux fentes voisines sont décalées d'un nombre entier de longueurs d'onde : cela ne dépend que de $d$. Un peu à côté, les retards des six fentes s'accumulent et les ondes se compensent plus tôt qu'avec deux fentes, d'où des pics de largeur $\\lambda/(Nd)$ environ. L'angle couvert par la lumière dépend de $a$, qui n'a pas changé.",
      },
    },
    exercises: [
      {
        id: "em-diffraction-1",
        kind: "numeric",
        statement: {
          en: "A single slit has a width $a = 2\\lambda$. At which angle from the axis, in degrees, does its light vanish for the first time? Check it on the figure with $N = 1$.",
          fr: "Une fente unique a une largeur $a = 2\\lambda$. À quel angle de l'axe, en degrés, sa lumière s'annule-t-elle pour la première fois ? Vérifiez-le sur la figure avec $N = 1$.",
        },
        answer: 30,
        tolerance: 1,
        hints: [
          {
            en: "Pair each point of the upper half of the slit with the point $a/2$ below it.",
            fr: "Associez chaque point de la moitié haute de la fente au point situé $a/2$ plus bas.",
          },
        ],
        explanation: {
          en: "The light vanishes when each point of the upper half cancels the point $a/2$ below it, that is when their path difference $(a/2)\\sin\\theta$ equals $\\lambda/2$. Hence $\\sin\\theta = \\lambda/a = 1/2$ and $\\theta = 30°$.",
          fr: "La lumière s'annule quand chaque point de la moitié haute compense le point situé $a/2$ plus bas, donc quand leur différence de marche $(a/2)\\sin\\theta$ vaut $\\lambda/2$. D'où $\\sin\\theta = \\lambda/a = 1/2$ et $\\theta = 30°$.",
        },
      },
      {
        id: "em-diffraction-2",
        kind: "numeric",
        statement: {
          en: "Between two neighbouring large peaks of a pattern, you count three small bumps. How many slits are there?",
          fr: "Entre deux grands pics voisins d'un motif, vous comptez trois petites bosses. Combien y a-t-il de fentes ?",
        },
        answer: 5,
        tolerance: 0,
        explanation: {
          en: "Between two large peaks, $N$ slits give $N-1$ zeros, hence $N-2$ small bumps: here $N = 5$. The zeros are the directions where the $N$ waves share out a whole number of turns evenly and cancel.",
          fr: "Entre deux grands pics, $N$ fentes donnent $N-1$ zéros, donc $N-2$ petites bosses : ici $N = 5$. Les zéros sont les directions où les $N$ ondes se répartissent régulièrement sur un nombre entier de tours et se compensent.",
        },
      },
      {
        id: "em-diffraction-3",
        statement: {
          en: "In the pattern of a grating, the peaks of order 1 and 2 are visible, the peak of order 3 is missing, and those of order 4 and 5 are there. What does this tell you?",
          fr: "Dans le motif d'un réseau, on voit les pics d'ordre 1 et 2, celui d'ordre 3 manque, et ceux d'ordre 4 et 5 sont là. Qu'en déduit-on ?",
        },
        choices: [
          {
            text: {
              en: "The spacing is three times the width: $d = 3a$",
              fr: "L'espacement vaut trois fois la largeur : $d = 3a$",
            },
            correct: true,
          },
          { text: { en: "There are three slits", fr: "Il y a trois fentes" } },
          {
            text: {
              en: "The spacing is three wavelengths: $d = 3\\lambda$",
              fr: "L'espacement vaut trois longueurs d'onde : $d = 3\\lambda$",
            },
          },
          {
            text: {
              en: "The screen is too close for this peak to have formed",
              fr: "L'écran est trop proche pour que ce pic se soit formé",
            },
          },
        ],
        explanation: {
          en: "The order 3 is in the direction $\\sin\\theta = 3\\lambda/d$. It is missing because a single slit sends nothing there: its first zero, $\\sin\\theta = \\lambda/a$, falls exactly on it. Hence $3/d = 1/a$. All the slits agree in this direction, but they agree on zero.",
          fr: "L'ordre 3 est dans la direction $\\sin\\theta = 3\\lambda/d$. Il manque parce qu'une fente seule n'y envoie rien : son premier zéro, $\\sin\\theta = \\lambda/a$, tombe exactement dessus. D'où $3/d = 1/a$. Toutes les fentes sont d'accord dans cette direction, mais sur la valeur zéro.",
        },
      },
      {
        id: "em-diffraction-4",
        statement: {
          en: "A laser beam of wavelength $0.5\\ \\mu\\text{m}$ lights an opening $1\\ \\text{cm}$ wide. From about which distance does a screen show the far pattern?",
          fr: "Un faisceau laser de longueur d'onde $0{,}5\\ \\mu\\text{m}$ éclaire une ouverture large de $1\\ \\text{cm}$. À partir de quelle distance, environ, un écran montre-t-il le motif lointain ?",
        },
        choices: [
          { text: { en: "200 m", fr: "200 m" }, correct: true },
          { text: { en: "20 cm", fr: "20 cm" } },
          { text: { en: "A few micrometres", fr: "Quelques micromètres" } },
          {
            text: {
              en: "A few centimetres, a few times the opening",
              fr: "Quelques centimètres, soit quelques fois l'ouverture",
            },
          },
        ],
        explanation: {
          en: "$L^2/\\lambda = (10^{-2})^2 / (5\\times10^{-7}) = 200\\ \\text{m}$. Neither the wavelength alone nor the size of the opening alone gives the answer. Closer, the screen shows a spot of the size of the opening, with ripples near its edges.",
          fr: "$L^2/\\lambda = (10^{-2})^2 / (5\\times10^{-7}) = 200\\ \\text{m}$. Ni la longueur d'onde seule ni la taille de l'ouverture seule ne donnent la réponse. Plus près, l'écran montre une tache de la taille de l'ouverture, avec des ondulations près des bords.",
        },
      },
      {
        id: "em-diffraction-5",
        kind: "numeric",
        statement: {
          en: "A green laser ($\\lambda = 532\\ \\text{nm}$) goes through two slits. On a wall $2\\ \\text{m}$ away, the bright fringes are $5\\ \\text{mm}$ apart. What is the distance between the slits, in millimetres?",
          fr: "Un laser vert ($\\lambda = 532\\ \\text{nm}$) traverse deux fentes. Sur un mur à $2\\ \\text{m}$, les franges brillantes sont espacées de $5\\ \\text{mm}$. Quelle est la distance entre les fentes, en millimètres ?",
        },
        answer: 0.213,
        tolerance: 0.005,
        hints: [
          {
            en: "The angles are small: on the wall, $\\sin\\theta \\approx x/z$.",
            fr: "Les angles sont petits : sur le mur, $\\sin\\theta \\approx x/z$.",
          },
        ],
        explanation: {
          en: "The peaks are separated by $\\lambda/d$ in $\\sin\\theta$, hence by $\\lambda z/d$ on the wall. Calling $i = 5\\ \\text{mm}$ this separation, and with every length in metres: $d = \\dfrac{\\lambda z}{i} = \\dfrac{532\\times10^{-9} \\times 2}{5\\times10^{-3}} = 2.13\\times10^{-4}\\ \\text{m}$, that is $0.213\\ \\text{mm}$. The wall is far enough: for slits this close, $L^2/\\lambda$ is about ten centimetres.",
          fr: "Les pics sont séparés de $\\lambda/d$ en $\\sin\\theta$, donc de $\\lambda z/d$ sur le mur. En notant $i = 5\\ \\text{mm}$ cet écart, et avec toutes les longueurs en mètres : $d = \\dfrac{\\lambda z}{i} = \\dfrac{532\\times10^{-9} \\times 2}{5\\times10^{-3}} = 2{,}13\\times10^{-4}\\ \\text{m}$, soit $0{,}213\\ \\text{mm}$. Le mur est bien assez loin : pour des fentes aussi proches, $L^2/\\lambda$ vaut une dizaine de centimètres.",
        },
      },
    ],
  },
};
