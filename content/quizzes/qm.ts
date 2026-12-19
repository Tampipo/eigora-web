// Course material: CC BY-SA 4.0 (see content/LICENSE).
//
// Multiple-choice questions for the course pages, drawn from the Mnemo
// revision bank (`source` gives the variant id there). French is the original;
// English is a translation. The correct choice is listed first here and
// shuffled at display time (lib/quiz.ts).
//
// Generated once from the Mnemo export, then edited by hand: edit this file
// directly, there is no generator to re-run. The barrier prediction and the
// numeric and slider exercises (no `source`) are not from Mnemo: they were
// written for the barrier page and await validation.

import type { PageQuiz } from "@/lib/quiz";

export type QmQuizModule = "schrodinger" | "well-bound-states" | "barrier";

export const QM_QUIZZES: Record<QmQuizModule, PageQuiz> = {
  "schrodinger": {
    "entry": [
      {
        "id": "qm-522",
        "source": "mnemo#522",
        "statement": {
          "en": "In quantum mechanics, the first postulate associates a mathematical object with a physical system at each instant. Which one correctly describes the state of the system?",
          "fr": "En mécanique quantique, le premier postulat associe à un système physique, à chaque instant, un objet mathématique. Lequel décrit correctement l'état du système ?"
        },
        "choices": [
          {
            "text": {
              "en": "A vector (ket) of norm 1 in a complex Hilbert space, the state space",
              "fr": "Un vecteur (ket) de norme 1 dans un espace de Hilbert complexe, l'espace des états"
            },
            "correct": true
          },
          {
            "text": {
              "en": "A Hermitian operator acting on a Hilbert space, with trace 1",
              "fr": "Un opérateur hermitien agissant sur un espace de Hilbert, de trace égale à 1"
            }
          },
          {
            "text": {
              "en": "A real function of space and time, with zero mean value",
              "fr": "Une fonction réelle de l'espace et du temps, de valeur moyenne nulle"
            }
          },
          {
            "text": {
              "en": "A vector of arbitrary norm in a Hilbert space, defined up to a constant",
              "fr": "Un vecteur de norme quelconque dans un espace de Hilbert, défini à une constante près"
            }
          }
        ],
        "explanation": {
          "en": "The state is described by a normalised ket of the Hilbert space. A Hermitian operator of trace 1 describes a mixed state (density matrix), not postulate 1; that would confuse state and observable. A real function with zero mean plays no such role here. An arbitrary norm contradicts the requirement of norm 1, needed to read off probabilities.",
          "fr": "L'état est décrit par un ket normalisé de l'espace de Hilbert. Un opérateur hermitien de trace 1 décrit un état mélangé (matrice densité), pas le postulat 1 ; ce serait confondre état et observable. Une fonction réelle de valeur moyenne nulle n'a pas de rôle de ce type ici. Une norme quelconque contredit l'exigence de norme 1, nécessaire pour interpréter les probabilités."
        }
      },
      {
        "id": "qm-524",
        "source": "mnemo#524",
        "statement": {
          "en": "In quantum mechanics, the second postulate associates a measurable physical quantity with an operator $\\hat{A}$ on the state space. Which property must this operator have?",
          "fr": "En mécanique quantique, le deuxième postulat associe une grandeur physique mesurable à un opérateur $\\hat{A}$ sur l'espace des états. Quelle propriété cet opérateur doit-il vérifier ?"
        },
        "choices": [
          {
            "text": {
              "en": "It is Hermitian: $\\hat{A}^\\dagger=\\hat{A}$",
              "fr": "Il est hermitien : $\\hat{A}^\\dagger=\\hat{A}$"
            },
            "correct": true
          },
          {
            "text": {
              "en": "It is unitary: $\\hat{A}^\\dagger\\hat{A}=\\mathbb{1}$",
              "fr": "Il est unitaire : $\\hat{A}^\\dagger\\hat{A}=\\mathbb{1}$"
            }
          },
          {
            "text": {
              "en": "It is anti-Hermitian: $\\hat{A}^\\dagger=-\\hat{A}$",
              "fr": "Il est antihermitien : $\\hat{A}^\\dagger=-\\hat{A}$"
            }
          },
          {
            "text": {
              "en": "It is a projector: $\\hat{A}^2=\\hat{A}$",
              "fr": "Il est de projection : $\\hat{A}^2=\\hat{A}$"
            }
          }
        ],
        "explanation": {
          "en": "Observables are Hermitian. Unitarity is the property of time evolution, not of observables; anti-Hermitian would give purely imaginary eigenvalues; a projector is only a special case of observable (outcomes 0 or 1), not the general case.",
          "fr": "Les observables sont hermitiennes. Unitaire est la propriété de l'évolution temporelle, pas des observables ; antihermitien donnerait des valeurs propres imaginaires pures ; un projecteur n'est qu'un cas particulier d'observable (résultats 0 ou 1), pas le cas général."
        }
      },
      {
        "id": "qm-526",
        "source": "mnemo#526",
        "statement": {
          "en": "An observable $\\hat{A}$ (a Hermitian operator) is measured on a system in an arbitrary state $\\ket{\\psi}$. Which results can a measurement give?",
          "fr": "On mesure une observable $\\hat{A}$ (opérateur hermitien) sur un système dans un état $\\ket{\\psi}$ quelconque. Quels résultats une mesure peut-elle donner ?"
        },
        "choices": [
          {
            "text": {
              "en": "Only one of the eigenvalues of $\\hat{A}$, which are real",
              "fr": "Uniquement l'une des valeurs propres de $\\hat{A}$, qui sont réelles"
            },
            "correct": true
          },
          {
            "text": {
              "en": "Any real value, the mean being equal to an eigenvalue",
              "fr": "N'importe quelle valeur réelle, la moyenne étant égale à une valeur propre"
            }
          },
          {
            "text": {
              "en": "Only the eigenvalues of $\\hat{A}$ present in the decomposition of the state, complex ones included",
              "fr": "Uniquement les valeurs propres de $\\hat{A}$ présentes dans la décomposition de l'état, y compris complexes"
            }
          },
          {
            "text": {
              "en": "An eigenvalue of $\\hat{A}$ or a linear combination of several of them",
              "fr": "Une valeur propre de $\\hat{A}$ ou une combinaison linéaire de plusieurs d'entre elles"
            }
          }
        ],
        "explanation": {
          "en": "Only eigenvalues are possible outcomes, and they are real by Hermiticity. Arbitrary real values are excluded: the spectrum is restricted. Complex values are impossible for a Hermitian operator. Linear combinations of eigenvalues are not outcomes; only states can be combined.",
          "fr": "Seules les valeurs propres sont des résultats possibles, et elles sont réelles par hermiticité. Les valeurs réelles quelconques sont exclues : le spectre est restreint. Des valeurs complexes sont impossibles pour un opérateur hermitien. Les combinaisons linéaires de valeurs propres ne sont pas des résultats ; elles ne sont que des états possibles."
        }
      },
      {
        "id": "qm-527",
        "source": "mnemo#527",
        "statement": {
          "en": "A system is in the state $\\ket{\\psi}=\\frac{1}{\\sqrt2}(\\ket{e_1}+\\ket{e_2})$, where $\\ket{e_1},\\ket{e_2}$ are orthonormal eigenvectors of an observable $\\hat{A}$ with eigenvalues $a_1=0$ and $a_2=2$. Which result is impossible when measuring $\\hat{A}$?",
          "fr": "Un système est dans un état $\\ket{\\psi}=\\frac{1}{\\sqrt2}(\\ket{e_1}+\\ket{e_2})$, où $\\ket{e_1},\\ket{e_2}$ sont des vecteurs propres orthonormés d'une observable $\\hat{A}$, de valeurs propres $a_1=0$ et $a_2=2$. Quel résultat est impossible lors d'une mesure de $\\hat{A}$ ?"
        },
        "choices": [
          {
            "text": {
              "en": "The value $1$, mean of the two eigenvalues",
              "fr": "La valeur $1$, moyenne des deux valeurs propres"
            },
            "correct": true
          },
          {
            "text": {
              "en": "The value $0$",
              "fr": "La valeur $0$"
            }
          },
          {
            "text": {
              "en": "The value $2$",
              "fr": "La valeur $2$"
            }
          },
          {
            "text": {
              "en": "None: both eigenvalues and their mean are possible",
              "fr": "Aucun : les deux valeurs propres et leur moyenne sont possibles"
            }
          }
        ],
        "explanation": {
          "en": "Only the eigenvalues $0$ and $2$ can come out; the mean $1$ is not an eigenvalue, so it is impossible even though it is the average over repeated measurements. The values $0$ and $2$ are possible, each with probability 1/2. The last option confuses the mean value with the result of one measurement.",
          "fr": "Seules les valeurs propres $0$ et $2$ peuvent sortir ; la moyenne $1$ n'est pas valeur propre, donc impossible bien qu'elle soit la valeur moyenne des mesures répétées. Les valeurs $0$ et $2$ sont possibles, chacune avec probabilité 1/2. La dernière proposition confond valeur moyenne et résultat d'une mesure."
        }
      }
    ],
    "trap": {
      "id": "qm-549",
      "source": "mnemo#549",
      "statement": {
        "en": "A particle is in a superposition of two eigenstates of its time-independent Hamiltonian, with weights $|c_0|^2=0.3$ and $|c_1|^2=0.7$. It evolves freely, without measurement, for an arbitrary time $T$. The energy is then measured. Which conclusion is correct?",
        "fr": "Une particule est dans une superposition de deux états propres de son Hamiltonien indépendant du temps, avec des poids $|c_0|^2=0{,}3$ et $|c_1|^2=0{,}7$. Elle évolue librement, sans mesure, pendant une durée $T$ quelconque. On mesure ensuite l'énergie. Quelle conclusion est correcte ?"
      },
      "choices": [
        {
          "text": {
            "en": "The probabilities of finding $E_0$ and $E_1$ are still 0.3 and 0.7, whatever $T$.",
            "fr": "Les probabilités de trouver $E_0$ et $E_1$ valent toujours 0,3 et 0,7, quel que soit $T$."
          },
          "correct": true
        },
        {
          "text": {
            "en": "The probabilities depend on $T$ and on the difference $E_1-E_0$.",
            "fr": "Les probabilités dépendent de $T$ et de la différence $E_1-E_0$."
          }
        },
        {
          "text": {
            "en": "The probabilities are 0.3 and 0.7 only if $T$ is a multiple of $2\\pi\\hbar/(E_1-E_0)$.",
            "fr": "Les probabilités sont 0,3 et 0,7 seulement si $T$ est multiple de $2\\pi\\hbar/(E_1-E_0)$."
          }
        },
        {
          "text": {
            "en": "The probabilities tend to 0.5 and 0.5 at large $T$.",
            "fr": "Les probabilités tendent vers 0,5 et 0,5 à grand $T$."
          }
        }
      ],
      "explanation": {
        "en": "The weights of the energy eigenstates are conserved under free evolution: only the relative phases change. Dependence on $T$ is wrong: that concerns observables that do not commute with $H$. The periodicity condition is wrong: it concerns the return of the whole state, not the weights. The drift towards 0.5 is wrong: there is no equilibration without interaction.",
        "fr": "Les poids des états propres d'énergie sont conservés en évolution libre : seules les phases relatives changent. La dépendance en $T$ est fausse : elle concerne les observables ne commutant pas avec $H$. La condition de périodicité est fausse : elle concerne le retour de l'état entier, pas les poids. La tendance vers 0,5 est fausse : il n'y a pas d'équilibrage sans interaction."
      }
    },
    "check": {
      "id": "qm-551",
      "source": "mnemo#551",
      "statement": {
        "en": "A state $\\ket{\\psi(0)}=\\frac{1}{\\sqrt2}(\\ket{\\phi_0}+\\ket{\\phi_1})$ evolves under a time-independent Hamiltonian, with $E_0\\neq E_1$. One measures the observable $A$ whose eigenstates are $\\ket{\\pm}=\\frac{1}{\\sqrt2}(\\ket{\\phi_0}\\pm\\ket{\\phi_1})$. What can be said about the probability of measuring the eigenvalue associated with $\\ket{+}$?",
        "fr": "Un état $\\ket{\\psi(0)}=\\frac{1}{\\sqrt2}(\\ket{\\phi_0}+\\ket{\\phi_1})$ évolue sous un Hamiltonien indépendant du temps, avec $E_0\\neq E_1$. On mesure l'observable $A$ dont les états propres sont $\\ket{\\pm}=\\frac{1}{\\sqrt2}(\\ket{\\phi_0}\\pm\\ket{\\phi_1})$. Que dire de la probabilité de mesurer la valeur propre associée à $\\ket{+}$ ?"
      },
      "choices": [
        {
          "text": {
            "en": "It varies in time, because the relative phase between $\\ket{\\phi_0}$ and $\\ket{\\phi_1}$ evolves.",
            "fr": "Elle varie avec le temps, car la phase relative entre $\\ket{\\phi_0}$ et $\\ket{\\phi_1}$ évolue."
          },
          "correct": true
        },
        {
          "text": {
            "en": "It stays equal to 1, because the initial state is $\\ket{+}$ and phases change nothing.",
            "fr": "Elle reste égale à 1, car l'état initial est $\\ket{+}$ et les phases ne changent rien."
          }
        },
        {
          "text": {
            "en": "It stays constant because the weights $|c_n|^2$ are conserved.",
            "fr": "Elle reste constante car les poids $|c_n|^2$ sont conservés."
          }
        },
        {
          "text": {
            "en": "It varies only if $E_0$ and $E_1$ are degenerate.",
            "fr": "Elle varie seulement si $E_0$ et $E_1$ sont dégénérées."
          }
        }
      ],
      "explanation": {
        "en": "The amplitude is $\\frac12(1+e^{-i(E_1-E_0)t/\\hbar})$, so the probability oscillates, since $A$ does not commute with $H$. A constant probability of 1 is wrong: $\\ket{+}$ is not an eigenstate of $H$, so the state leaves it. Conservation of the weights holds for the eigenstates of $H$, not for those of $A$. The degeneracy idea is wrong: it is precisely non-degeneracy that produces the oscillation.",
        "fr": "L'amplitude vaut $\\frac12(1+e^{-i(E_1-E_0)t/\\hbar})$, donc la probabilité oscille puisque $A$ ne commute pas avec $H$. La probabilité constante égale à 1 est fausse : $\\ket{+}$ n'est pas propre de $H$, donc l'état en sort. La conservation des poids vaut pour les états propres de $H$, pas pour ceux de $A$. L'idée de la dégénérescence est fausse : c'est précisément la non-dégénérescence qui produit l'oscillation."
      }
    },
    "exercises": [
      {
        "id": "qm-547",
        "source": "mnemo#547",
        "statement": {
          "en": "A system has a time-independent Hamiltonian with eigenvectors $\\ket{\\phi_0},\\ket{\\phi_1}$ and energies $E_0\\neq E_1$. It is prepared in $\\ket{\\psi(0)}=\\frac{1}{\\sqrt2}(\\ket{\\phi_0}+\\ket{\\phi_1})$. What becomes of the state at time $t$?",
          "fr": "Un système a un Hamiltonien indépendant du temps, de vecteurs propres $\\ket{\\phi_0},\\ket{\\phi_1}$ et d'énergies $E_0\\neq E_1$. Il est préparé en $\\ket{\\psi(0)}=\\frac{1}{\\sqrt2}(\\ket{\\phi_0}+\\ket{\\phi_1})$. Que devient l'état à l'instant $t$ ?"
        },
        "choices": [
          {
            "text": {
              "en": "Each component is multiplied by a phase $e^{-iE_nt/\\hbar}$ set by its own energy, so the state generally changes through a relative phase.",
              "fr": "Chaque composante est multipliée par une phase $e^{-iE_nt/\\hbar}$ propre à son énergie, donc l'état change en général par une phase relative."
            },
            "correct": true
          },
          {
            "text": {
              "en": "The state stays identical to $\\ket{\\psi(0)}$, since only phases appear.",
              "fr": "L'état reste identique à $\\ket{\\psi(0)}$ car seules des phases apparaissent."
            }
          },
          {
            "text": {
              "en": "The amplitudes of the two components decay exponentially, at rates proportional to $E_0$ and $E_1$.",
              "fr": "Les amplitudes des deux composantes décroissent exponentiellement avec des taux proportionnels à $E_0$ et $E_1$."
            }
          },
          {
            "text": {
              "en": "The state reduces to the lower-energy component, which dominates at large $t$.",
              "fr": "L'état se réduit à la composante de plus basse énergie car elle domine à grand $t$."
            }
          }
        ],
        "explanation": {
          "en": "Each eigencomponent picks up a phase $e^{-iE_nt/\\hbar}$; since $E_0\\neq E_1$, the relative phase evolves and the state changes. The unchanged state is wrong: only a common global phase would have no effect. Exponential decay is wrong: the factors have modulus 1. Reduction to the ground state is wrong: without measurement or dissipation, nothing projects the state.",
          "fr": "Chaque composante propre acquiert une phase $e^{-iE_nt/\\hbar}$ ; comme $E_0\\neq E_1$, la phase relative évolue et l'état change. L'état identique est faux : seule une phase globale commune serait sans effet. La décroissance exponentielle est fausse : les facteurs sont de module 1. La réduction à l'état fondamental est fausse : sans mesure ni dissipation, rien ne projette l'état."
        }
      },
      {
        "id": "qm-548",
        "source": "mnemo#548",
        "statement": {
          "en": "A time-independent Hamiltonian $\\hat H$ has an eigenvalue $E_n$ with degeneracy $g_n$. During free evolution, what can be said about the probability $P(E_n)=\\sum_{i=1}^{g_n}|c_n^i(t)|^2$ of measuring $E_n$?",
          "fr": "Un Hamiltonien $\\hat H$ indépendant du temps a une valeur propre $E_n$ de dégénérescence $g_n$. Pendant l'évolution libre, que dire de la probabilité $P(E_n)=\\sum_{i=1}^{g_n}|c_n^i(t)|^2$ de mesurer $E_n$ ?"
        },
        "choices": [
          {
            "text": {
              "en": "It is constant, since each coefficient $c_n^i$ only picks up a phase of modulus 1.",
              "fr": "Elle est constante, car chaque coefficient $c_n^i$ n'acquiert qu'une phase de module 1."
            },
            "correct": true
          },
          {
            "text": {
              "en": "It oscillates in time, since the phases $e^{-iE_nt/\\hbar}$ vary.",
              "fr": "Elle oscille dans le temps, car les phases $e^{-iE_nt/\\hbar}$ varient."
            }
          },
          {
            "text": {
              "en": "It is constant only if $E_n$ is non-degenerate, since otherwise the components interfere.",
              "fr": "Elle est constante seulement si $E_n$ est non dégénérée, car sinon les composantes interfèrent."
            }
          },
          {
            "text": {
              "en": "It decreases over time as the state spreads onto other energy levels.",
              "fr": "Elle décroît au cours du temps car l'état s'étale sur les autres niveaux d'énergie."
            }
          }
        ],
        "explanation": {
          "en": "The coefficients are multiplied by a common phase $e^{-iE_nt/\\hbar}$, so their moduli are constant. Oscillation is wrong: a phase does not change the modulus. Restricting to the non-degenerate case is wrong: all states of one eigenspace get the same phase. Decrease is wrong: there is no transfer between energy levels.",
          "fr": "Les coefficients sont multipliés par une phase commune $e^{-iE_nt/\\hbar}$, donc leurs modules sont constants. L'oscillation est fausse : la phase ne change pas le module. La restriction au cas non dégénéré est fausse : tous les états d'un même sous-espace ont la même phase. La décroissance est fausse : il n'y a pas de transfert entre niveaux d'énergie."
        }
      },
      {
        "id": "qm-537",
        "source": "mnemo#537",
        "statement": {
          "en": "A quantum system is prepared in the state $\\ket{\\psi(0)}$ and then evolves, without being measured, according to the Schrödinger equation with a Hermitian Hamiltonian $\\hat{H}$. Which statement about the evolution is correct?",
          "fr": "Un système quantique est préparé dans l'état $\\ket{\\psi(0)}$ puis évolue sans être mesuré selon l'équation de Schrödinger avec un hamiltonien $\\hat{H}$ hermitien. Laquelle de ces affirmations sur l'évolution est correcte ?"
        },
        "choices": [
          {
            "text": {
              "en": "The state at $t>0$ is entirely determined by $\\ket{\\psi(0)}$ and $\\hat{H}$: the equation is first order in time",
              "fr": "L'état à $t>0$ est entièrement déterminé par $\\ket{\\psi(0)}$ et $\\hat{H}$ : l'équation est du premier ordre en temps"
            },
            "correct": true
          },
          {
            "text": {
              "en": "The state at $t>0$ also requires knowing $\\frac{d}{dt}\\ket{\\psi}$ at $t=0$, since the equation is second order",
              "fr": "L'état à $t>0$ nécessite de connaître aussi $\\frac{d}{dt}\\ket{\\psi}$ à $t=0$, car l'équation est du second ordre"
            }
          },
          {
            "text": {
              "en": "The state at $t>0$ is random, with a distribution given by $\\hat{H}$",
              "fr": "L'état à $t>0$ est aléatoire, avec une loi donnée par $\\hat{H}$"
            }
          },
          {
            "text": {
              "en": "The state at $t>0$ is the projection of $\\ket{\\psi(0)}$ onto an eigenspace of $\\hat{H}$",
              "fr": "L'état à $t>0$ est la projection de $\\ket{\\psi(0)}$ sur un espace propre de $\\hat{H}$"
            }
          }
        ],
        "explanation": {
          "en": "The equation is first order in time: the initial datum $\\ket{\\psi(0)}$ and $\\hat{H}$ fix the later state deterministically. The second-order claim is wrong (a confusion with classical wave equations). Randomness only appears at measurement. Projection onto an eigenspace only happens when energy is measured, not during free evolution.",
          "fr": "L'équation est du premier ordre en temps : la donnée initiale $\\ket{\\psi(0)}$ et $\\hat{H}$ fixent l'état ultérieur de façon déterministe. L'affirmation du second ordre est fausse (confusion avec les équations d'onde classiques). Le caractère aléatoire n'apparaît qu'à la mesure. La projection sur un espace propre n'a lieu qu'à une mesure de l'énergie, pas pendant l'évolution libre."
        }
      }
    ]
  },
  "well-bound-states": {
    "entry": [
      {
        "id": "qm-600",
        "source": "mnemo#600",
        "statement": {
          "en": "One looks for the stationary states of a particle in one dimension in a piecewise-defined potential (different expressions of $V(x)$ on different intervals, with finite jumps at the junctions). How are the solutions on the different intervals connected?",
          "fr": "On cherche les états stationnaires d'une particule à une dimension dans un potentiel défini par morceaux (différentes expressions de $V(x)$ sur différents intervalles, avec des sauts finis aux jonctions). Comment relie-t-on les solutions obtenues sur les différents intervalles ?"
        },
        "choices": [
          {
            "text": {
              "en": "By imposing continuity of $\\psi$ and of $\\psi'$ at the junction points.",
              "fr": "En imposant la continuité de $\\psi$ et de $\\psi'$ aux points de jonction."
            },
            "correct": true
          },
          {
            "text": {
              "en": "By imposing that $\\psi$ vanishes at each junction point.",
              "fr": "En imposant que $\\psi$ s'annule à chaque point de jonction."
            }
          },
          {
            "text": {
              "en": "By imposing continuity of $\\psi$ only, since $\\psi'$ is always discontinuous.",
              "fr": "En imposant la continuité de $\\psi$ seulement, car $\\psi'$ est toujours discontinue."
            }
          },
          {
            "text": {
              "en": "By imposing that $\\psi$ has the same expression on all intervals.",
              "fr": "En imposant que $\\psi$ ait la même expression sur tous les intervalles."
            }
          }
        ],
        "explanation": {
          "en": "For finite jumps of $V$, $\\psi$ and $\\psi'$ are continuous, which provides the matching conditions. Making $\\psi$ vanish at the junctions is not required: only its continuity is. Saying $\\psi'$ is always discontinuous is wrong for finite jumps. The solutions differ from one interval to the next, since the equation differs there.",
          "fr": "Pour des sauts finis de $V$, $\\psi$ et $\\psi'$ sont continues, ce qui fournit les conditions de raccordement. Annuler $\\psi$ aux jonctions n'est pas requis : seule sa continuité l'est. Dire que $\\psi'$ est toujours discontinue est faux pour des sauts finis. Les solutions diffèrent d'un intervalle à l'autre puisque l'équation y est différente."
        }
      },
      {
        "id": "qm-618",
        "source": "mnemo#618",
        "statement": {
          "en": "A quantum particle of mass $m$ is in an infinite potential well: $V=0$ on $]0,L[$ and $V=\\infty$ elsewhere. Why must the stationary wave function $\\psi$ vanish outside $[0,L]$?",
          "fr": "Une particule quantique de masse $m$ est dans un puits de potentiel infini : $V=0$ sur $]0,L[$ et $V=\\infty$ ailleurs. Pourquoi la fonction d'onde stationnaire $\\psi$ doit-elle être nulle hors de $[0,L]$ ?"
        },
        "choices": [
          {
            "text": {
              "en": "Otherwise the stationary Schrödinger equation could not be satisfied with an infinite term $V\\psi$",
              "fr": "Sinon l'équation de Schrödinger stationnaire ne pourrait pas être satisfaite avec un terme $V\\psi$ infini"
            },
            "correct": true
          },
          {
            "text": {
              "en": "Otherwise the wave function would not be normalisable on the interval $[0,L]$",
              "fr": "Sinon la fonction d'onde ne serait pas normalisable sur l'intervalle $[0,L]$"
            }
          },
          {
            "text": {
              "en": "Otherwise the energy $E$ of the particle would be negative in the forbidden region",
              "fr": "Sinon l'énergie $E$ de la particule serait négative dans la région interdite"
            }
          },
          {
            "text": {
              "en": "Otherwise the derivative $\\psi'$ would not be continuous at the edges of the well",
              "fr": "Sinon la dérivée $\\psi'$ ne serait pas continue aux bords du puits"
            }
          }
        ],
        "explanation": {
          "en": "In the stationary equation, $V\\psi$ must stay finite and equal to $E\\psi$ minus the kinetic term; with $V=\\infty$, only $\\psi=0$ allows it. Normalisation is not the reason: the constraint from the equation imposes the result. The energy is not made negative by this; it is positive. Continuity of $\\psi'$ is not required here and is not the cause of the vanishing.",
          "fr": "Dans l'équation stationnaire, $V\\psi$ doit rester fini et égal à $E\\psi-$ terme cinétique ; avec $V=\\infty$, seul $\\psi=0$ le permet. La normalisation n'est pas la raison : c'est la contrainte de l'équation qui impose le résultat. L'énergie n'est pas négative à cause de cela, elle est positive. La continuité de $\\psi'$ n'est pas exigée ici et n'est pas la cause de l'annulation."
        }
      },
      {
        "id": "qm-622",
        "source": "mnemo#622",
        "statement": {
          "en": "In an infinite well of width $L$, one solves $-\\frac{\\hbar^2}{2m}\\psi''=E\\psi$ on $[0,L]$ with $\\psi(0)=\\psi(L)=0$. Where does the quantisation of energy come from?",
          "fr": "Dans un puits infini de largeur $L$, on résout $-\\frac{\\hbar^2}{2m}\\psi''=E\\psi$ sur $[0,L]$ avec $\\psi(0)=\\psi(L)=0$. D'où vient la quantification de l'énergie ?"
        },
        "choices": [
          {
            "text": {
              "en": "From $\\psi(0)=0$, which gives $\\psi\\propto\\sin kx$, then from $\\psi(L)=0$, which imposes $kL=n\\pi$",
              "fr": "De $\\psi(0)=0$ qui donne $\\psi\\propto\\sin kx$, puis de $\\psi(L)=0$ qui impose $kL=n\\pi$"
            },
            "correct": true
          },
          {
            "text": {
              "en": "From the normalisation of $\\psi$, which fixes $k$ to discrete values",
              "fr": "De la normalisation de $\\psi$, qui fixe $k$ à des valeurs discrètes"
            }
          },
          {
            "text": {
              "en": "From the continuity of $\\psi'$ at $L$, which forces $k$ to be an integer",
              "fr": "De la continuité de $\\psi'$ en $L$, qui impose $k$ entier"
            }
          },
          {
            "text": {
              "en": "From the condition $\\psi(0)=0$ alone, which already imposes $k=n\\pi/L$",
              "fr": "De la condition $\\psi(0)=0$ seule, qui impose déjà $k=n\\pi/L$"
            }
          }
        ],
        "explanation": {
          "en": "The condition at $0$ eliminates the cosine, the one at $L$ restricts $k$ to $n\\pi/L$. Normalisation only fixes the constant $C$, not $k$. $\\psi'$ is not continuous and plays no role. The condition at $0$ alone does not constrain $k$.",
          "fr": "La condition en $0$ élimine le cosinus, celle en $L$ restreint $k$ à $n\\pi/L$. La normalisation ne fixe que la constante $C$, pas $k$. $\\psi'$ n'est pas continue et n'intervient pas. La condition en $0$ seule ne contraint pas $k$."
        }
      },
      {
        "id": "qm-652",
        "source": "mnemo#652",
        "statement": {
          "en": "For a particle of mass $m$ in a finite square well of depth $V_0$ (potential $-V_0$ for $|x|<a$, zero elsewhere), one looks for bound states with energy $-V_0<E<0$. How does the solution of the stationary Schrödinger equation behave?",
          "fr": "Pour une particule de masse $m$ dans un puits carré fini de profondeur $V_0$ (potentiel $-V_0$ dans $|x|<a$, nul ailleurs), on cherche des états liés d'énergie $-V_0<E<0$. Quel est le comportement de la solution de l'équation de Schrödinger stationnaire ?"
        },
        "choices": [
          {
            "text": {
              "en": "Oscillating inside the well since $E$ is above the potential, exponential outside since $E$ is below it",
              "fr": "Oscillante dans le puits car $E$ est au-dessus du potentiel, exponentielle à l'extérieur car $E$ est en dessous"
            },
            "correct": true
          },
          {
            "text": {
              "en": "Exponential inside the well since $E<0$, oscillating outside since $E>-V_0$",
              "fr": "Exponentielle dans le puits car $E<0$, oscillante à l'extérieur car $E>-V_0$"
            }
          },
          {
            "text": {
              "en": "Oscillating everywhere, since the energy is above the bottom of the well",
              "fr": "Oscillante partout, car l'énergie est supérieure au fond du puits"
            }
          },
          {
            "text": {
              "en": "Exponential everywhere, since the energy is negative",
              "fr": "Exponentielle partout, car l'énergie est négative"
            }
          }
        ],
        "explanation": {
          "en": "The sign of $E-V$ decides: positive in the well (oscillating), negative outside (exponential). Wrong: the second option swaps the two regions. Wrong: outside, $E<V=0$, so no oscillation. Wrong: inside the well, $E-V=E+V_0>0$, so no real exponential.",
          "fr": "Le signe de $E-V$ décide : positif dans le puits (oscillant), négatif à l'extérieur (exponentiel). Fausse : c'est l'inversion des deux régions. Fausse : à l'extérieur $E<V=0$, donc pas d'oscillation. Fausse : dans le puits $E-V=E+V_0>0$, donc pas d'exponentielle réelle."
        }
      }
    ],
    "trap": {
      "id": "qm-661",
      "source": "mnemo#661",
      "statement": {
        "en": "Consider a symmetric 1D finite square well (potential $-V_0$ for $|x|<a$, zero elsewhere), with $R^2=2mV_0a^2/\\hbar^2$ very small (a very shallow well). Which statement about its bound states ($-V_0<E<0$) is correct?",
        "fr": "On considère un puits carré fini symétrique 1D (potentiel $-V_0$ pour $|x|<a$, nul ailleurs), avec $R^2=2mV_0a^2/\\hbar^2$ très petit (puits très peu profond). Parmi les affirmations suivantes sur ses états liés ($-V_0<E<0$), laquelle est correcte ?"
      },
      "choices": [
        {
          "text": {
            "en": "There is always at least one bound state, even, because the branch of $X\\tan X=Y$ starting at the origin crosses every circle.",
            "fr": "Il existe toujours au moins un état lié, pair, car la branche de $X\\tan X=Y$ issue de l'origine coupe tout cercle."
          },
          "correct": true
        },
        {
          "text": {
            "en": "There is no bound state if $R^2<\\pi^2/4$, as for the well with an infinite wall on one side.",
            "fr": "Il n'existe aucun état lié si $R^2<\\pi^2/4$, comme pour le puits infini d'un côté."
          }
        },
        {
          "text": {
            "en": "There is always at least one bound state, but it is odd, since it must vanish at the centre of the well.",
            "fr": "Il existe toujours au moins un état lié, mais il est impair, car il doit s'annuler au centre du puits."
          }
        },
        {
          "text": {
            "en": "There is a bound state only if $R$ exceeds a critical value that depends on the parity of the state.",
            "fr": "Il existe un état lié seulement si $R$ dépasse une valeur critique qui dépend de la parité de l'état."
          }
        }
      ],
      "explanation": {
        "en": "The branch of $X\\tan X=Y$ starts at the origin with $Y\\approx X^2$, increasing, so it crosses the circle even for a tiny radius, and this state is even. The threshold $\\pi^2/4$ belongs to the half-infinite well, where only odd states survive. The ground state is not odd: it has no node. There is no threshold for the even family.",
        "fr": "La branche de $X\\tan X=Y$ part de l'origine avec $Y\\approx X^2$ croissant, donc coupe le cercle même de rayon minuscule, et cet état est pair. Le seuil $\\pi^2/4$ concerne le puits semi-infini, où seuls les états impairs subsistent. Le fondamental n'est pas impair : il n'a pas de nœud. Il n'y a pas de seuil pour la famille paire."
      }
    },
    "check": {
      "id": "qm-663",
      "source": "mnemo#663",
      "statement": {
        "en": "A well is infinite for $x<0$, zero for $0<x<a$ and equal to $V_0$ for $x>a$. Let $R^2=2mV_0a^2/\\hbar^2$. $V_0$ is gradually decreased at fixed $a$. What happens to the bound states?",
        "fr": "Un puits est infini pour $x<0$, nul pour $0<x<a$ et égal à $V_0$ pour $x>a$. On pose $R^2=2mV_0a^2/\\hbar^2$. On diminue progressivement $V_0$ à $a$ fixé. Que se passe-t-il pour les états liés ?"
      },
      "choices": [
        {
          "text": {
            "en": "The last bound state disappears when $R^2$ drops below a non-zero threshold; after that there is no bound state at all.",
            "fr": "Le dernier état lié disparaît quand $R^2$ passe sous un seuil non nul, puis il n'y a plus aucun état lié."
          },
          "correct": true
        },
        {
          "text": {
            "en": "There is always one bound state left, more and more spread out in the region $x>a$.",
            "fr": "Il reste toujours un état lié, de plus en plus étalé dans la région $x>a$."
          }
        },
        {
          "text": {
            "en": "The last bound state disappears only in the limit $V_0\\to0$.",
            "fr": "Le dernier état lié disparaît seulement à la limite $V_0\\to0$."
          }
        },
        {
          "text": {
            "en": "The last bound state becomes even when $R^2$ drops below a non-zero threshold.",
            "fr": "Le dernier état lié devient pair quand $R^2$ passe sous un seuil non nul."
          }
        }
      ],
      "explanation": {
        "en": "Only the odd family survives, and its first branch crosses the circle only if $R^2>\\pi^2/4$, so the last state disappears at a finite threshold. Unlike the symmetric well, no state is guaranteed, so the state does not survive down to $V_0=0$. Parity is meaningless here: even states are excluded by the condition at $x=0$.",
        "fr": "Seule la famille impaire subsiste et sa première branche ne coupe le cercle que si $R^2>\\pi^2/4$, donc le dernier état disparaît à un seuil fini. Contrairement au puits symétrique, il n'y a pas d'état garanti, donc l'état ne persiste pas jusqu'à $V_0=0$. La parité n'a pas de sens ici : les états pairs sont exclus par la condition en $x=0$."
      }
    },
    "exercises": [
      {
        "id": "qm-687",
        "source": "mnemo#687",
        "statement": {
          "en": "A particle of mass $m$ is in a finite potential well, in a state with energy below the potential outside the well. What can be said about the probability of finding it outside the well?",
          "fr": "Une particule de masse $m$ est dans un puits de potentiel fini, dans un état d'énergie inférieure au potentiel à l'extérieur du puits. Que peut-on dire de la probabilité de la trouver hors du puits ?"
        },
        "choices": [
          {
            "text": {
              "en": "It is non-zero, since the wave function decays exponentially without vanishing, while staying normalisable",
              "fr": "Elle est non nulle, car la fonction d'onde décroît exponentiellement sans s'annuler, tout en restant normalisable"
            },
            "correct": true
          },
          {
            "text": {
              "en": "It is zero, since the state is bound and therefore strictly localised in the well",
              "fr": "Elle est nulle, car l'état est lié donc strictement localisé dans le puits"
            }
          },
          {
            "text": {
              "en": "It is non-zero, since the wave function oscillates there and is not normalisable",
              "fr": "Elle est non nulle, car la fonction d'onde y est oscillante et non normalisable"
            }
          },
          {
            "text": {
              "en": "It is zero, since the energy is below the outside potential, which forbids any presence",
              "fr": "Elle est nulle, car l'énergie est inférieure au potentiel extérieur, ce qui interdit toute présence"
            }
          }
        ],
        "explanation": {
          "en": "For a finite well, the exponential tail is non-zero but integrable, so the state is bound and the probability outside the well is non-zero. There is no strict localisation (that is specific to the infinite well). The wave function does not oscillate outside the well for a bound state. The classical prohibition does not apply in quantum mechanics.",
          "fr": "Pour un puits fini, la queue exponentielle est non nulle mais intégrable, donc l'état est lié et la probabilité hors du puits est non nulle. Il n'y a pas de localisation stricte (réservée au puits infini). La fonction d'onde n'est pas oscillante hors du puits pour un état lié. L'interdiction classique n'a pas lieu en mécanique quantique."
        }
      },
      {
        "id": "qm-659",
        "source": "mnemo#659",
        "statement": {
          "en": "In the graphical method for the finite square well, the depth $V_0$ is increased at fixed $a$. What happens to the set of solutions, the intersections of the circle of radius $R$ with the quantisation curves?",
          "fr": "Dans la méthode graphique du puits carré fini, on augmente la profondeur $V_0$ à $a$ fixé. Que devient l'ensemble des solutions, intersections du cercle de rayon $R$ avec les courbes de quantification ?"
        },
        "choices": [
          {
            "text": {
              "en": "The radius $R$ grows and the circle crosses more branches: the number of bound states increases, but stays finite",
              "fr": "Le rayon $R$ croît, le cercle coupe davantage de branches : le nombre d'états liés augmente, toujours fini"
            },
            "correct": true
          },
          {
            "text": {
              "en": "The radius $R$ grows but the number of intersections stays the same; only their positions change",
              "fr": "Le rayon $R$ croît mais le nombre d'intersections reste le même, seules leurs positions changent"
            }
          },
          {
            "text": {
              "en": "The radius $R$ shrinks and bound states disappear",
              "fr": "Le rayon $R$ diminue et des états liés disparaissent"
            }
          },
          {
            "text": {
              "en": "The number of bound states becomes infinite as soon as $V_0$ exceeds a finite critical value",
              "fr": "Le nombre d'états liés devient infini dès que $V_0$ dépasse une valeur critique finie"
            }
          }
        ],
        "explanation": {
          "en": "$R^2=2mV_0a^2/\\hbar^2$ grows with $V_0$; the circle reaches new branches of $\\tan$ and $\\cot$, but for finite $V_0$ there are always finitely many. Wrong: new branches are reached, so the number changes. Wrong: $R$ increases with $V_0$. Wrong: infinitely many states are only reached in the limit $V_0\\to\\infty$.",
          "fr": "$R^2=2mV_0a^2/\\hbar^2$ croît avec $V_0$ ; le cercle recoupe de nouvelles branches de $\\tan$ et $\\cot$, mais pour $V_0$ fini il y en a toujours un nombre fini. Fausse : de nouvelles branches sont atteintes, le nombre change. Fausse : $R$ augmente avec $V_0$. Fausse : l'infinité n'est atteinte qu'à la limite $V_0\\to\\infty$."
        }
      },
      {
        "id": "qm-655",
        "source": "mnemo#655",
        "statement": {
          "en": "Consider a symmetric finite square well in 1D. A student claims that at a given bound energy $E$ there could be both a non-trivial even solution and a non-trivial odd one. What can one answer?",
          "fr": "On considère un puits carré fini symétrique en 1D. Un étudiant affirme qu'à une énergie liée $E$ donnée, on pourrait avoir à la fois une solution paire et une solution impaire non triviales. Que peut-on répondre ?"
        },
        "choices": [
          {
            "text": {
              "en": "It is impossible: the two quantisation conditions cannot hold together, so only one block is non-trivial at a given $E$",
              "fr": "C'est impossible : les deux conditions de quantification ne peuvent être satisfaites ensemble, donc un seul bloc est non trivial à $E$ donné"
            },
            "correct": true
          },
          {
            "text": {
              "en": "It is possible: the symmetry of the potential imposes an even/odd degeneracy",
              "fr": "C'est possible : la symétrie du potentiel impose une dégénérescence pair/impair"
            }
          },
          {
            "text": {
              "en": "It is possible if the well is deep enough, since there are then more bound states",
              "fr": "C'est possible si le puits est assez profond, car il y a alors plus d'états liés"
            }
          },
          {
            "text": {
              "en": "It is impossible only if $E$ is close to $0$",
              "fr": "C'est impossible seulement si $E$ est proche de $0$"
            }
          }
        ],
        "explanation": {
          "en": "The two conditions $\\kappa=q\\tan(qa)$ and $\\kappa=-q\\cot(qa)$ would require $\\tan^2(qa)=-1$, which is absurd; only one block is active. Wrong: 1D bound states are not degenerate. Wrong: depth adds levels at distinct energies, not coincidences. Wrong: the impossibility holds for every bound energy.",
          "fr": "Les deux conditions $\\kappa=q\\tan(qa)$ et $\\kappa=-q\\cot(qa)$ exigeraient $\\tan^2(qa)=-1$, absurde ; un seul bloc est actif. Fausse : les états liés 1D ne sont pas dégénérés. Fausse : la profondeur ajoute des niveaux d'énergies distinctes, pas de coïncidence. Fausse : l'impossibilité vaut pour toute énergie liée."
        }
      }
    ]
  },
  "barrier": {
    "entry": [
      {
        "id": "qm-690",
        "source": "mnemo#690",
        "statement": {
          "en": "A particle of energy $E$ meets a potential barrier of height $V_0$ and width $a$, with $E<V_0$. What is the form of the stationary solution of the Schrödinger equation?",
          "fr": "Une particule d'énergie $E$ rencontre une barrière de potentiel de hauteur $V_0$ et de largeur $a$, avec $E<V_0$. Quelle est la forme de la solution stationnaire de l'équation de Schrödinger ?"
        },
        "choices": [
          {
            "text": {
              "en": "Oscillating outside the barrier and a real exponential inside it",
              "fr": "Oscillante hors de la barrière et exponentielle réelle dans la barrière"
            },
            "correct": true
          },
          {
            "text": {
              "en": "A real exponential outside the barrier and oscillating inside it",
              "fr": "Exponentielle réelle hors de la barrière et oscillante dans la barrière"
            }
          },
          {
            "text": {
              "en": "Oscillating everywhere, with a different wave number inside the barrier",
              "fr": "Oscillante partout, avec un vecteur d'onde différent dans la barrière"
            }
          },
          {
            "text": {
              "en": "A real exponential everywhere, since $E<V_0$",
              "fr": "Exponentielle réelle partout, car $E<V_0$"
            }
          }
        ],
        "explanation": {
          "en": "Outside the barrier $E>V$, hence waves $e^{\\pm ikx}$; inside the barrier $E<V_0$, hence real exponentials. The second option swaps the two regimes. Oscillating everywhere would require $E>V_0$. Exponential everywhere forgets that $E>0$ outside the barrier.",
          "fr": "Hors de la barrière $E>V$, d'où des ondes $e^{\\pm ikx}$ ; dans la barrière $E<V_0$, d'où des exponentielles réelles. L'inverse inverse les régimes. Oscillante partout supposerait $E>V_0$. Exponentielle partout oublie que $E>0$ hors de la barrière."
        }
      },
      {
        "id": "qm-688",
        "source": "mnemo#688",
        "statement": {
          "en": "In one-dimensional quantum mechanics, one compares the bound states and the scattering states of a potential well. Which property characterises a scattering state?",
          "fr": "En mécanique quantique à une dimension, on compare états liés et états de diffusion d'un puits de potentiel. Laquelle de ces propriétés caractérise un état de diffusion ?"
        },
        "choices": [
          {
            "text": {
              "en": "Its energy exceeds the potential outside, and its wave function is not normalisable",
              "fr": "Son énergie dépasse le potentiel à l'extérieur et sa fonction d'onde n'est pas normalisable"
            },
            "correct": true
          },
          {
            "text": {
              "en": "Its energy is below the outside potential, and its wave function decays",
              "fr": "Son énergie est inférieure au potentiel extérieur et sa fonction d'onde décroît"
            }
          },
          {
            "text": {
              "en": "Its energy is quantised by the matching conditions, and its wave function is normalisable",
              "fr": "Son énergie est quantifiée par les conditions de raccordement et sa fonction d'onde est normalisable"
            }
          },
          {
            "text": {
              "en": "Its energy exceeds the outside potential, but its wave function is normalisable",
              "fr": "Son énergie dépasse le potentiel extérieur mais sa fonction d'onde est normalisable"
            }
          }
        ],
        "explanation": {
          "en": "A scattering state has an energy above the outside potential, hence an oscillating, non-normalisable wave function. Decay is specific to bound states. Quantisation and normalisability go together with bound states. An energy above the outside potential is incompatible with a normalisable wave function.",
          "fr": "Un état de diffusion a une énergie supérieure au potentiel à l'extérieur, donc une fonction d'onde oscillante non normalisable. La décroissance est propre aux états liés. La quantification et la normalisabilité vont ensemble avec les états liés. Une énergie supérieure au potentiel extérieur est incompatible avec une fonction d'onde normalisable."
        }
      },
      {
        "id": "qm-689",
        "source": "mnemo#689",
        "statement": {
          "en": "For a localised potential, one solves the stationary Schrödinger equation with an energy $E$ above the potential outside. $\\psi$ and $\\psi'$ are matched at the edges. What can be said about the wave number $k$ and the spectrum?",
          "fr": "Pour un potentiel localisé, on résout l'équation de Schrödinger stationnaire avec une énergie $E$ supérieure au potentiel à l'extérieur. On raccorde $\\psi$ et $\\psi'$ aux bords. Que dit-on du vecteur d'onde $k$ et du spectre ?"
        },
        "choices": [
          {
            "text": {
              "en": "$k$ can take any positive value: the spectrum is continuous",
              "fr": "$k$ peut prendre toute valeur positive : le spectre est continu"
            },
            "correct": true
          },
          {
            "text": {
              "en": "$k$ is quantised, because the matching conditions impose discrete values",
              "fr": "$k$ est quantifié car les raccordements imposent des valeurs discrètes"
            }
          },
          {
            "text": {
              "en": "$k$ is quantised, because the wave function must be normalisable",
              "fr": "$k$ est quantifié car la fonction d'onde doit être normalisable"
            }
          },
          {
            "text": {
              "en": "$k$ is unique, fixed by the height of the potential",
              "fr": "$k$ est unique, fixé par la hauteur du potentiel"
            }
          }
        ],
        "explanation": {
          "en": "The matching conditions relate the coefficients but impose no condition on $k$: the spectrum is continuous. Quantisation would come from a decay requirement, absent here. Normalisability is not imposed on scattering states. $k$ is tied to $E$, which is free.",
          "fr": "Les raccordements relient les coefficients mais n'imposent aucune condition sur $k$ : le spectre est continu. La quantification viendrait d'une exigence de décroissance, absente ici. La normalisabilité n'est pas imposée aux états de diffusion. $k$ est lié à $E$, qui est libre."
        }
      },
      {
        "id": "qm-696",
        "source": "mnemo#696",
        "statement": {
          "en": "In one-dimensional quantum mechanics, the scattering states $\\psi^+_k(x)$ (plane waves scattered by a potential, with continuous energy) are not normalisable. How does one build a physical state from them?",
          "fr": "En mécanique quantique à une dimension, les états de diffusion $\\psi^+_k(x)$ (ondes planes diffusées par un potentiel, d'énergie continue) ne sont pas normalisables. Comment construit-on un état physique à partir d'eux ?"
        },
        "choices": [
          {
            "text": {
              "en": "Through a superposition $\\int \\alpha(k)\\psi^+_k(x)\\,dk$ with $\\alpha$ square-integrable, which gives a wavepacket of finite norm",
              "fr": "Par une superposition $\\int \\alpha(k)\\psi^+_k(x)\\,dk$ avec $\\alpha$ de carré intégrable, ce qui donne un paquet d'ondes de norme finie"
            },
            "correct": true
          },
          {
            "text": {
              "en": "By choosing a single $k$ and multiplying $\\psi^+_k$ by a well-chosen normalisation constant",
              "fr": "En choisissant un seul $k$ et en multipliant $\\psi^+_k$ par une constante de normalisation bien choisie"
            }
          },
          {
            "text": {
              "en": "By imposing that $\\psi^+_k$ vanishes at $x=\\pm\\infty$ through a suitable choice of the reflection and transmission coefficients",
              "fr": "En imposant que $\\psi^+_k$ s'annule en $x=\\pm\\infty$ par un choix adapté des coefficients de réflexion et de transmission"
            }
          },
          {
            "text": {
              "en": "By quantising the values of $k$ as for a bound state, to get a normalisable discrete spectrum",
              "fr": "En quantifiant les valeurs de $k$ comme pour un état lié, pour obtenir un spectre discret normalisable"
            }
          }
        ],
        "explanation": {
          "en": "A superposition with square-integrable $\\alpha$ has finite norm. A single $k$ remains a wave extending to infinity, not normalisable whatever the constant. Making $\\psi$ vanish at infinity through $r$ and $t$ is impossible: they are fixed by the matching conditions, and the modulus of the wave does not decay. The scattering spectrum is continuous: $k$ is not quantised.",
          "fr": "Une superposition avec $\\alpha$ de carré intégrable donne une norme finie. Un seul $k$ reste une onde étendue à l'infini, non normalisable, quelle que soit la constante. Annuler $\\psi$ à l'infini par les coefficients $r$, $t$ est impossible : ils sont fixés par les raccordements et le module de l'onde ne décroît pas. Le spectre de diffusion est continu : il n'y a pas de quantification de $k$."
        }
      }
    ],
    "trap": {
      "id": "barrier-trap-1",
      "statement": {
        "en": "Further down this page, a Gaussian packet with central energy $E(k_0) = 2$ meets a barrier with $V_0 = 3$, $a = 1$. A plane wave of energy exactly $2$ would be transmitted with $T \\approx 0.19$. Before running the simulation: what do you expect for the transmitted fraction of the packet?",
        "fr": "Plus bas sur cette page, un paquet gaussien d'énergie centrale $E(k_0) = 2$ arrive sur une barrière $V_0 = 3$, $a = 1$. Une onde plane d'énergie exactement $2$ serait transmise avec $T \\approx 0{,}19$. Avant de lancer la simulation : que prévoyez-vous pour la fraction transmise du paquet ?"
      },
      "choices": [
        {
          "text": {
            "en": "More than $0.19$: the packet also holds energies above $E(k_0)$, which get through much more easily",
            "fr": "Plus de $0{,}19$ : le paquet contient aussi des énergies au-dessus de $E(k_0)$, beaucoup mieux transmises"
          },
          "correct": true
        },
        {
          "text": {
            "en": "Exactly $0.19$: only the central energy matters",
            "fr": "Exactement $0{,}19$ : seule l'énergie centrale compte"
          }
        },
        {
          "text": {
            "en": "Less than $0.19$: the packet spreads out and loses some of its energy inside the barrier",
            "fr": "Moins de $0{,}19$ : le paquet s'étale et perd une partie de son énergie dans la barrière"
          }
        },
        {
          "text": {
            "en": "About $0.10$: half of the packet lies below the central energy, so only half gets the plane-wave transmission",
            "fr": "Environ $0{,}10$ : la moitié du paquet est sous l'énergie centrale, donc seule la moitié est transmise comme l'onde plane"
          }
        }
      ],
      "explanation": {
        "en": "The transmitted fraction is $\\langle T(E)\\rangle = \\int |\\varphi(k)|^2\\, T(E(k))\\, dk \\approx 0.25$ here. Below the barrier $T(E)$ grows almost exponentially with $E$, so the components above $E(k_0)$ gain more than those below lose, and the average exceeds the value at the centre. A plane wave has one energy; a packet has a spread of them.",
        "fr": "La fraction transmise vaut $\\langle T(E)\\rangle = \\int |\\varphi(k)|^2\\, T(E(k))\\, dk \\approx 0{,}25$ ici. Sous la barrière, $T(E)$ croît presque exponentiellement avec $E$ : les composantes au-dessus de $E(k_0)$ gagnent plus que ce que perdent celles d'en dessous, et la moyenne dépasse la valeur au centre. Une onde plane n'a qu'une énergie ; un paquet en a toute une distribution."
      }
    },
    "check": {
      "id": "qm-396",
      "source": "mnemo#396",
      "statement": {
        "en": "A free particle of mass $m$ and energy $E(p)=p^2/2m$ is described by a wavepacket with normalised coefficients $a(p)$. How is the mean energy $\\langle H\\rangle$ obtained?",
        "fr": "Une particule libre, de masse $m$ et d'énergie $E(p)=p^2/2m$, est décrite par un paquet d'ondes de coefficients $a(p)$ normalisés. Comment s'obtient l'énergie moyenne $\\langle H\\rangle$ ?"
      },
      "choices": [
        {
          "text": {
            "en": "By averaging $E(p)$ with weight $|a(p)|^2$ over all momenta",
            "fr": "En moyennant $E(p)$ avec le poids $|a(p)|^2$ sur toutes les impulsions"
          },
          "correct": true
        },
        {
          "text": {
            "en": "By evaluating $E$ at the mean momentum only, $\\langle p\\rangle^2/2m$",
            "fr": "En évaluant $E$ à l'impulsion moyenne seulement, $\\langle p\\rangle^2/2m$"
          }
        },
        {
          "text": {
            "en": "By integrating $E(p)\\,a(p)$ without the squared modulus",
            "fr": "En intégrant $E(p)\\,a(p)$ sans le module carré"
          }
        },
        {
          "text": {
            "en": "By integrating $E(p)$ with weight $|a(p)|^2$ over positive momenta only",
            "fr": "En intégrant $E(p)$ avec le poids $|a(p)|^2$ sur les seules impulsions positives"
          }
        }
      ],
      "explanation": {
        "en": "$H$ is diagonal in momentum, so $\\langle H\\rangle=\\int E(p)|a(p)|^2\\,\\mathrm{d}p$. Evaluating at the mean momentum ignores the spread, because $E$ is not linear. Without the squared modulus it is not a probability-weighted average. Restricting to $p>0$ leaves out possible momenta.",
        "fr": "$H$ est diagonal en impulsion, donc $\\langle H\\rangle=\\int E(p)|a(p)|^2\\,\\mathrm{d}p$. Évaluer à l'impulsion moyenne ignore la dispersion, car $E$ n'est pas linéaire. Sans module carré, ce n'est pas une moyenne pondérée par une probabilité. Restreindre aux $p>0$ omet des impulsions possibles."
      }
    },
    "exercises": [
      {
        "id": "qm-691",
        "source": "mnemo#691",
        "statement": {
          "en": "For the barrier ($E<V_0$), continuity of $\\psi$ and $\\psi'$ is imposed at $x=0$ and $x=a$, which gives four equations for six coefficients. Why is $k$ not quantised?",
          "fr": "Pour la barrière ($E<V_0$), on impose la continuité de $\\psi$ et $\\psi'$ en $x=0$ et $x=a$, ce qui donne quatre équations sur six coefficients. Pourquoi $k$ n'est-il pas quantifié ?"
        },
        "choices": [
          {
            "text": {
              "en": "No condition forces the solution to vanish at infinity: the equations only relate the coefficients, with no constraint on $k$",
              "fr": "Aucune condition ne force une annulation à l'infini : les équations relient seulement les coefficients, sans contrainte sur $k$"
            },
            "correct": true
          },
          {
            "text": {
              "en": "The four equations are dependent, so $k$ is undetermined by default",
              "fr": "Les quatre équations sont dépendantes, donc $k$ est indéterminé par défaut"
            }
          },
          {
            "text": {
              "en": "The exponential solutions inside the barrier cancel the quantisation",
              "fr": "Les solutions exponentielles dans la barrière annulent la quantification"
            }
          },
          {
            "text": {
              "en": "The matching conditions only involve $\\psi$, not $\\psi'$",
              "fr": "Les conditions de raccordement ne portent que sur $\\psi$ et pas sur $\\psi'$"
            }
          }
        ],
        "explanation": {
          "en": "The matching conditions fix relations between coefficients, but a solution exists for every $k$, since normalisability is not required. The equations are not degenerate because of this. The exponentials inside the barrier play no such role. The matching conditions do involve both $\\psi$ and $\\psi'$.",
          "fr": "Les raccordements fixent des relations entre coefficients, mais pour tout $k$ une solution existe, car on n'exige pas de normalisabilité. Les équations ne sont pas dégénérées de ce fait. Les exponentielles de la barrière n'ont pas ce rôle. Les raccordements portent bien sur $\\psi$ et $\\psi'$."
        }
      },
      {
        "id": "qm-692",
        "source": "mnemo#692",
        "statement": {
          "en": "For a barrier symmetric about $x=a/2$, the scattering states $\\psi^+_k$ (incident from the left) and $\\psi^-_k$ (incident from the right) are exchanged by $(x-a/2)\\to-(x-a/2)$. What follows for the coefficients $r(k)$ and $t(k)$?",
          "fr": "Pour une barrière symétrique par rapport à $x=a/2$, les états de diffusion $\\psi^+_k$ (incidence par la gauche) et $\\psi^-_k$ (incidence par la droite) sont échangés par $(x-a/2)\\to-(x-a/2)$. Quelle conséquence en tire-t-on sur les coefficients $r(k)$ et $t(k)$ ?"
        },
        "choices": [
          {
            "text": {
              "en": "They are identical for both directions of incidence",
              "fr": "Ils sont identiques pour les deux sens d'incidence"
            },
            "correct": true
          },
          {
            "text": {
              "en": "They are complex conjugates from one direction to the other",
              "fr": "Ils sont complexes conjugués d'un sens à l'autre"
            }
          },
          {
            "text": {
              "en": "$r$ changes with the direction but $t$ stays the same",
              "fr": "$r$ change de sens mais $t$ reste identique"
            }
          },
          {
            "text": {
              "en": "They are identical only if $k$ is quantised",
              "fr": "Ils sont identiques seulement si $k$ est quantifié"
            }
          }
        ],
        "explanation": {
          "en": "The symmetry exchanges the two states while keeping the same coefficients, so $r$ and $t$ do not depend on the direction. Complex conjugation plays no role here. The symmetry does not single out $r$ from $t$. $k$ is not quantised.",
          "fr": "La symétrie échange les deux états en conservant les mêmes coefficients, donc $r$ et $t$ ne dépendent pas du sens. Le conjugué complexe n'intervient pas ici. Une distinction entre $r$ et $t$ n'est pas fournie par la symétrie. $k$ n'est pas quantifié."
        }
      },
      {
        "id": "qm-697",
        "source": "mnemo#697",
        "statement": {
          "en": "Scattering states $\\psi^+_k$ satisfy $\\int \\psi^+_k(x)(\\psi^+_{k'}(x))^*\\,dx=\\delta(k-k')$. One forms $\\psi=\\int_0^\\infty \\alpha(k)\\psi^+_k\\,dk$. What is the squared norm of $\\psi$?",
          "fr": "Des états de diffusion $\\psi^+_k$ vérifient $\\int \\psi^+_k(x)(\\psi^+_{k'}(x))^*\\,dx=\\delta(k-k')$. On forme $\\psi=\\int_0^\\infty \\alpha(k)\\psi^+_k\\,dk$. Quelle est la norme au carré de $\\psi$ ?"
        },
        "choices": [
          {
            "text": {
              "en": "$\\int_0^\\infty |\\alpha(k)|^2\\,dk$, finite since $\\alpha$ is square-integrable",
              "fr": "$\\int_0^\\infty |\\alpha(k)|^2\\,dk$, finie car $\\alpha$ est de carré intégrable"
            },
            "correct": true
          },
          {
            "text": {
              "en": "$\\int_0^\\infty |\\alpha(k)|\\,dk$, finite as soon as $\\alpha$ is integrable",
              "fr": "$\\int_0^\\infty |\\alpha(k)|\\,dk$, finie dès que $\\alpha$ est intégrable"
            }
          },
          {
            "text": {
              "en": "$\\delta(0)\\int_0^\\infty |\\alpha(k)|^2\\,dk$, which always diverges because of the delta",
              "fr": "$\\delta(0)\\int_0^\\infty |\\alpha(k)|^2\\,dk$, qui diverge toujours à cause du delta"
            }
          },
          {
            "text": {
              "en": "$\\left|\\int_0^\\infty \\alpha(k)\\,dk\\right|^2$, since the states $\\psi^+_k$ all interfere constructively",
              "fr": "$\\left|\\int_0^\\infty \\alpha(k)\\,dk\\right|^2$, car les états $\\psi^+_k$ interfèrent tous de façon constructive"
            }
          }
        ],
        "explanation": {
          "en": "The double integral over $k$, $k'$ is reduced by $\\delta(k-k')$ to $\\int|\\alpha|^2dk$. The norm with $|\\alpha|$ instead of $|\\alpha|^2$ is wrong. No $\\delta(0)$ appears: the delta serves to remove one integral. The coherent sum of amplitudes would ignore the orthogonality of the $\\psi^+_k$ for different $k$.",
          "fr": "La double intégrale sur $k$, $k'$ est réduite par $\\delta(k-k')$ à $\\int|\\alpha|^2dk$. La norme avec $|\\alpha|$ au lieu de $|\\alpha|^2$ est fausse. Le $\\delta(0)$ n'apparaît pas : le delta sert à supprimer une intégrale. La somme cohérente des amplitudes ignorerait l'orthogonalité des $\\psi^+_k$ entre $k$ différents."
        }
      },
      {
        "id": "qm-699",
        "source": "mnemo#699",
        "statement": {
          "en": "To get the matching condition at $x=0$ for a potential $\\alpha\\delta(x)$, one integrates the stationary Schrödinger equation over $[-\\varepsilon,\\varepsilon]$ and then lets $\\varepsilon\\to0$. Why does the term $E\\psi$ not contribute to the jump of $\\psi'$?",
          "fr": "Pour obtenir la condition de raccordement en $x=0$ d'un potentiel $\\alpha\\delta(x)$, on intègre l'équation de Schrödinger stationnaire sur $[-\\varepsilon,\\varepsilon]$ puis on fait $\\varepsilon\\to0$. Pourquoi le terme $E\\psi$ ne contribue-t-il pas au saut de $\\psi'$ ?"
        },
        "choices": [
          {
            "text": {
              "en": "Its integral tends to 0, since $\\psi$ is bounded and the interval becomes infinitely small",
              "fr": "Son intégrale tend vers 0 car $\\psi$ est bornée et l'intervalle devient infiniment petit"
            },
            "correct": true
          },
          {
            "text": {
              "en": "Because $E=0$ near the delta",
              "fr": "Parce que $E=0$ au voisinage du delta"
            }
          },
          {
            "text": {
              "en": "Because $\\psi$ vanishes at $x=0$",
              "fr": "Parce que $\\psi$ s'annule en $x=0$"
            }
          },
          {
            "text": {
              "en": "Because its integral exactly cancels that of the term $\\alpha\\delta\\psi$",
              "fr": "Parce que son intégrale compense exactement celle du terme $\\alpha\\delta\\psi$"
            }
          }
        ],
        "explanation": {
          "en": "Since $\\psi$ is continuous, hence bounded near 0, $\\int E\\psi\\,dx\\sim 2\\varepsilon E\\psi\\to0$, whereas the integral of the delta gives $\\alpha\\psi(0)$ independently of $\\varepsilon$. The energy is not zero. $\\psi(0)$ is not zero in general (otherwise there would be no jump). There is no cancellation with the delta term: it is balanced by the jump of $\\psi'$.",
          "fr": "$\\psi$ étant continue donc bornée près de 0, $\\int E\\psi\\,dx\\sim 2\\varepsilon E\\psi\\to0$, alors que l'intégrale du delta vaut $\\alpha\\psi(0)$ indépendamment de $\\varepsilon$. L'énergie n'est pas nulle. $\\psi(0)$ n'est pas nulle en général (sinon il n'y aurait pas de saut). Il n'y a aucune compensation avec le terme delta : celui-ci est équilibré par le saut de $\\psi'$."
        }
      },
      {
        "kind": "numeric",
        "id": "barrier-num-1",
        "statement": {
          "en": "For the initial settings of the simulation ($V_0 = 3$, $a = 1$, $E(k_0) = 2$, in atomic units $\\hbar = m = 1$), compute the exact plane-wave transmission coefficient $T(E(k_0))$ with the formula on this page. Give three decimals.",
          "fr": "Pour les réglages initiaux de la simulation ($V_0 = 3$, $a = 1$, $E(k_0) = 2$, en unités atomiques $\\hbar = m = 1$), calculez le coefficient de transmission exact de l'onde plane, $T(E(k_0))$, avec la formule de la page. Donnez trois décimales."
        },
        "answer": 0.192,
        "tolerance": 0.002,
        "hints": [
          {
            "en": "Start with $\\varepsilon = E/V_0$ and $R^2 = 2mV_0a^2/\\hbar^2$.",
            "fr": "Commencez par $\\varepsilon = E/V_0$ et $R^2 = 2mV_0a^2/\\hbar^2$."
          },
          {
            "en": "Here $E < V_0$: the $\\sinh$ formula applies.",
            "fr": "Ici $E < V_0$ : c'est la formule en $\\sinh$ qui s'applique."
          },
          {
            "en": "$\\sqrt{R^2(1-\\varepsilon)} = \\sqrt{2}$.",
            "fr": "$\\sqrt{R^2(1-\\varepsilon)} = \\sqrt{2}$."
          }
        ],
        "explanation": {
          "en": "$\\varepsilon = 2/3$ and $R^2 = 6$, so $\\sqrt{R^2(1-\\varepsilon)} = \\sqrt{2} \\approx 1.414$ and $\\sinh^2\\sqrt{2} \\approx 3.746$. The denominator is $4\\varepsilon(1-\\varepsilon) = 8/9$, hence $T = \\left[1 + 3.746 \\times 9/8\\right]^{-1} \\approx 0.192$. This is the value the simulation shows for the plane wave, not the fraction the packet transmits.",
          "fr": "$\\varepsilon = 2/3$ et $R^2 = 6$, donc $\\sqrt{R^2(1-\\varepsilon)} = \\sqrt{2} \\approx 1{,}414$ et $\\sinh^2\\sqrt{2} \\approx 3{,}746$. Le dénominateur vaut $4\\varepsilon(1-\\varepsilon) = 8/9$, d'où $T = \\left[1 + 3{,}746 \\times 9/8\\right]^{-1} \\approx 0{,}192$. C'est la valeur que la simulation affiche pour l'onde plane, pas la fraction transmise par le paquet."
        }
      },
      {
        "kind": "slider",
        "id": "barrier-slider-1",
        "sim": "barrier",
        "statement": {
          "en": "Find settings for which the plane wave barely gets through, while the packet is more than 5% transmitted. Set the simulation's sliders, wait for the run to finish, then check.",
          "fr": "Trouvez des réglages pour lesquels l'onde plane ne passe presque pas, alors que le paquet est transmis à plus de 5 %. Réglez les curseurs de la simulation, attendez la fin du calcul, puis vérifiez."
        },
        "conditions": [
          {
            "quantity": "planeT",
            "op": "<",
            "value": 0.01
          },
          {
            "quantity": "packetT",
            "op": ">",
            "value": 0.05
          }
        ],
        "hints": [
          {
            "en": "For $T(E(k_0))$ to be tiny, the barrier must be high and wide compared with $E(k_0)$.",
            "fr": "Pour que $T(E(k_0))$ soit minuscule, la barrière doit être haute et large devant $E(k_0)$."
          },
          {
            "en": "For the average to stay large, some components of the packet must come close to $V_0$: a packet spread in energy, hence narrow in position (small $\\sigma$).",
            "fr": "Pour que la moyenne reste grande, il faut que des composantes du paquet approchent $V_0$ : un paquet étalé en énergie, donc étroit en position (petit $\\sigma$)."
          },
          {
            "en": "Try $E(k_0)$ a little below $V_0$, with a large $a$.",
            "fr": "Essayez $E(k_0)$ un peu sous $V_0$, avec $a$ grand."
          }
        ],
        "explanation": {
          "en": "For instance $E(k_0) = 6$, $V_0 = 8$, $a = 2$, $\\sigma = 1$ gives $T(E(k_0)) \\approx 0.001$ but $\\langle T(E)\\rangle \\approx 0.076$. Below the barrier, $T(E)$ grows exponentially with $E$: the average is dominated by the high-energy tail of the packet, part of which comes close to or above $V_0$ and gets almost entirely through. A packet narrower in momentum (large $\\sigma$) shrinks the gap.",
          "fr": "Par exemple $E(k_0) = 6$, $V_0 = 8$, $a = 2$, $\\sigma = 1$ donne $T(E(k_0)) \\approx 0{,}001$ mais $\\langle T(E)\\rangle \\approx 0{,}076$. Sous la barrière, $T(E)$ croît exponentiellement avec $E$ : la moyenne est dominée par la queue haute de la distribution en énergie, dont une partie approche ou dépasse $V_0$ et passe presque entièrement. Un paquet plus étroit en impulsion (grand $\\sigma$) réduit cet écart."
        }
      }
    ]
  }
};
