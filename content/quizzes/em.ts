// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// Questions of the electromagnetism pages, in both locales. See
// content/quizzes/qm.ts for the format. Written with the pages; awaiting
// validation.

import type { PageQuiz } from "@/lib/quiz";

export type EmQuizModule = "light" | "propagation" | "approximations" | "polarisation" | "maxwell" | "radiation" | "diffraction";

export const EM_QUIZZES: Record<EmQuizModule, PageQuiz> = {
  light: {
    entry: [
      {
        id: "em-light-entry-1",
        statement: {
          en: "What are the modulus and the argument of $1 + i$?",
          fr: "Quels sont le module et l'argument de $1 + i$ ?",
        },
        choices: [
          { text: { en: "$\\sqrt2$ and $\\pi/4$", fr: "$\\sqrt2$ et $\\pi/4$" }, correct: true },
          { text: { en: "$2$ and $\\pi/4$", fr: "$2$ et $\\pi/4$" } },
          { text: { en: "$1$ and $\\pi/2$", fr: "$1$ et $\\pi/2$" } },
          { text: { en: "$\\sqrt2$ and $\\pi/2$", fr: "$\\sqrt2$ et $\\pi/2$" } },
        ],
        explanation: {
          en: "$|1+i| = \\sqrt{1^2+1^2} = \\sqrt2$, and the arrow from $0$ to $1+i$ is halfway between the two axes: $\\pi/4$. Hence $1+i = \\sqrt2\\,e^{i\\pi/4}$.",
          fr: "$|1+i| = \\sqrt{1^2+1^2} = \\sqrt2$, et la flèche de $0$ à $1+i$ est à mi-chemin entre les deux axes : $\\pi/4$. Donc $1+i = \\sqrt2\\,e^{i\\pi/4}$.",
        },
      },
      {
        id: "em-light-entry-2",
        statement: {
          en: "What is the real part of $A\\,e^{i\\varphi}\\,e^{-i\\omega t}$, with $A$ real?",
          fr: "Quelle est la partie réelle de $A\\,e^{i\\varphi}\\,e^{-i\\omega t}$, avec $A$ réel ?",
        },
        choices: [
          {
            text: { en: "$A\\cos(\\omega t - \\varphi)$", fr: "$A\\cos(\\omega t - \\varphi)$" },
            correct: true,
          },
          { text: { en: "$A\\cos(\\omega t + \\varphi)$", fr: "$A\\cos(\\omega t + \\varphi)$" } },
          { text: { en: "$A\\sin(\\omega t - \\varphi)$", fr: "$A\\sin(\\omega t - \\varphi)$" } },
          {
            text: {
              en: "$A\\cos\\varphi\\,\\cos\\omega t$",
              fr: "$A\\cos\\varphi\\,\\cos\\omega t$",
            },
          },
        ],
        explanation: {
          en: "The product is $A\\,e^{i(\\varphi - \\omega t)}$, whose real part is $A\\cos(\\varphi - \\omega t)$. The cosine is even, so this is also $A\\cos(\\omega t - \\varphi)$: an oscillation late by $\\varphi$.",
          fr: "Le produit vaut $A\\,e^{i(\\varphi - \\omega t)}$, de partie réelle $A\\cos(\\varphi - \\omega t)$. Le cosinus est pair, c'est donc aussi $A\\cos(\\omega t - \\varphi)$ : une oscillation en retard de $\\varphi$.",
        },
      },
      {
        id: "em-light-entry-3",
        statement: {
          en: "Orange light has a wavelength of $600\\ \\text{nm}$. How many times per second does its field oscillate? ($c = 3\\times10^8\\ \\text{m/s}$)",
          fr: "Une lumière orange a une longueur d'onde de $600\\ \\text{nm}$. Combien de fois par seconde son champ oscille-t-il ? ($c = 3\\times10^8\\ \\text{m/s}$)",
        },
        choices: [
          { text: { en: "$5\\times10^{14}$", fr: "$5\\times10^{14}$" }, correct: true },
          { text: { en: "$180$", fr: "$180$" } },
          { text: { en: "$5\\times10^{5}$", fr: "$5\\times10^{5}$" } },
          { text: { en: "$2\\times10^{-15}$", fr: "$2\\times10^{-15}$" } },
        ],
        explanation: {
          en: "The wave moves by one wavelength per oscillation, so $f = c/\\lambda = \\dfrac{3\\times10^8\\ \\text{m/s}}{6\\times10^{-7}\\ \\text{m}} = 5\\times10^{14}\\ \\text{Hz}$. The answer $2\\times10^{-15}$ is the duration of one oscillation, in seconds.",
          fr: "L'onde avance d'une longueur d'onde par oscillation, donc $f = c/\\lambda = \\dfrac{3\\times10^8\\ \\text{m/s}}{6\\times10^{-7}\\ \\text{m}} = 5\\times10^{14}\\ \\text{Hz}$. La réponse $2\\times10^{-15}$ est la durée d'une oscillation, en secondes.",
        },
      },
    ],
    trap: {
      id: "em-light-trap",
      statement: {
        en: "Two beams from the same laser light the same point. Each one alone gives the intensity $I_0$. What can the intensity be when both are there?",
        fr: "Deux faisceaux issus du même laser éclairent le même point. Chacun, seul, y donne l'intensité $I_0$. Que peut valoir l'intensité quand les deux sont là ?",
      },
      choices: [
        {
          text: {
            en: "Any value from $0$ to $4I_0$, depending on their phases",
            fr: "N'importe quelle valeur de $0$ à $4I_0$, selon leurs phases",
          },
          correct: true,
        },
        { text: { en: "$2I_0$: the energies add up", fr: "$2I_0$ : les énergies s'ajoutent" } },
        {
          text: {
            en: "Any value from $I_0$ to $2I_0$: adding light cannot darken",
            fr: "N'importe quelle valeur de $I_0$ à $2I_0$ : ajouter de la lumière ne peut pas assombrir",
          },
        },
        {
          text: {
            en: "Any value from $0$ to $2I_0$",
            fr: "N'importe quelle valeur de $0$ à $2I_0$",
          },
        },
      ],
      explanation: {
        en: "It is the fields that add up. In phase, the amplitude doubles and the intensity is $4I_0$. Opposite, the sum is zero at every instant: light plus light gives darkness. The value $2I_0$ is only the average over all phases.",
        fr: "Ce sont les champs qui s'ajoutent. En phase, l'amplitude double et l'intensité vaut $4I_0$. Opposés, leur somme est nulle à tout instant : lumière plus lumière donne du noir. La valeur $2I_0$ n'est que la moyenne sur toutes les phases.",
      },
    },
    check: {
      id: "em-light-check",
      statement: {
        en: "A single plane wave crosses two points A and B. B is $\\lambda/2$ further than A in the direction of the wave. What can be said of the field at these two points?",
        fr: "Une seule onde plane traverse deux points A et B. B est situé $\\lambda/2$ plus loin que A dans la direction de l'onde. Que dire du champ en ces deux points ?",
      },
      choices: [
        {
          text: {
            en: "It is opposite at every instant, and the intensity is the same",
            fr: "Il est opposé à chaque instant, et l'intensité est la même",
          },
          correct: true,
        },
        {
          text: {
            en: "It is opposite at every instant, and one of the two points is dark",
            fr: "Il est opposé à chaque instant, et l'un des deux points est sombre",
          },
        },
        {
          text: {
            en: "It is the same at every instant, since the wave does not change shape",
            fr: "Il est le même à chaque instant, puisque l'onde ne se déforme pas",
          },
        },
        {
          text: {
            en: "It is always zero, since the two values cancel",
            fr: "Il est toujours nul, puisque les deux valeurs se compensent",
          },
        },
      ],
      explanation: {
        en: "The phase grows by half a turn between A and B: the two arrows are opposite and turn together. But they are at two different places, so nothing cancels. Each point sees the same oscillation, half a period apart, hence the same intensity.",
        fr: "La phase augmente d'un demi-tour entre A et B : les deux flèches sont opposées et tournent ensemble. Mais elles sont en deux endroits différents, donc rien ne se compense. Chaque point voit la même oscillation, à une demi-période d'écart, donc la même intensité.",
      },
    },
    exercises: [
      {
        id: "em-light-1",
        kind: "numeric",
        statement: {
          en: "Two waves of the same frequency travel, one at $+30°$ and the other at $-30°$ from the $z$ axis, the horizontal of the map. Where they cross, they draw dark lines parallel to this axis. What distance separates two neighbouring dark lines, in wavelengths? To check, set $\\theta = 30°$ on the figure with two waves and show the intensity.",
          fr: "Deux ondes de même fréquence se propagent, l'une à $+30°$ et l'autre à $-30°$ de l'axe $z$, l'horizontale de la carte. En se croisant, elles dessinent des lignes sombres parallèles à cet axe. Quelle distance sépare deux lignes sombres voisines, en longueurs d'onde ? Pour vérifier, réglez $\\theta = 30°$ sur la figure à deux ondes et affichez l'intensité.",
        },
        answer: 1,
        tolerance: 0.02,
        explanation: {
          en: "At a height $x$ above the axis, the two waves have a phase difference $2kx\\sin\\theta$. From one dark line to the next, it grows by $2\\pi$. With $k = 2\\pi/\\lambda$, this happens when moving up by $d = \\dfrac{\\lambda}{2\\sin\\theta} = \\dfrac{\\lambda}{2\\times 0.5} = \\lambda$. The closest lines are obtained at $\\theta = 90°$, for two waves facing each other: they are then $\\lambda/2$ apart.",
          fr: "À une hauteur $x$ au-dessus de l'axe, les deux ondes ont un déphasage $2kx\\sin\\theta$. D'une ligne sombre à la suivante, il augmente de $2\\pi$. Avec $k = 2\\pi/\\lambda$, il faut donc monter de $d = \\dfrac{\\lambda}{2\\sin\\theta} = \\dfrac{\\lambda}{2\\times 0{,}5} = \\lambda$. Les lignes les plus serrées s'obtiennent à $\\theta = 90°$, pour deux ondes face à face : elles sont alors distantes de $\\lambda/2$.",
        },
      },
      {
        id: "em-light-2",
        kind: "numeric",
        statement: {
          en: "Two waves of amplitudes $1$ and $0.5$ interfere. By what factor is the brightest point more intense than the darkest one?",
          fr: "Deux ondes d'amplitudes $1$ et $0{,}5$ interfèrent. Combien de fois le point le plus lumineux est-il plus intense que le plus sombre ?",
        },
        answer: 9,
        tolerance: 0.1,
        hints: [
          {
            en: "Add or subtract the amplitudes first, then square.",
            fr: "Additionnez ou soustrayez d'abord les amplitudes, puis élevez au carré.",
          },
        ],
        explanation: {
          en: "$I_{\\max} = (1+0.5)^2 = 2.25$ and $I_{\\min} = (1-0.5)^2 = 0.25$, a ratio of $9$. The second wave carries only a quarter of the intensity of the first, and yet the contrast is strong.",
          fr: "$I_{\\max} = (1+0{,}5)^2 = 2{,}25$ et $I_{\\min} = (1-0{,}5)^2 = 0{,}25$, soit un rapport de $9$. La seconde onde ne porte que le quart de l'intensité de la première, et pourtant le contraste est fort.",
        },
      },
      {
        id: "em-light-3",
        statement: {
          en: "At a point, two waves have the complex amplitudes $E_1 = 1$ and $E_2 = i$. What is the intensity?",
          fr: "En un point, deux ondes ont pour amplitudes complexes $E_1 = 1$ et $E_2 = i$. Quelle est l'intensité ?",
        },
        choices: [
          { text: { en: "2", fr: "2" }, correct: true },
          { text: { en: "4", fr: "4" } },
          { text: { en: "0", fr: "0" } },
          { text: { en: "1", fr: "1" } },
        ],
        explanation: {
          en: "$|1+i|^2 = 2 = I_1 + I_2$. The two arrows are perpendicular, $\\cos\\Delta\\varphi = 0$: at this point, and only because of this phase, the intensities add up.",
          fr: "$|1+i|^2 = 2 = I_1 + I_2$. Les deux flèches sont perpendiculaires, $\\cos\\Delta\\varphi = 0$ : en ce point, et seulement à cause de cette phase, les intensités s'ajoutent.",
        },
      },
      {
        id: "em-light-4",
        statement: {
          en: "Three waves of the same amplitude reach a point. Can they put it out completely?",
          fr: "Trois ondes de même amplitude arrivent en un point. Peuvent-elles l'éteindre complètement ?",
        },
        choices: [
          {
            text: {
              en: "Yes, if their phases are a third of a turn apart",
              fr: "Oui, si leurs phases sont séparées d'un tiers de tour",
            },
            correct: true,
          },
          {
            text: {
              en: "No: two of them cancel and the third one remains",
              fr: "Non : deux se compensent et il reste la troisième",
            },
          },
          {
            text: {
              en: "No: it takes an even number of waves",
              fr: "Non : il faut un nombre pair d'ondes",
            },
          },
          {
            text: {
              en: "Yes, if all three are opposite to one another",
              fr: "Oui, si elles sont toutes les trois opposées deux à deux",
            },
          },
        ],
        hints: [
          {
            en: "Place the three arrows tip to tail.",
            fr: "Mettez les trois flèches bout à bout.",
          },
        ],
        explanation: {
          en: "Tip to tail, three arrows of the same length turned by 120° from one another draw a triangle and come back to the start: the sum is zero. They cannot all be opposite to one another: two arrows opposite to the same third one are equal.",
          fr: "Bout à bout, trois flèches de même longueur tournées de 120° l'une par rapport à l'autre dessinent un triangle et reviennent au départ : la somme est nulle. Elles ne peuvent pas être toutes opposées deux à deux : deux flèches opposées à une même troisième sont égales.",
        },
      },
      {
        id: "em-light-5",
        statement: {
          en: "Two waves of intensity $I_0$ make fringes on a detector much wider than the fringes. What average intensity does it measure, compared with two independent lamps of intensity $I_0$ each?",
          fr: "Deux ondes d'intensité $I_0$ font des franges sur un détecteur bien plus large que les franges. Quelle intensité moyenne mesure-t-il, comparée à celle de deux lampes indépendantes d'intensité $I_0$ chacune ?",
        },
        choices: [
          { text: { en: "The same, $2I_0$", fr: "La même, $2I_0$" }, correct: true },
          { text: { en: "More: $4I_0$", fr: "Plus : $4I_0$" } },
          {
            text: {
              en: "Less, since some areas are dark",
              fr: "Moins, puisque des zones sont noires",
            },
          },
          {
            text: {
              en: "It depends on the phase between the two waves",
              fr: "Cela dépend de la phase entre les deux ondes",
            },
          },
        ],
        explanation: {
          en: "The intensity goes from $0$ to $4I_0$ along the fringes, and averages to $2I_0$ over them. Interference moves the light, it neither creates nor destroys any. Changing the phase shifts the fringes, which does not change this average.",
          fr: "L'intensité varie de $0$ à $4I_0$ le long des franges, et vaut $2I_0$ en moyenne. Les interférences déplacent la lumière, elles n'en créent ni n'en détruisent. Changer la phase décale les franges, ce qui ne change pas cette moyenne.",
        },
      },
    ],
  },
  propagation: {
    entry: [
      {
        id: "em-propagation-entry-1",
        statement: {
          en: "A plane wave of wavelength $\\lambda$ travels in a direction tilted by $\\theta$ from the $z$ axis. It is written $e^{i(\\alpha x + \\gamma z)}$, with $k = 2\\pi/\\lambda$. What are $\\alpha$ and $\\gamma$?",
          fr: "Une onde plane de longueur d'onde $\\lambda$ se propage dans une direction inclinée de $\\theta$ par rapport à l'axe $z$. On l'écrit $e^{i(\\alpha x + \\gamma z)}$, avec $k = 2\\pi/\\lambda$. Que valent $\\alpha$ et $\\gamma$ ?",
        },
        choices: [
          {
            text: {
              en: "$\\alpha = k\\sin\\theta$ and $\\gamma = k\\cos\\theta$",
              fr: "$\\alpha = k\\sin\\theta$ et $\\gamma = k\\cos\\theta$",
            },
            correct: true,
          },
          {
            text: {
              en: "$\\alpha = k\\cos\\theta$ and $\\gamma = k\\sin\\theta$",
              fr: "$\\alpha = k\\cos\\theta$ et $\\gamma = k\\sin\\theta$",
            },
          },
          {
            text: {
              en: "$\\alpha = k\\tan\\theta$ and $\\gamma = k$",
              fr: "$\\alpha = k\\tan\\theta$ et $\\gamma = k$",
            },
          },
          {
            text: {
              en: "$\\alpha = \\theta$ and $\\gamma = k$",
              fr: "$\\alpha = \\theta$ et $\\gamma = k$",
            },
          },
        ],
        explanation: {
          en: "They are the two components of the wave vector, whose length is $k$ whatever the direction. For $\\theta = 0$ the wave moves along $z$: $\\alpha = 0$ and $\\gamma = k$. In every case $\\alpha^2 + \\gamma^2 = k^2$.",
          fr: "Ce sont les deux composantes du vecteur d'onde, dont la longueur vaut $k$ quelle que soit la direction. Pour $\\theta = 0$, l'onde avance selon $z$ : $\\alpha = 0$ et $\\gamma = k$. Dans tous les cas, $\\alpha^2 + \\gamma^2 = k^2$.",
        },
      },
      {
        id: "em-propagation-entry-2",
        statement: {
          en: "A complex amplitude $E$ is multiplied by $e^{i\\varphi}$, with $\\varphi$ real. What happens to the intensity $|E|^2$?",
          fr: "On multiplie une amplitude complexe $E$ par $e^{i\\varphi}$, avec $\\varphi$ réel. Que devient l'intensité $|E|^2$ ?",
        },
        choices: [
          { text: { en: "It does not change", fr: "Elle ne change pas" }, correct: true },
          {
            text: {
              en: "It is multiplied by $\\cos^2\\varphi$",
              fr: "Elle est multipliée par $\\cos^2\\varphi$",
            },
          },
          {
            text: {
              en: "It is multiplied by $e^{2i\\varphi}$",
              fr: "Elle est multipliée par $e^{2i\\varphi}$",
            },
          },
          {
            text: {
              en: "It vanishes when $\\varphi = \\pi$",
              fr: "Elle s'annule quand $\\varphi = \\pi$",
            },
          },
        ],
        explanation: {
          en: "$|e^{i\\varphi}| = 1$: the phase turns, the modulus stays. For a single wave this phase cannot be seen. It matters only once several waves are added.",
          fr: "$|e^{i\\varphi}| = 1$ : la phase tourne, le module reste. Pour une onde seule, cette phase ne se voit pas. Elle ne compte que lorsqu'on additionne plusieurs ondes.",
        },
      },
      {
        id: "em-propagation-entry-3",
        statement: {
          en: "Two Gaussian functions of $x$ have widths of $1$ and $5$. Which one needs the widest range of $\\alpha$ to be written as a sum of exponentials $e^{i\\alpha x}$?",
          fr: "Deux gaussiennes en $x$ ont pour largeurs $1$ et $5$. Laquelle demande le plus grand intervalle de $\\alpha$ pour s'écrire comme une somme d'exponentielles $e^{i\\alpha x}$ ?",
        },
        choices: [
          { text: { en: "The one of width 1", fr: "Celle de largeur 1" }, correct: true },
          { text: { en: "The one of width 5", fr: "Celle de largeur 5" } },
          {
            text: {
              en: "The same range for both: they have the same shape",
              fr: "Le même intervalle pour les deux : elles ont la même forme",
            },
          },
          {
            text: {
              en: "Neither: one value is enough for a Gaussian",
              fr: "Aucune : une seule valeur suffit pour une gaussienne",
            },
          },
        ],
        explanation: {
          en: "A narrow function varies fast, and only exponentials with a large $\\alpha$ vary fast. The two widths are inverse to each other: five times narrower in $x$, five times wider in $\\alpha$.",
          fr: "Une fonction étroite varie vite, et seules les exponentielles de grand $\\alpha$ varient vite. Les deux largeurs sont inverses l'une de l'autre : cinq fois plus étroite en $x$, cinq fois plus large en $\\alpha$.",
        },
      },
    ],
    trap: {
      id: "em-propagation-trap",
      statement: {
        en: "Light goes through a slit $4\\lambda$ wide and makes a spot on a screen $16\\lambda$ away. To get a thinner spot, the slit is narrowed to $1\\lambda$. What happens to the spot?",
        fr: "De la lumière traverse une fente large de $4\\lambda$ et forme une tache sur un écran à $16\\lambda$. Pour obtenir une tache plus fine, on réduit la fente à $1\\lambda$. Que fait la tache ?",
      },
      choices: [
        {
          text: { en: "It becomes much wider", fr: "Elle devient beaucoup plus large" },
          correct: true,
        },
        {
          text: {
            en: "It becomes four times thinner, like the slit",
            fr: "Elle devient quatre fois plus fine, comme la fente",
          },
        },
        {
          text: {
            en: "It becomes thinner, but less than four times",
            fr: "Elle devient plus fine, mais moins de quatre fois",
          },
        },
        {
          text: {
            en: "It keeps its width and only gets dimmer",
            fr: "Elle garde sa largeur et devient seulement moins lumineuse",
          },
        },
      ],
      explanation: {
        en: "It goes from $4.6\\lambda$ to $15.8\\lambda$. A slit four times narrower needs plane waves four times more tilted, and over $16\\lambda$ these waves have had room to come apart. The spot would follow the slit only very close to the plate.",
        fr: "Elle passe de $4{,}6\\lambda$ à $15{,}8\\lambda$. Une fente quatre fois plus étroite demande des ondes planes quatre fois plus inclinées, et sur $16\\lambda$ ces ondes ont eu la place de se séparer. La tache ne suivrait la fente que tout près de la plaque.",
      },
    },
    check: {
      id: "em-propagation-check",
      statement: {
        en: "Two beams are made of plane waves that are all in phase at the same point. The first uses tilts up to $5°$, the second up to $20°$. Which beam is the thinnest at this point, and which one $25\\lambda$ further?",
        fr: "Deux faisceaux sont faits d'ondes planes toutes en phase en un même point. Le premier utilise des inclinaisons jusqu'à $5°$, le second jusqu'à $20°$. Lequel est le plus fin en ce point, et lequel l'est $25\\lambda$ plus loin ?",
      },
      choices: [
        {
          text: {
            en: "The second at the start, the first further on",
            fr: "Le second au départ, le premier plus loin",
          },
          correct: true,
        },
        { text: { en: "The first at both places", fr: "Le premier aux deux endroits" } },
        { text: { en: "The second at both places", fr: "Le second aux deux endroits" } },
        {
          text: {
            en: "The first at the start, the second further on",
            fr: "Le premier au départ, le second plus loin",
          },
        },
      ],
      explanation: {
        en: "The more the waves are tilted, the shorter the distance over which they can cancel around the point: the second beam starts thinner. But its waves separate faster, and it ends up wider. You can check it on the figure with 5° and 20°.",
        fr: "Plus les ondes sont inclinées, plus elles peuvent s'annuler à courte distance du point : le second faisceau part plus fin. Mais ses ondes se séparent plus vite, et il finit plus large. Vous pouvez le vérifier sur la figure avec 5° et 20°.",
      },
    },
    exercises: [
      {
        id: "em-propagation-1",
        kind: "numeric",
        statement: {
          en: "A plane wave is tilted by $30°$ from the $z$ axis. Along $x$, in the plane $z = 0$, what is the distance between two crests, in wavelengths?",
          fr: "Une onde plane est inclinée de $30°$ par rapport à l'axe $z$. Le long de $x$, dans le plan $z = 0$, quelle est la distance entre deux crêtes, en longueurs d'onde ?",
        },
        answer: 2,
        tolerance: 0.05,
        hints: [
          {
            en: "The field varies as $e^{i\\alpha x}$ in this plane, with $\\alpha = k\\sin\\theta$.",
            fr: "Dans ce plan, le champ varie comme $e^{i\\alpha x}$, avec $\\alpha = k\\sin\\theta$.",
          },
        ],
        explanation: {
          en: "The period along $x$ is $2\\pi/\\alpha = \\lambda/\\sin\\theta = 2\\lambda$. It is never shorter than $\\lambda$, reached at $90°$: this is why details finer than $\\lambda$ cannot be carried by waves that travel.",
          fr: "La période selon $x$ vaut $2\\pi/\\alpha = \\lambda/\\sin\\theta = 2\\lambda$. Elle n'est jamais plus courte que $\\lambda$, atteint à $90°$ : c'est pour cela que des détails plus fins que $\\lambda$ ne peuvent pas être portés par des ondes qui se propagent.",
        },
      },
      {
        id: "em-propagation-2",
        statement: {
          en: "A beam travels freely over $100\\lambda$ and gets much wider. How has $|F(\\alpha)|^2$ changed, the light carried by each plane wave?",
          fr: "Un faisceau se propage librement sur $100\\lambda$ et s'élargit beaucoup. Comment a changé $|F(\\alpha)|^2$, la lumière portée par chaque onde plane ?",
        },
        choices: [
          { text: { en: "It has not changed", fr: "Elle n'a pas changé" }, correct: true },
          {
            text: {
              en: "It has become narrower in $\\alpha$, since the beam is wider in $x$",
              fr: "Elle s'est resserrée en $\\alpha$, puisque le faisceau est plus large en $x$",
            },
          },
          {
            text: {
              en: "It has become wider in $\\alpha$, since the light has spread",
              fr: "Elle s'est élargie en $\\alpha$, puisque la lumière s'est étalée",
            },
          },
          {
            text: {
              en: "It has moved towards large $\\alpha$",
              fr: "Elle s'est déplacée vers les grands $\\alpha$",
            },
          },
        ],
        hints: [
          {
            en: "What does going from $z = 0$ to $z$ do to each plane wave?",
            fr: "Que fait le passage de $z = 0$ à $z$ à chaque onde plane ?",
          },
        ],
        explanation: {
          en: "Each $F(\\alpha)$ is multiplied by $e^{i\\gamma z}$, whose modulus is 1. The directions and their shares of light are fixed at the start. The beam gets wider because the phases no longer match, not because the waves have changed. A wide field with a wide $F$ is possible: it is a field whose phase varies along $x$.",
          fr: "Chaque $F(\\alpha)$ est multiplié par $e^{i\\gamma z}$, de module 1. Les directions et leur part de lumière sont fixées au départ. Le faisceau s'élargit parce que les phases ne s'accordent plus, pas parce que les ondes ont changé. Un champ large avec un $F$ large est possible : c'est un champ dont la phase varie le long de $x$.",
        },
      },
      {
        id: "em-propagation-3",
        statement: {
          en: "A pinhole camera has no lens: a hole in a box, and a film $20\\ \\text{cm}$ behind it. With $\\lambda = 0.5\\ \\mu\\text{m}$, which hole gives the sharpest picture?",
          fr: "Un sténopé est un appareil photo sans lentille : un trou dans une boîte, et un film $20\\ \\text{cm}$ derrière. Avec $\\lambda = 0{,}5\\ \\mu\\text{m}$, quel trou donne l'image la plus nette ?",
        },
        choices: [
          {
            text: { en: "About $0.3\\ \\text{mm}$", fr: "Environ $0{,}3\\ \\text{mm}$" },
            correct: true,
          },
          { text: { en: "The smallest possible one", fr: "Le plus petit possible" } },
          { text: { en: "About $3\\ \\mu\\text{m}$", fr: "Environ $3\\ \\mu\\text{m}$" } },
          { text: { en: "About $3\\ \\text{mm}$", fr: "Environ $3\\ \\text{mm}$" } },
        ],
        explanation: {
          en: "Each point of the scene makes a spot on the film, and we want the thinnest one: $a \\approx \\sqrt{\\lambda z} = \\sqrt{5\\times10^{-7} \\times 0.2} = 3.2\\times10^{-4}\\ \\text{m}$, that is $0.3\\ \\text{mm}$. A smaller hole gives a darker and blurrier picture. The rule gives the order of magnitude only: for a round hole, the factor in front of the root is a little different.",
          fr: "Chaque point de la scène fait une tache sur le film, et on cherche la plus fine : $a \\approx \\sqrt{\\lambda z} = \\sqrt{5\\times10^{-7} \\times 0{,}2} = 3{,}2\\times10^{-4}\\ \\text{m}$, soit $0{,}3\\ \\text{mm}$. Un trou plus petit donne une image plus sombre et plus floue. La règle ne donne que l'ordre de grandeur : pour un trou rond, le facteur devant la racine est un peu différent.",
        },
      },
      {
        id: "em-propagation-4",
        statement: {
          en: "A plate carries very fine parallel lines, one every $\\lambda/2$. It is lit head-on. What does a screen show $10\\lambda$ behind it?",
          fr: "Une plaque porte des traits parallèles très fins, un tous les $\\lambda/2$. On l'éclaire de face. Que montre un écran placé $10\\lambda$ derrière ?",
        },
        choices: [
          {
            text: {
              en: "Uniform light, with no trace of the lines",
              fr: "Un éclairement uniforme, sans trace des traits",
            },
            correct: true,
          },
          {
            text: {
              en: "The lines, as sharp as on the plate",
              fr: "Les traits, aussi nets que sur la plaque",
            },
          },
          {
            text: {
              en: "The lines, blurred but still visible",
              fr: "Les traits, flous mais encore visibles",
            },
          },
          { text: { en: "Two peaks at $\\pm 30°$", fr: "Deux pics à $\\pm 30°$" } },
        ],
        explanation: {
          en: "A pattern of period $\\lambda/2$ contains only $\\alpha = 0$, $\\pm 2k$, $\\pm 4k$ and so on. All but the first exceed $k$: they are evanescent waves, gone within one wavelength. Only the wave $\\alpha = 0$ is left, which is uniform.",
          fr: "Un motif de période $\\lambda/2$ ne contient que $\\alpha = 0$, $\\pm 2k$, $\\pm 4k$, etc. Tous sauf le premier dépassent $k$ : ce sont des ondes évanescentes, éteintes en moins d'une longueur d'onde. Il ne reste que l'onde $\\alpha = 0$, qui est uniforme.",
        },
      },
      {
        id: "em-propagation-5",
        kind: "numeric",
        statement: {
          en: "Astronomers send laser pulses to the Moon ($z = 384\\,000\\ \\text{km}$, $\\lambda = 0.5\\ \\mu\\text{m}$). According to the rule $a \\approx \\sqrt{\\lambda z}$, which beam width at the start, in metres, gives the thinnest spot on the Moon?",
          fr: "Des astronomes envoient des impulsions laser vers la Lune ($z = 384\\,000\\ \\text{km}$, $\\lambda = 0{,}5\\ \\mu\\text{m}$). D'après la règle $a \\approx \\sqrt{\\lambda z}$, quelle largeur de faisceau au départ, en mètres, donne la tache la plus fine sur la Lune ?",
        },
        answer: 13.9,
        tolerance: 0.5,
        hints: [
          {
            en: "Put every length in metres first: $z = 3.84\\times10^{8}\\ \\text{m}$.",
            fr: "Mettez d'abord toutes les longueurs en mètres : $z = 3{,}84\\times10^{8}\\ \\text{m}$.",
          },
        ],
        explanation: {
          en: "$\\sqrt{\\lambda z} = \\sqrt{5\\times10^{-7}\\ \\text{m} \\times 3.84\\times10^{8}\\ \\text{m}} = \\sqrt{192\\ \\text{m}^2} \\approx 13.9\\ \\text{m}$. No telescope is that wide. With a $1\\ \\text{m}$ beam, the spot is $\\lambda z/a \\approx 190\\ \\text{m}$ wide at best, and the atmosphere makes it a few kilometres.",
          fr: "$\\sqrt{\\lambda z} = \\sqrt{5\\times10^{-7}\\ \\text{m} \\times 3{,}84\\times10^{8}\\ \\text{m}} = \\sqrt{192\\ \\text{m}^2} \\approx 13{,}9\\ \\text{m}$. Aucun télescope n'est aussi large. Avec un faisceau de $1\\ \\text{m}$, la tache fait au mieux $\\lambda z/a \\approx 190\\ \\text{m}$, et l'atmosphère l'élargit à quelques kilomètres.",
        },
      },
    ],
  },
  approximations: {
    entry: [
      {
        id: "em-approximations-entry-1",
        statement: {
          en: "A wave travels an extra distance of $\\lambda/4$. By how much does its phase $kr$ change?",
          fr: "Une onde parcourt une distance supplémentaire de $\\lambda/4$. De combien change sa phase $kr$ ?",
        },
        choices: [
          { text: { en: "$\\pi/2$", fr: "$\\pi/2$" }, correct: true },
          { text: { en: "$\\pi/4$", fr: "$\\pi/4$" } },
          { text: { en: "$\\pi$", fr: "$\\pi$" } },
          {
            text: {
              en: "It depends on the distance already travelled",
              fr: "Cela dépend de la distance déjà parcourue",
            },
          },
        ],
        explanation: {
          en: "$k = 2\\pi/\\lambda$, so one wavelength is a full turn and a quarter of a wavelength is a quarter of a turn. The distance already travelled plays no part.",
          fr: "$k = 2\\pi/\\lambda$ : une longueur d'onde fait un tour complet, un quart de longueur d'onde un quart de tour. La distance déjà parcourue ne joue aucun rôle.",
        },
      },
      {
        id: "em-approximations-entry-2",
        statement: {
          en: "What is $\\sqrt{100^2 + 10^2}$, to within $0.01$, without a calculator?",
          fr: "Combien vaut $\\sqrt{100^2 + 10^2}$, à $0{,}01$ près, sans calculatrice ?",
        },
        choices: [
          { text: { en: "100.50", fr: "100,50" }, correct: true },
          { text: { en: "101.00", fr: "101,00" } },
          { text: { en: "105.00", fr: "105,00" } },
          { text: { en: "110.00", fr: "110,00" } },
        ],
        explanation: {
          en: "$\\sqrt{z^2 + x^2} \\approx z + x^2/2z = 100 + 100/200 = 100.5$. The next term, $-x^4/8z^3$, is only $-0.00125$. This expansion is the starting point of the whole page.",
          fr: "$\\sqrt{z^2 + x^2} \\approx z + x^2/2z = 100 + 100/200 = 100{,}5$. Le terme suivant, $-x^4/8z^3$, ne vaut que $-0{,}00125$. Ce développement est le point de départ de toute la page.",
        },
      },
      {
        id: "em-approximations-entry-3",
        statement: {
          en: "Light of wavelength $\\lambda$ goes through a slit of width $a = 10\\lambda$. Over which angle, roughly, does it spread far away?",
          fr: "De la lumière de longueur d'onde $\\lambda$ traverse une fente de largeur $a = 10\\lambda$. Sur quel angle, environ, s'étale-t-elle au loin ?",
        },
        choices: [
          { text: { en: "0.1 radian", fr: "0,1 radian" }, correct: true },
          { text: { en: "10 radians", fr: "10 radians" } },
          { text: { en: "0.01 radian", fr: "0,01 radian" } },
          {
            text: {
              en: "It does not spread: the slit is wider than the wavelength",
              fr: "Elle ne s'étale pas : la fente est plus large que la longueur d'onde",
            },
          },
        ],
        explanation: {
          en: "The angle is about $\\lambda/a = 0.1$ radian, that is $6°$. The wider the slit, the less tilted the waves it is made of.",
          fr: "L'angle est d'environ $\\lambda/a = 0{,}1$ radian, soit $6°$. Plus la fente est large, moins les ondes qui la composent sont inclinées.",
        },
      },
    ],
    trap: {
      id: "em-approximations-trap",
      statement: {
        en: "To compute the field of a wavelet at a distance $r = 1000.5\\,\\lambda$, someone uses $r \\approx 1000\\,\\lambda$ everywhere in $\\dfrac{e^{ikr}}{\\sqrt r}$. What is the value of the field they find?",
        fr: "Pour calculer le champ d'une ondelette à la distance $r = 1000{,}5\\,\\lambda$, quelqu'un prend $r \\approx 1000\\,\\lambda$ partout dans $\\dfrac{e^{ikr}}{\\sqrt r}$. Que vaut le champ trouvé ?",
      },
      choices: [
        {
          text: { en: "The opposite of the true field", fr: "L'opposé du vrai champ" },
          correct: true,
        },
        { text: { en: "The true field, to within 0.05%", fr: "Le vrai champ, à 0,05 % près" } },
        { text: { en: "The true field, to within 5%", fr: "Le vrai champ, à 5 % près" } },
        { text: { en: "Half of the true field", fr: "La moitié du vrai champ" } },
      ],
      explanation: {
        en: "The amplitude $1/\\sqrt r$ is right to 0.025%. But the phase $kr$ has lost $2\\pi \\times 0.5 = \\pi$, half a turn: the sign is wrong. For a phase, the error must be compared with $\\lambda$, not with $r$.",
        fr: "L'amplitude $1/\\sqrt r$ est juste à 0,025 % près. Mais la phase $kr$ a perdu $2\\pi \\times 0{,}5 = \\pi$, un demi-tour : le signe est faux. Pour une phase, l'erreur se compare à $\\lambda$, pas à $r$.",
      },
    },
    check: {
      id: "em-approximations-check",
      statement: {
        en: "For a slit of $1\\lambda$, $a^2/\\lambda$ is only $1\\lambda$. Yet at $40\\lambda$, Fraunhofer is still off by about 7%. Why?",
        fr: "Pour une fente de $1\\lambda$, $a^2/\\lambda$ ne vaut que $1\\lambda$. Pourtant, à $40\\lambda$, Fraunhofer se trompe encore d'environ 7 %. Pourquoi ?",
      },
      choices: [
        {
          text: {
            en: "Because part of the light leaves at large angles, and moving away does not make them smaller",
            fr: "Parce qu'une partie de la lumière part avec de grands angles, et que s'éloigner ne les réduit pas",
          },
          correct: true,
        },
        {
          text: {
            en: "Because the screen is still too close: one has to wait for $z \\gg a^2/\\lambda$",
            fr: "Parce que l'écran est encore trop proche : il faut attendre $z \\gg a^2/\\lambda$",
          },
        },
        {
          text: {
            en: "Because a slit this narrow lets evanescent waves reach the screen",
            fr: "Parce qu'une fente aussi étroite laisse des ondes évanescentes atteindre l'écran",
          },
        },
        {
          text: {
            en: "Because the field is weak, so the relative error is large",
            fr: "Parce que le champ est faible, donc l'erreur relative est grande",
          },
        },
      ],
      explanation: {
        en: "Fraunhofer needs a far screen and small angles. The first condition is met forty times over, the second is not: a slit of $1\\lambda$ sends light up to about $90°$. Fresnel, which only needs small angles, has exactly the same defect here.",
        fr: "Fraunhofer demande un écran loin et des angles petits. La première condition est remplie quarante fois, la seconde ne l'est pas : une fente de $1\\lambda$ envoie de la lumière jusque vers $90°$. Fresnel, qui ne demande que des angles petits, a ici exactement le même défaut.",
      },
    },
    exercises: [
      {
        id: "em-approximations-1",
        kind: "numeric",
        statement: {
          en: "A slit $0.2\\ \\text{mm}$ wide is lit by light of wavelength $500\\ \\text{nm}$. What is the distance $a^2/\\lambda$, in centimetres?",
          fr: "Une fente large de $0{,}2\\ \\text{mm}$ est éclairée par une lumière de longueur d'onde $500\\ \\text{nm}$. Que vaut la distance $a^2/\\lambda$, en centimètres ?",
        },
        answer: 8,
        tolerance: 0.1,
        hints: [
          {
            en: "In metres, $a = 2\\times10^{-4}$ and $\\lambda = 5\\times10^{-7}$.",
            fr: "En mètres, $a = 2\\times10^{-4}$ et $\\lambda = 5\\times10^{-7}$.",
          },
        ],
        explanation: {
          en: "$\\dfrac{(2\\times10^{-4}\\ \\text{m})^2}{5\\times10^{-7}\\ \\text{m}} = \\dfrac{4\\times10^{-8}}{5\\times10^{-7}}\\ \\text{m} = 0.08\\ \\text{m}$, that is $8\\ \\text{cm}$. On a table one metre long, the far pattern is there without any effort.",
          fr: "$\\dfrac{(2\\times10^{-4}\\ \\text{m})^2}{5\\times10^{-7}\\ \\text{m}} = \\dfrac{4\\times10^{-8}}{5\\times10^{-7}}\\ \\text{m} = 0{,}08\\ \\text{m}$, soit $8\\ \\text{cm}$. Sur une table d'un mètre, le motif lointain s'observe sans effort.",
        },
      },
      {
        id: "em-approximations-2",
        statement: {
          en: "The slit is kept, but red light ($\\lambda = 700\\ \\text{nm}$) replaces violet light ($\\lambda = 350\\ \\text{nm}$). What happens to the distance from which Fraunhofer is good?",
          fr: "On garde la fente, mais on remplace une lumière violette ($\\lambda = 350\\ \\text{nm}$) par une rouge ($\\lambda = 700\\ \\text{nm}$). Que devient la distance à partir de laquelle Fraunhofer est bon ?",
        },
        choices: [
          { text: { en: "It is divided by 2", fr: "Elle est divisée par 2" }, correct: true },
          { text: { en: "It is multiplied by 2", fr: "Elle est multipliée par 2" } },
          { text: { en: "It is divided by 4", fr: "Elle est divisée par 4" } },
          {
            text: {
              en: "It does not change: it depends on the slit only",
              fr: "Elle ne change pas : elle ne dépend que de la fente",
            },
          },
        ],
        explanation: {
          en: "$a^2/\\lambda$ is inversely proportional to $\\lambda$. For a longer wavelength, the same path difference $x'^2/2z$ is a smaller fraction of a turn, so it can be neglected sooner.",
          fr: "$a^2/\\lambda$ est inversement proportionnel à $\\lambda$. Pour une longueur d'onde plus grande, la même différence de chemin $x'^2/2z$ représente une plus petite fraction de tour : on peut la négliger plus tôt.",
        },
      },
      {
        id: "em-approximations-3",
        statement: {
          en: "Behind a slit, $a^2/\\lambda = 1\\ \\text{m}$. A screen goes from $20\\ \\text{m}$ to $40\\ \\text{m}$. How does the pattern change, close to the axis?",
          fr: "Derrière une fente, $a^2/\\lambda = 1\\ \\text{m}$. Un écran passe de $20\\ \\text{m}$ à $40\\ \\text{m}$. Comment change le motif, près de l'axe ?",
        },
        choices: [
          {
            text: {
              en: "Same shape, twice as wide and dimmer",
              fr: "Même forme, deux fois plus large et moins lumineux",
            },
            correct: true,
          },
          {
            text: {
              en: "Same shape, same width, dimmer",
              fr: "Même forme, même largeur, moins lumineux",
            },
          },
          { text: { en: "The dark fringes fill up", fr: "Les franges sombres se remplissent" } },
          {
            text: {
              en: "Same shape, four times as wide",
              fr: "Même forme, quatre fois plus large",
            },
          },
        ],
        explanation: {
          en: "Both screens are far. The field depends on $x$ only through $kx/z$: at twice the distance, each detail is found at twice the $x$. The same light covers twice the width, so it is twice as dim.",
          fr: "Les deux écrans sont loin. Le champ ne dépend de $x$ que par $kx/z$ : à distance double, chaque détail se retrouve à un $x$ double. La même lumière couvre une largeur double, elle est donc deux fois moins intense.",
        },
      },
      {
        id: "em-approximations-4",
        statement: {
          en: "In Fresnel's approximation, the shape of the pattern depends only on the number $a^2/\\lambda z$. A slit of $4\\lambda$ is seen on a screen at $16\\lambda$. Which setup gives the same pattern, up to a scale factor?",
          fr: "Dans l'approximation de Fresnel, la forme du motif ne dépend que du nombre $a^2/\\lambda z$. On observe une fente de $4\\lambda$ sur un écran à $16\\lambda$. Quel montage donne le même motif, à l'échelle près ?",
        },
        choices: [
          {
            text: {
              en: "A slit of $8\\lambda$, screen at $64\\lambda$",
              fr: "Une fente de $8\\lambda$, écran à $64\\lambda$",
            },
            correct: true,
          },
          {
            text: {
              en: "A slit of $8\\lambda$, screen at $32\\lambda$",
              fr: "Une fente de $8\\lambda$, écran à $32\\lambda$",
            },
          },
          {
            text: {
              en: "A slit of $4\\lambda$, screen at $64\\lambda$",
              fr: "Une fente de $4\\lambda$, écran à $64\\lambda$",
            },
          },
          {
            text: {
              en: "A slit of $2\\lambda$, screen at $8\\lambda$",
              fr: "Une fente de $2\\lambda$, écran à $8\\lambda$",
            },
          },
        ],
        explanation: {
          en: "The number is $16/16 = 1$ at the start. With $8\\lambda$ and $64\\lambda$ it is $64/64 = 1$. Doubling both lengths, as with the screen at $32\\lambda$, gives $64/32 = 2$: the wavelength has not doubled with the rest.",
          fr: "Le nombre vaut $16/16 = 1$ au départ. Avec $8\\lambda$ et $64\\lambda$, il vaut $64/64 = 1$. Doubler les deux longueurs, comme avec l'écran à $32\\lambda$, donne $64/32 = 2$ : la longueur d'onde, elle, n'a pas doublé.",
        },
      },
      {
        id: "em-approximations-5",
        kind: "numeric",
        statement: {
          en: "To measure the far pattern of a radio telescope $100\\ \\text{m}$ wide at $\\lambda = 21\\ \\text{cm}$, a transmitter must be placed beyond $a^2/\\lambda$. How far is that, in kilometres?",
          fr: "Pour mesurer le motif lointain d'un radiotélescope de $100\\ \\text{m}$ de large à $\\lambda = 21\\ \\text{cm}$, il faut placer un émetteur au-delà de $a^2/\\lambda$. À quelle distance, en kilomètres ?",
        },
        answer: 47.6,
        tolerance: 1,
        explanation: {
          en: "$\\dfrac{(100\\ \\text{m})^2}{0.21\\ \\text{m}} = 47\\,600\\ \\text{m}$, that is $47.6\\ \\text{km}$. No mast can do it, so astronomers use distant radio sources in the sky, which are always far enough.",
          fr: "$\\dfrac{(100\\ \\text{m})^2}{0{,}21\\ \\text{m}} = 47\\,600\\ \\text{m}$, soit $47{,}6\\ \\text{km}$. Aucun mât ne convient : on utilise des sources radio du ciel, toujours assez lointaines.",
        },
      },
    ],
  },
  polarisation: {
    entry: [
      {
        id: "em-polarisation-entry-1",
        statement: {
          en: "A vector of length $E$ makes an angle $\\theta$ with an axis. What is its component along this axis?",
          fr: "Un vecteur de longueur $E$ fait un angle $\\theta$ avec un axe. Quelle est sa composante le long de cet axe ?",
        },
        choices: [
          { text: { en: "$E\\cos\\theta$", fr: "$E\\cos\\theta$" }, correct: true },
          { text: { en: "$E\\sin\\theta$", fr: "$E\\sin\\theta$" } },
          { text: { en: "$E\\cos^2\\theta$", fr: "$E\\cos^2\\theta$" } },
          { text: { en: "$E/\\cos\\theta$", fr: "$E/\\cos\\theta$" } },
        ],
        explanation: {
          en: "It is the length of the projection: all of $E$ for $\\theta = 0$, nothing for $\\theta = 90°$. The square of the cosine appears only when going to the intensity.",
          fr: "C'est la longueur de la projection : tout $E$ pour $\\theta = 0$, rien pour $\\theta = 90°$. Le carré du cosinus n'apparaît que lorsqu'on passe à l'intensité.",
        },
      },
      {
        id: "em-polarisation-entry-2",
        statement: {
          en: "A point moves with $x = \\cos\\omega t$ and $y = \\sin\\omega t$. What path does it follow?",
          fr: "Un point se déplace avec $x = \\cos\\omega t$ et $y = \\sin\\omega t$. Quel chemin suit-il ?",
        },
        choices: [
          { text: { en: "A circle", fr: "Un cercle" }, correct: true },
          { text: { en: "A line at 45°", fr: "Une droite à 45°" } },
          { text: { en: "A sine curve", fr: "Une sinusoïde" } },
          { text: { en: "A spiral", fr: "Une spirale" } },
        ],
        explanation: {
          en: "$x^2 + y^2 = 1$ at every instant. The two oscillations have the same amplitude and are a quarter of a period apart. With $y = \\cos\\omega t$, without delay, the point would stay on a line at 45°.",
          fr: "$x^2 + y^2 = 1$ à chaque instant. Les deux oscillations ont la même amplitude et un quart de période d'écart. Avec $y = \\cos\\omega t$, sans retard, le point resterait sur une droite à 45°.",
        },
      },
      {
        id: "em-polarisation-entry-3",
        statement: {
          en: "What does multiplying a complex amplitude by $i$ do to the oscillation $\\mathrm{Re}[E\\,e^{-i\\omega t}]$?",
          fr: "Que fait la multiplication d'une amplitude complexe par $i$ à l'oscillation $\\mathrm{Re}[E\\,e^{-i\\omega t}]$ ?",
        },
        choices: [
          {
            text: {
              en: "It delays it by a quarter of a period",
              fr: "Elle la retarde d'un quart de période",
            },
            correct: true,
          },
          { text: { en: "It reverses its sign", fr: "Elle change son signe" } },
          {
            text: {
              en: "It stops it: the field becomes imaginary",
              fr: "Elle l'arrête : le champ devient imaginaire",
            },
          },
          {
            text: { en: "It delays it by half a period", fr: "Elle la retarde d'une demi-période" },
          },
        ],
        explanation: {
          en: "$i = e^{i\\pi/2}$, so $E\\,e^{-i\\omega t}$ becomes $E\\,e^{-i(\\omega t - \\pi/2)}$: the same oscillation, a quarter of a turn late.",
          fr: "$i = e^{i\\pi/2}$, donc $E\\,e^{-i\\omega t}$ devient $E\\,e^{-i(\\omega t - \\pi/2)}$ : la même oscillation, en retard d'un quart de tour.",
        },
      },
    ],
    trap: {
      id: "em-polarisation-trap",
      statement: {
        en: "Two polarisers with perpendicular axes let no light through. A third one is slipped between them, with its axis at 45°. What happens?",
        fr: "Deux polariseurs dont les axes sont perpendiculaires ne laissent rien passer. On en glisse un troisième entre les deux, avec son axe à 45°. Que se passe-t-il ?",
      },
      choices: [
        { text: { en: "Some light gets through", fr: "De la lumière passe" }, correct: true },
        {
          text: {
            en: "Still nothing: a polariser can only remove light",
            fr: "Toujours rien : un polariseur ne peut qu'enlever de la lumière",
          },
        },
        { text: { en: "All the light gets through", fr: "Toute la lumière passe" } },
        { text: { en: "It depends on the wavelength", fr: "Cela dépend de la longueur d'onde" } },
      ],
      explanation: {
        en: "A polariser does remove light, but it also changes the direction of the field that is left. Behind the middle one, the field is at 45°: it is no longer perpendicular to the last axis, and part of it gets through. A quarter of the light that left the first polariser comes out.",
        fr: "Un polariseur enlève bien de la lumière, mais il change aussi la direction du champ qui reste. Derrière celui du milieu, le champ est à 45° : il n'est plus perpendiculaire au dernier axe, et une partie passe. Il sort le quart de la lumière qui avait franchi le premier polariseur.",
      },
    },
    check: {
      id: "em-polarisation-check",
      statement: {
        en: "Circular light goes through a polariser, which is slowly turned. How does the intensity behind it change?",
        fr: "Une lumière circulaire traverse un polariseur que l'on tourne lentement. Comment varie l'intensité derrière lui ?",
      },
      choices: [
        {
          text: {
            en: "It does not change: half of the light always gets through",
            fr: "Elle ne varie pas : la moitié de la lumière passe toujours",
          },
          correct: true,
        },
        {
          text: {
            en: "It follows $\\cos^2\\theta$ and vanishes at some angle",
            fr: "Elle suit $\\cos^2\\theta$ et s'annule pour un certain angle",
          },
        },
        {
          text: {
            en: "It does not change: all the light always gets through",
            fr: "Elle ne varie pas : toute la lumière passe toujours",
          },
        },
        {
          text: {
            en: "Nothing ever gets through: the light has no axis",
            fr: "Rien ne passe jamais : la lumière n'a pas d'axe",
          },
        },
      ],
      explanation: {
        en: "The field turns, so it has the same amplitude along every axis, and it is the sum of two equal perpendicular parts. The polariser keeps one of them, whatever its angle: half of the intensity. The light behind it is linear.",
        fr: "Le champ tourne : il a la même amplitude le long de tous les axes, et il est la somme de deux parts perpendiculaires égales. Le polariseur en garde une, quel que soit son angle : la moitié de l'intensité. La lumière qui sort est rectiligne.",
      },
    },
    exercises: [
      {
        id: "em-polarisation-1",
        kind: "numeric",
        statement: {
          en: "Linear light reaches a polariser whose axis is at $60°$ from the field. What percentage of the intensity gets through?",
          fr: "Une lumière rectiligne arrive sur un polariseur dont l'axe est à $60°$ du champ. Quel pourcentage de l'intensité passe ?",
        },
        answer: 25,
        tolerance: 0.5,
        explanation: {
          en: "Malus's law gives $\\cos^2 60° = 0.5^2 = 0.25$, that is $25\\,\\%$. Half of the amplitude gets through, but the intensity is its square.",
          fr: "La loi de Malus donne $\\cos^2 60° = 0{,}5^2 = 0{,}25$, soit $25\\,\\%$. La moitié de l'amplitude passe, mais l'intensité en est le carré.",
        },
      },
      {
        id: "em-polarisation-2",
        statement: {
          en: "$E_x$ and $E_y$ have the same amplitude, and $E_y$ is late by $\\delta = 180°$. What is the polarisation?",
          fr: "$E_x$ et $E_y$ ont la même amplitude, et $E_y$ a un retard $\\delta = 180°$. Quelle est la polarisation ?",
        },
        choices: [
          {
            text: { en: "Linear, at $-45°$ from $x$", fr: "Rectiligne, à $-45°$ de $x$" },
            correct: true,
          },
          { text: { en: "Linear, at $+45°$ from $x$", fr: "Rectiligne, à $+45°$ de $x$" } },
          { text: { en: "Left circular", fr: "Circulaire gauche" } },
          {
            text: {
              en: "None: the two components cancel",
              fr: "Aucune : les deux composantes se compensent",
            },
          },
        ],
        explanation: {
          en: "Half a turn late means opposite sign: $E_y = -E_x$ at every instant, a line at $-45°$. The two components cannot cancel, since they are perpendicular.",
          fr: "Un demi-tour de retard change le signe : $E_y = -E_x$ à chaque instant, soit une droite à $-45°$. Les deux composantes ne peuvent pas se compenser, puisqu'elles sont perpendiculaires.",
        },
      },
      {
        id: "em-polarisation-3",
        kind: "numeric",
        statement: {
          en: "Light polarised along $x$ goes through nine polarisers in a row, at $10°$, $20°$, and so on up to $90°$. What percentage of the intensity comes out, polarised along $y$?",
          fr: "Une lumière polarisée selon $x$ traverse neuf polariseurs à la suite, à $10°$, $20°$, et ainsi de suite jusqu'à $90°$. Quel pourcentage de l'intensité sort, polarisée selon $y$ ?",
        },
        answer: 75.9,
        tolerance: 1,
        hints: [
          {
            en: "Each polariser is at $10°$ from the light it receives.",
            fr: "Chaque polariseur est à $10°$ de la lumière qu'il reçoit.",
          },
        ],
        explanation: {
          en: "Each one lets $\\cos^2 10° = 0.970$ through, and there are nine: $0.970^9 \\approx 0.76$, that is $76\\,\\%$. With a single polariser at $90°$, nothing would come out. The smaller the steps, the closer to $100\\,\\%$.",
          fr: "Chacun transmet $\\cos^2 10° = 0{,}970$, et il y en a neuf : $0{,}970^9 \\approx 0{,}76$, soit $76\\,\\%$. Avec un seul polariseur à $90°$, rien ne sortirait. Plus les pas sont petits, plus on s'approche de $100\\,\\%$.",
        },
      },
      {
        id: "em-polarisation-4",
        statement: {
          en: "Linear light goes through a quarter-wave plate whose fast axis is parallel to the field. What comes out?",
          fr: "Une lumière rectiligne traverse une lame quart d'onde dont l'axe rapide est parallèle au champ. Qu'obtient-on à la sortie ?",
        },
        choices: [
          {
            text: { en: "The same linear light", fr: "La même lumière rectiligne" },
            correct: true,
          },
          { text: { en: "Circular light", fr: "Une lumière circulaire" } },
          {
            text: {
              en: "Linear light turned by $90°$",
              fr: "Une lumière rectiligne tournée de $90°$",
            },
          },
          { text: { en: "Nothing", fr: "Rien" } },
        ],
        explanation: {
          en: "The plate delays the component perpendicular to its axis, and here there is none. To get circular light, the field must have two equal components on the axes of the plate, hence $45°$.",
          fr: "La lame retarde la composante perpendiculaire à son axe, et ici il n'y en a pas. Pour obtenir une circulaire, le champ doit avoir deux composantes égales sur les axes de la lame, donc être à $45°$.",
        },
      },
      {
        id: "em-polarisation-5",
        statement: {
          en: "A plate is half-wave for green light of wavelength $500\\ \\text{nm}$. What is it for infrared light of wavelength $1000\\ \\text{nm}$, if the speeds in the crystal are the same?",
          fr: "Une lame est demi-onde pour une lumière verte de longueur d'onde $500\\ \\text{nm}$. Qu'est-elle pour un infrarouge de longueur d'onde $1000\\ \\text{nm}$, si les vitesses dans le cristal sont les mêmes ?",
        },
        choices: [
          { text: { en: "A quarter-wave plate", fr: "Une lame quart d'onde" }, correct: true },
          {
            text: {
              en: "A half-wave plate: it is a property of the plate",
              fr: "Une lame demi-onde : c'est une propriété de la lame",
            },
          },
          {
            text: {
              en: "A plate with no effect, a whole wave late",
              fr: "Une lame sans effet, en retard d'une onde entière",
            },
          },
          { text: { en: "A polariser", fr: "Un polariseur" } },
        ],
        explanation: {
          en: "The slow component comes out late by a fixed distance, here $250\\ \\text{nm}$. That is half of $500\\ \\text{nm}$, but a quarter of $1000\\ \\text{nm}$. A plate is therefore made for one colour.",
          fr: "La composante lente sort en retard d'une distance fixe, ici $250\\ \\text{nm}$. C'est la moitié de $500\\ \\text{nm}$, mais le quart de $1000\\ \\text{nm}$. Une lame est donc faite pour une couleur.",
        },
      },
    ],
  },
  maxwell: {
    entry: [
      {
        id: "em-maxwell-entry-1",
        statement: {
          en: "A field has the same value and the same direction everywhere. What is its circulation around a closed rectangle?",
          fr: "Un champ a la même valeur et la même direction partout. Que vaut sa circulation le long d'un rectangle fermé ?",
        },
        choices: [
          { text: { en: "Zero", fr: "Zéro" }, correct: true },
          {
            text: {
              en: "The value of the field times the perimeter",
              fr: "La valeur du champ multipliée par le périmètre",
            },
          },
          {
            text: {
              en: "The value of the field times the area",
              fr: "La valeur du champ multipliée par la surface",
            },
          },
          {
            text: {
              en: "It depends on the direction of the field",
              fr: "Cela dépend de la direction du champ",
            },
          },
        ],
        explanation: {
          en: "Two opposite sides are followed in opposite directions in the same field: their contributions cancel. For a circulation, the field must change from one side to the other.",
          fr: "Deux côtés opposés sont parcourus en sens contraires dans le même champ : leurs contributions se compensent. Pour qu'il y ait une circulation, le champ doit changer d'un côté à l'autre.",
        },
      },
      {
        id: "em-maxwell-entry-2",
        statement: {
          en: "What is the derivative of $e^{-i\\omega t}$ with respect to time?",
          fr: "Quelle est la dérivée de $e^{-i\\omega t}$ par rapport au temps ?",
        },
        choices: [
          {
            text: { en: "$-i\\omega\\,e^{-i\\omega t}$", fr: "$-i\\omega\\,e^{-i\\omega t}$" },
            correct: true,
          },
          { text: { en: "$i\\omega\\,e^{-i\\omega t}$", fr: "$i\\omega\\,e^{-i\\omega t}$" } },
          { text: { en: "$-\\omega\\,e^{-i\\omega t}$", fr: "$-\\omega\\,e^{-i\\omega t}$" } },
          { text: { en: "$e^{-i\\omega t}$", fr: "$e^{-i\\omega t}$" } },
        ],
        explanation: {
          en: "The factor in front of $t$ comes down: $-i\\omega$. For a wave of a single frequency, a derivative with respect to time becomes a simple multiplication.",
          fr: "Le facteur devant $t$ descend : $-i\\omega$. Pour une onde d'une seule fréquence, une dérivée par rapport au temps devient une simple multiplication.",
        },
      },
      {
        id: "em-maxwell-entry-3",
        statement: {
          en: "As much water enters a closed box as leaves it. What is the flux of the velocity of the water through the whole surface of the box?",
          fr: "Il entre autant d'eau dans une boîte fermée qu'il en sort. Que vaut le flux de la vitesse de l'eau à travers toute la surface de la boîte ?",
        },
        choices: [
          { text: { en: "Zero", fr: "Zéro" }, correct: true },
          { text: { en: "Twice what enters", fr: "Deux fois ce qui entre" } },
          { text: { en: "What enters", fr: "Ce qui entre" } },
          {
            text: {
              en: "It depends on the shape of the box",
              fr: "Cela dépend de la forme de la boîte",
            },
          },
        ],
        explanation: {
          en: "The flux counts what leaves as positive and what enters as negative. It is not zero only if there is a source or a drain inside. The magnetic field behaves in this way everywhere.",
          fr: "Le flux compte positivement ce qui sort et négativement ce qui entre. Il n'est différent de zéro que s'il y a une source ou un puits à l'intérieur. Le champ magnétique se comporte ainsi partout.",
        },
      },
    ],
    trap: {
      id: "em-maxwell-trap",
      statement: {
        en: "At some place and at some instant, the electric field $\\vec E$ of a plane wave is zero. What is its magnetic field $\\vec B$, at the same place and at the same instant?",
        fr: "En un endroit et à un instant donnés, le champ électrique $\\vec E$ d'une onde plane est nul. Que vaut son champ magnétique $\\vec B$, au même endroit et au même instant ?",
      },
      choices: [
        { text: { en: "Zero too", fr: "Zéro aussi" }, correct: true },
        {
          text: {
            en: "Its largest value: the two take turns",
            fr: "Sa valeur maximale : les deux se relaient",
          },
        },
        { text: { en: "Half of its largest value", fr: "La moitié de sa valeur maximale" } },
        {
          text: {
            en: "Anything: the two are independent",
            fr: "N'importe quoi : les deux sont indépendants",
          },
        },
      ],
      explanation: {
        en: "The two fields oscillate in phase: they are zero together and largest together. They do not pass energy back and forth, as a pendulum does between height and speed. They move forward together.",
        fr: "Les deux champs oscillent en phase : ils sont nuls ensemble et maximaux ensemble. Ils ne se renvoient pas l'énergie, comme le fait un pendule entre hauteur et vitesse. Ils avancent ensemble.",
      },
    },
    check: {
      id: "em-maxwell-check",
      statement: {
        en: "A strong magnetic field, constant in time, goes through a loop that does not move. What is the circulation of the electric field around this loop?",
        fr: "Un champ magnétique intense, constant dans le temps, traverse une boucle immobile. Que vaut la circulation du champ électrique le long de cette boucle ?",
      },
      choices: [
        { text: { en: "Zero", fr: "Zéro" }, correct: true },
        { text: { en: "The flux of the magnetic field", fr: "Le flux du champ magnétique" } },
        {
          text: {
            en: "The magnetic field times the length of the loop",
            fr: "Le champ magnétique multiplié par la longueur de la boucle",
          },
        },
        { text: { en: "It keeps growing", fr: "Elle augmente sans cesse" } },
      ],
      explanation: {
        en: "Only the change of the flux in time matters, not its value. This is why a transformer works with an alternating current, and not with a battery.",
        fr: "Seule compte la variation du flux dans le temps, pas sa valeur. C'est pour cela qu'un transformateur fonctionne avec un courant alternatif, et pas avec une pile.",
      },
    },
    exercises: [
      {
        id: "em-maxwell-1",
        kind: "numeric",
        statement: {
          en: "The electric field of a plane wave has an amplitude of $300\\ \\text{V/m}$. What is the amplitude of its magnetic field, in microteslas ($\\mu\\text{T}$)? Take $c = 3\\times 10^8\\ \\text{m/s}$.",
          fr: "Le champ électrique d'une onde plane a une amplitude de $300\\ \\text{V/m}$. Quelle est l'amplitude de son champ magnétique, en microteslas ($\\mu\\text{T}$) ? On prend $c = 3\\times 10^8\\ \\text{m/s}$.",
        },
        answer: 1,
        tolerance: 0.02,
        explanation: {
          en: "$B = E/c = 300/(3\\times 10^8) = 10^{-6}\\ \\text{T}$, that is $1\\ \\mu\\text{T}$. This is about fifty times less than the magnetic field of the Earth.",
          fr: "$B = E/c = 300/(3\\times 10^8) = 10^{-6}\\ \\text{T}$, soit $1\\ \\mu\\text{T}$. C'est environ cinquante fois moins que le champ magnétique terrestre.",
        },
      },
      {
        id: "em-maxwell-2",
        statement: {
          en: "The $z$ axis goes to the right, $x$ upwards and $y$ towards you. A plane wave moves along $+z$. At some instant, its electric field points along $+x$. Where does its magnetic field point?",
          fr: "L'axe $z$ va vers la droite, $x$ vers le haut et $y$ vers vous. Une onde plane avance selon $+z$. À un instant donné, son champ électrique est dirigé selon $+x$. Vers où est dirigé son champ magnétique ?",
        },
        choices: [
          { text: { en: "$+y$", fr: "$+y$" }, correct: true },
          { text: { en: "$-y$", fr: "$-y$" } },
          { text: { en: "$+z$", fr: "$+z$" } },
          { text: { en: "$-x$", fr: "$-x$" } },
        ],
        hints: [
          {
            en: "$\\vec B = \\vec u\\times\\vec E/c$, where $\\vec u$ is the direction in which the wave moves.",
            fr: "$\\vec B = \\vec u\\times\\vec E/c$, où $\\vec u$ est la direction dans laquelle l'onde avance.",
          },
        ],
        explanation: {
          en: "$\\vec u\\times\\vec E$ is along $\\vec e_z\\times\\vec e_x = \\vec e_y$. Half a period later, both fields have changed sign, and $\\vec E\\times\\vec B$ still points along $+z$.",
          fr: "$\\vec u\\times\\vec E$ est selon $\\vec e_z\\times\\vec e_x = \\vec e_y$. Une demi-période plus tard, les deux champs ont changé de signe, et $\\vec E\\times\\vec B$ est toujours dirigé selon $+z$.",
        },
      },
      {
        id: "em-maxwell-3",
        kind: "numeric",
        statement: {
          en: "A radio wave of frequency $1\\ \\text{MHz}$ goes straight through a loop of area $0.01\\ \\text{m}^2$, much smaller than its wavelength. The amplitude of its magnetic field is $1\\ \\mu\\text{T}$. What is the amplitude of the voltage around the loop, in millivolts?",
          fr: "Une onde radio de fréquence $1\\ \\text{MHz}$ traverse perpendiculairement une boucle de surface $0{,}01\\ \\text{m}^2$, bien plus petite que sa longueur d'onde. L'amplitude de son champ magnétique est $1\\ \\mu\\text{T}$. Quelle est l'amplitude de la tension le long de la boucle, en millivolts ?",
        },
        answer: 62.8,
        tolerance: 1,
        hints: [
          {
            en: "The voltage is the circulation of $\\vec E$, of amplitude $\\omega\\,\\Phi_B$, where $\\Phi_B$ is the flux of the magnetic field and $\\omega$ is $2\\pi$ times the frequency.",
            fr: "La tension est la circulation de $\\vec E$, d'amplitude $\\omega\\,\\Phi_B$, où $\\Phi_B$ est le flux du champ magnétique et $\\omega$ vaut $2\\pi$ fois la fréquence.",
          },
        ],
        explanation: {
          en: "The field is the same over the whole loop, so the flux is $10^{-6}\\times 0.01 = 10^{-8}\\ \\text{Wb}$. Multiplied by $\\omega = 2\\pi\\times 10^6\\ \\text{s}^{-1}$, it gives $0.0628\\ \\text{V}$, that is $62.8\\ \\text{mV}$. This is how the loop antenna of a radio works.",
          fr: "Le champ est le même sur toute la boucle, donc le flux vaut $10^{-6}\\times 0{,}01 = 10^{-8}\\ \\text{Wb}$. Multiplié par $\\omega = 2\\pi\\times 10^6\\ \\text{s}^{-1}$, il donne $0{,}0628\\ \\text{V}$, soit $62{,}8\\ \\text{mV}$. C'est ainsi que fonctionne l'antenne en boucle d'une radio.",
        },
      },
      {
        id: "em-maxwell-4",
        statement: {
          en: "In a calculation, the vector potential $\\vec A$ is replaced by $\\vec A + \\vec C$, where $\\vec C$ is the same vector everywhere and at all times. What changes?",
          fr: "Dans un calcul, on remplace le potentiel vecteur $\\vec A$ par $\\vec A + \\vec C$, où $\\vec C$ est le même vecteur partout et à tout instant. Qu'est-ce qui change ?",
        },
        choices: [
          {
            text: { en: "Neither $\\vec E$ nor $\\vec B$", fr: "Ni $\\vec E$ ni $\\vec B$" },
            correct: true,
          },
          { text: { en: "$\\vec B$ only", fr: "$\\vec B$ seulement" } },
          { text: { en: "$\\vec E$ only", fr: "$\\vec E$ seulement" } },
          { text: { en: "Both $\\vec E$ and $\\vec B$", fr: "$\\vec E$ et $\\vec B$" } },
        ],
        explanation: {
          en: "$\\vec B$ only depends on how $\\vec A$ changes from place to place, and $\\vec E$ on how it changes in time. A constant vector changes neither. The potential is a tool: only the fields act on charges.",
          fr: "$\\vec B$ ne dépend que de la façon dont $\\vec A$ change d'un endroit à l'autre, et $\\vec E$ de la façon dont il change dans le temps. Un vecteur constant ne modifie ni l'un ni l'autre. Le potentiel est un outil : seuls les champs agissent sur les charges.",
        },
      },
      {
        id: "em-maxwell-5",
        statement: {
          en: "A plane wave of wavelength $\\lambda$ moves along $z$, with $\\vec E$ along $x$. A rectangular loop has two sides along $x$, separated by $\\lambda$ along $z$. What is the circulation of $\\vec E$ around it?",
          fr: "Une onde plane de longueur d'onde $\\lambda$ avance selon $z$, avec $\\vec E$ selon $x$. Une boucle rectangulaire a deux côtés selon $x$, séparés de $\\lambda$ le long de $z$. Que vaut la circulation de $\\vec E$ le long de cette boucle ?",
        },
        choices: [
          { text: { en: "Zero at all times", fr: "Zéro à tout instant" }, correct: true },
          { text: { en: "Zero only at some instants", fr: "Zéro à certains instants seulement" } },
          { text: { en: "As large as possible", fr: "La plus grande possible" } },
          {
            text: {
              en: "It depends on where the loop is",
              fr: "Cela dépend de la position de la boucle",
            },
          },
        ],
        explanation: {
          en: "One wavelength apart, the field is the same at every instant. The two sides along $x$ are followed in opposite directions, so they cancel, and the other two are perpendicular to $\\vec E$. With $\\lambda/2$, the two sides would add up.",
          fr: "À une longueur d'onde de distance, le champ est le même à chaque instant. Les deux côtés selon $x$ sont parcourus en sens contraires, donc ils se compensent, et les deux autres sont perpendiculaires à $\\vec E$. Avec $\\lambda/2$, les deux côtés s'ajouteraient.",
        },
      },
    ],
  },
  radiation: {
    entry: [
      {
        id: "em-radiation-entry-1",
        statement: {
          en: "The amplitude of a wave decreases as $1/r$, where $r$ is the distance to its source. The distance is doubled. By how much is the intensity divided?",
          fr: "L'amplitude d'une onde diminue comme $1/r$, où $r$ est la distance à la source. On double la distance. Par combien l'intensité est-elle divisée ?",
        },
        choices: [
          { text: { en: "4", fr: "4" }, correct: true },
          { text: { en: "2", fr: "2" } },
          { text: { en: "8", fr: "8" } },
          { text: { en: "It does not change", fr: "Elle ne change pas" } },
        ],
        explanation: {
          en: "The intensity is the square of the amplitude: it decreases as $1/r^2$. The energy is the same, spread over a sphere four times larger.",
          fr: "L'intensité est le carré de l'amplitude : elle diminue comme $1/r^2$. L'énergie est la même, répartie sur une sphère quatre fois plus grande.",
        },
      },
      {
        id: "em-radiation-entry-2",
        statement: {
          en: "A wave of wavelength $2\\ \\text{m}$ travels $0.5\\ \\text{m}$. By how much does its phase turn?",
          fr: "Une onde de longueur d'onde $2\\ \\text{m}$ parcourt $0{,}5\\ \\text{m}$. De combien sa phase tourne-t-elle ?",
        },
        choices: [
          { text: { en: "90°", fr: "90°" }, correct: true },
          { text: { en: "180°", fr: "180°" } },
          { text: { en: "45°", fr: "45°" } },
          {
            text: {
              en: "It depends on the frequency too",
              fr: "Cela dépend aussi de la fréquence",
            },
          },
        ],
        explanation: {
          en: "One wavelength is a full turn. Here the wave travels a quarter of a wavelength, hence a quarter of a turn: $kd = 2\\pi\\times 0.5/2 = \\pi/2$.",
          fr: "Une longueur d'onde correspond à un tour complet. Ici, l'onde parcourt un quart de longueur d'onde, donc un quart de tour : $kd = 2\\pi\\times 0{,}5/2 = \\pi/2$.",
        },
      },
      {
        id: "em-radiation-entry-3",
        statement: {
          en: "Two identical small antennas oscillate in phase. At the same distance from both, what is the intensity received, compared with a single antenna?",
          fr: "Deux petites antennes identiques oscillent en phase. À égale distance des deux, quelle intensité reçoit-on, comparée à celle d'une seule antenne ?",
        },
        choices: [
          { text: { en: "4 times more", fr: "4 fois plus" }, correct: true },
          { text: { en: "2 times more", fr: "2 fois plus" } },
          { text: { en: "The same", fr: "La même" } },
          { text: { en: "Zero: the waves cancel", fr: "Zéro : les ondes s'annulent" } },
        ],
        explanation: {
          en: "The two waves arrive in phase: the amplitudes add up, so the amplitude is doubled and the intensity multiplied by 4. Other directions receive less in return.",
          fr: "Les deux ondes arrivent en phase : les amplitudes s'ajoutent, donc l'amplitude est doublée et l'intensité multipliée par 4. D'autres directions reçoivent moins en échange.",
        },
      },
    ],
    trap: {
      id: "em-radiation-trap",
      statement: {
        en: "A small straight antenna sends a signal to a receiver. How should it be turned so that the receiver gets as much as possible?",
        fr: "Une petite antenne droite envoie un signal à un récepteur. Comment la tourner pour qu'il en reçoive le plus possible ?",
      },
      choices: [
        {
          text: {
            en: "Perpendicular to the direction of the receiver",
            fr: "Perpendiculaire à la direction du récepteur",
          },
          correct: true,
        },
        {
          text: {
            en: "Pointing at the receiver, like an arrow",
            fr: "Pointée vers le récepteur, comme une flèche",
          },
        },
        { text: { en: "At 45°", fr: "À 45°" } },
        {
          text: {
            en: "It does not matter: a small antenna sends the same in all directions",
            fr: "Peu importe : une petite antenne envoie autant dans toutes les directions",
          },
        },
      ],
      explanation: {
        en: "The electric field is parallel to the current, and must be perpendicular to the direction of the wave. An antenna pointing at the receiver has nothing to send it. This is why radio masts are vertical: they send light all around, towards the horizon.",
        fr: "Le champ électrique suit la direction du courant, et doit être perpendiculaire à celle de l'onde. Une antenne pointée vers le récepteur n'a donc rien à lui envoyer. C'est pour cela que les antennes de radio sont verticales : elles émettent tout autour, vers l'horizon.",
      },
    },
    check: {
      id: "em-radiation-check",
      statement: {
        en: "At a great distance from a small antenna, the distance is doubled. By how much is the amplitude of the electric field divided?",
        fr: "Très loin d'une petite antenne, on double la distance. Par combien l'amplitude du champ électrique est-elle divisée ?",
      },
      choices: [
        { text: { en: "2", fr: "2" }, correct: true },
        { text: { en: "4", fr: "4" } },
        { text: { en: "8", fr: "8" } },
        { text: { en: "It does not change", fr: "Elle ne change pas" } },
      ],
      explanation: {
        en: "Far away, the field decreases as $1/r$. It would be divided by 8 very close to the antenna, where it varies as $1/r^3$. At a great distance, that part of the field has disappeared, and only the wave is left.",
        fr: "Au loin, le champ diminue comme $1/r$. Il serait divisé par 8 tout près de l'antenne, où il varie comme $1/r^3$. À grande distance, cette partie du champ a disparu, et il ne reste que l'onde.",
      },
    },
    exercises: [
      {
        id: "em-radiation-1",
        kind: "numeric",
        statement: {
          en: "An FM radio antenna emits at $100\\ \\text{MHz}$. At which distance, in metres, is the limit $\\lambda/2\\pi$ between near and far? Take $c = 3\\times 10^8\\ \\text{m/s}$.",
          fr: "Une antenne de radio FM émet à $100\\ \\text{MHz}$. À quelle distance, en mètres, se trouve la limite $\\lambda/2\\pi$ entre près et loin ? On prend $c = 3\\times 10^8\\ \\text{m/s}$.",
        },
        answer: 0.477,
        tolerance: 0.02,
        explanation: {
          en: "$\\lambda = c/f = 3\\ \\text{m}$, and $3/2\\pi \\approx 0.48\\ \\text{m}$. For visible light, the same limit is a tenth of a micrometre: light is always observed from far away.",
          fr: "$\\lambda = c/f = 3\\ \\text{m}$, et $3/2\\pi \\approx 0{,}48\\ \\text{m}$. Pour la lumière visible, la même limite est à un dixième de micromètre : on observe toujours la lumière de loin.",
        },
      },
      {
        id: "em-radiation-2",
        kind: "numeric",
        statement: {
          en: "An antenna $1\\ \\text{m}$ wide emits at a wavelength of $3\\ \\text{cm}$. What is the distance $L^2/\\lambda$, in metres, well beyond which its pattern can be measured?",
          fr: "Une antenne large de $1\\ \\text{m}$ émet à une longueur d'onde de $3\\ \\text{cm}$. Que vaut la distance $L^2/\\lambda$, en mètres, bien au-delà de laquelle on peut mesurer son diagramme ?",
        },
        answer: 33.3,
        tolerance: 0.5,
        explanation: {
          en: "$1^2/0.03 \\approx 33\\ \\text{m}$, more than a thousand wavelengths. The limit $\\lambda/2\\pi$, on the other hand, is at $5\\ \\text{mm}$. For a large source, the two conditions have nothing in common.",
          fr: "$1^2/0{,}03 \\approx 33\\ \\text{m}$, soit plus de mille longueurs d'onde. La limite $\\lambda/2\\pi$, elle, est à $5\\ \\text{mm}$. Pour une grande source, les deux conditions n'ont rien à voir.",
        },
      },
      {
        id: "em-radiation-3",
        kind: "numeric",
        statement: {
          en: "A wire is $5$ wavelengths long and carries the same current everywhere. At which angle from the perpendicular to the wire, in degrees, is the first direction that receives nothing?",
          fr: "Un fil est long de $5$ longueurs d'onde et parcouru par le même courant partout. À quel angle de la perpendiculaire au fil, en degrés, se trouve la première direction qui ne reçoit rien ?",
        },
        answer: 11.5,
        tolerance: 0.3,
        hints: [
          {
            en: "For a wire of length $L$, the first dark direction is at the angle $\\theta$ such that $L\\sin\\theta = \\lambda$.",
            fr: "Pour un fil de longueur $L$, la première direction sombre est à l'angle $\\theta$ tel que $L\\sin\\theta = \\lambda$.",
          },
        ],
        explanation: {
          en: "$\\sin\\theta = \\lambda/L = 0.2$, hence $\\theta \\approx 11.5°$. The longer the source, the narrower its beam. A slit $5\\,\\lambda$ wide gives the same angle.",
          fr: "$\\sin\\theta = \\lambda/L = 0{,}2$, donc $\\theta \\approx 11{,}5°$. Plus la source est longue, plus son faisceau est étroit. Une fente large de $5\\,\\lambda$ donne le même angle.",
        },
      },
      {
        id: "em-radiation-4",
        statement: {
          en: "Two small antennas have the same dipole moment. The second one oscillates twice as fast. How much more power does it radiate?",
          fr: "Deux petites antennes ont le même moment dipolaire. La seconde oscille deux fois plus vite. Combien de fois plus de puissance rayonne-t-elle ?",
        },
        choices: [
          { text: { en: "16 times", fr: "16 fois" }, correct: true },
          { text: { en: "2 times", fr: "2 fois" } },
          { text: { en: "4 times", fr: "4 fois" } },
          { text: { en: "The same", fr: "Autant" } },
        ],
        explanation: {
          en: "Far away, the field is proportional to $\\omega^2 p$, where $\\omega$ is $2\\pi$ times the frequency and $p$ the dipole moment, so it is multiplied by 4. The power goes as its square: 16. Slow circuits hardly radiate, whereas atoms, which are very fast, do it well.",
          fr: "Au loin, le champ est proportionnel à $\\omega^2 p$, où $\\omega$ vaut $2\\pi$ fois la fréquence et $p$ est le moment dipolaire, donc il est multiplié par 4. La puissance varie comme son carré : 16. Les circuits lents ne rayonnent presque pas, alors que les atomes, très rapides, le font bien.",
        },
      },
      {
        id: "em-radiation-5",
        statement: {
          en: "An atom $0.1\\ \\text{nm}$ wide emits light of wavelength $500\\ \\text{nm}$. Its field is computed $5\\ \\text{nm}$ away from it. Which simplification is allowed?",
          fr: "Un atome large de $0{,}1\\ \\text{nm}$ émet une lumière de longueur d'onde $500\\ \\text{nm}$. On calcule son champ à $5\\ \\text{nm}$ de lui. Quelle simplification est permise ?",
        },
        choices: [
          {
            text: {
              en: "Treating it as a dipole, but not as a source of plane waves",
              fr: "Le traiter comme un dipôle, mais pas comme une source d'ondes planes",
            },
            correct: true,
          },
          {
            text: {
              en: "Treating its wave as plane, but not the atom as a dipole",
              fr: "Traiter son onde comme plane, mais pas l'atome comme un dipôle",
            },
          },
          { text: { en: "Both", fr: "Les deux" } },
          { text: { en: "Neither", fr: "Aucune des deux" } },
        ],
        explanation: {
          en: "The atom is $5000$ times smaller than the wavelength, and $50$ times smaller than the distance: it is a dipole. But $5\\ \\text{nm}$ is well below $\\lambda/2\\pi \\approx 80\\ \\text{nm}$: there, the field is that of the charges, and it varies as $1/r^3$.",
          fr: "L'atome est $5000$ fois plus petit que la longueur d'onde, et $50$ fois plus petit que la distance : c'est un dipôle. Mais $5\\ \\text{nm}$ est bien en dessous de $\\lambda/2\\pi \\approx 80\\ \\text{nm}$ : à cet endroit, le champ est celui des charges, et il varie comme $1/r^3$.",
        },
      },
    ],
  },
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
