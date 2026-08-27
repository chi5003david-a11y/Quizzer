import { StudyMaterial, ExamAttempt } from '../types';

export const SAMPLE_MATERIALS: StudyMaterial[] = [
  {
    id: 'mat_zoravian_1987',
    userId: 'default_user',
    title: 'The Zoravian Learning Method (1987 Study Document)',
    fileName: 'Zoravian_Learning_Method_1987.txt',
    fileType: 'text',
    fileSize: 45000,
    uploadDate: '2026-08-26T12:00:00Z',
    summary: 'The Zoravian learning method was developed in 1987. It consists of three stages: Observation, Connection, and Reflection. The method uses a blue triangle as its learning symbol. In the Observation stage, learners document raw phenomena without forming premature hypotheses. In the Connection stage, structural analogies are mapped between separate domains. In the Reflection stage, cognitive synthesis transforms insights into enduring mental models.',
    qualityStatus: {
      isReadable: true,
      confidenceScore: 1.0,
      notes: 'Authoritative study document with explicit historical facts, stage mechanisms, and symbolic taxonomy.'
    },
    stats: {
      topicCount: 3,
      subtopicCount: 6,
      conceptCount: 12,
      estimatedStudyMinutes: 15,
      chunkCount: 4
    },
    learningObjectives: [
      'Identify the origin year (1987) and symbolic emblem (blue triangle) of the Zoravian method',
      'Detail the 3 sequential stages: Observation, Connection, and Reflection',
      'Explain the mechanism of documenting raw phenomena without premature hypotheses',
      'Apply structural domain mapping and cognitive synthesis to build mental models'
    ],
    topics: [
      {
        id: 'top_zora_foundations',
        name: 'Origins & Symbolic Representation',
        description: 'Historical formulation in 1987, foundational philosophy, and the blue triangle emblem.',
        subtopics: ['1987 Inception', 'Blue Triangle Emblem', 'Three-Stage Triad'],
        keyConcepts: [
          'The Zoravian learning method was developed in 1987.',
          'The method uses a blue triangle as its learning symbol.',
          'The framework is structured into exactly three stages: Observation, Connection, and Reflection.'
        ],
        definitions: [
          {
            term: 'Zoravian Method',
            definition: 'A 3-stage learning methodology created in 1987 using a blue triangle symbol, comprising Observation, Connection, and Reflection.',
            topic: 'Origins & Symbolic Representation'
          },
          {
            term: 'Blue Triangle',
            definition: 'The official learning symbol representing the three interconnected stages of the Zoravian method.',
            topic: 'Origins & Symbolic Representation'
          }
        ],
        formulasOrRules: ['Triad progression: Observation -> Connection -> Reflection']
      },
      {
        id: 'top_zora_observation_connection',
        name: 'Observation & Connection Stages',
        description: 'Unbiased phenomenon documentation and cross-domain structural analogical mapping.',
        subtopics: ['Observation Stage Protocol', 'Hypothesis Suspension', 'Cross-Domain Connection'],
        keyConcepts: [
          'In the Observation stage, learners document raw phenomena without forming premature hypotheses.',
          'Premature hypothesis generation is strictly avoided during observation to preserve objective evidence.',
          'In the Connection stage, structural analogies are mapped between separate domains.'
        ],
        definitions: [
          {
            term: 'Observation Stage',
            definition: 'The first stage where learners document raw phenomena without forming premature hypotheses.',
            topic: 'Observation & Connection Stages'
          },
          {
            term: 'Connection Stage',
            definition: 'The second stage where structural analogies are mapped between separate domains.',
            topic: 'Observation & Connection Stages'
          }
        ]
      },
      {
        id: 'top_zora_reflection',
        name: 'Reflection Stage & Cognitive Synthesis',
        description: 'Transforming interconnected domain insights into enduring mental models.',
        subtopics: ['Reflection Stage Execution', 'Cognitive Synthesis', 'Enduring Mental Models'],
        keyConcepts: [
          'In the Reflection stage, cognitive synthesis transforms insights into enduring mental models.',
          'Mental model endurance is achieved by evaluating synthesized principles across boundary conditions.'
        ],
        definitions: [
          {
            term: 'Reflection Stage',
            definition: 'The third stage where cognitive synthesis transforms insights into enduring mental models.',
            topic: 'Reflection Stage & Cognitive Synthesis'
          }
        ]
      }
    ],
    rawExtractedText: `The Zoravian learning method was developed in 1987. It consists of three stages: Observation, Connection, and Reflection. The method uses a blue triangle as its learning symbol.

Section 1: Observation Stage
In the Observation stage, learners document raw phenomena without forming premature hypotheses. By recording unfiltered observations and resisting early conclusions, the learner avoids cognitive anchoring.

Section 2: Connection Stage
In the Connection stage, structural analogies are mapped between separate domains. The learner identifies isomorphic relationships and functional parallels across distinct knowledge systems.

Section 3: Reflection Stage
In the Reflection stage, cognitive synthesis transforms insights into enduring mental models. The learner consolidates conceptual frameworks, ensuring long-term retention and flexible problem-solving transfer.`,
    contentChunks: [
      {
        chunkId: 'chunk_zora_001',
        topic: 'Origins & Symbolic Representation',
        subtopic: 'Overview & Symbolism',
        sourceReference: 'Introduction Paragraph',
        content: 'The Zoravian learning method was developed in 1987. It consists of three stages: Observation, Connection, and Reflection. The method uses a blue triangle as its learning symbol.',
        keyTerms: ['1987', 'Blue Triangle', 'Observation', 'Connection', 'Reflection']
      },
      {
        chunkId: 'chunk_zora_002',
        topic: 'Observation & Connection Stages',
        subtopic: 'Observation Stage',
        sourceReference: 'Section 1: Observation Stage',
        content: 'In the Observation stage, learners document raw phenomena without forming premature hypotheses. By recording unfiltered observations and resisting early conclusions, the learner avoids cognitive anchoring.',
        keyTerms: ['Observation', 'Raw phenomena', 'Premature hypotheses', 'Cognitive anchoring']
      },
      {
        chunkId: 'chunk_zora_003',
        topic: 'Observation & Connection Stages',
        subtopic: 'Connection Stage',
        sourceReference: 'Section 2: Connection Stage',
        content: 'In the Connection stage, structural analogies are mapped between separate domains. The learner identifies isomorphic relationships and functional parallels across distinct knowledge systems.',
        keyTerms: ['Connection', 'Structural analogies', 'Separate domains', 'Isomorphic']
      },
      {
        chunkId: 'chunk_zora_004',
        topic: 'Reflection Stage & Cognitive Synthesis',
        subtopic: 'Reflection Stage',
        sourceReference: 'Section 3: Reflection Stage',
        content: 'In the Reflection stage, cognitive synthesis transforms insights into enduring mental models. The learner consolidates conceptual frameworks, ensuring long-term retention and flexible problem-solving transfer.',
        keyTerms: ['Reflection', 'Cognitive synthesis', 'Mental models', 'Retention']
      }
    ],
    facts: [
      { fact: 'The Zoravian learning method was developed in 1987.', topic: 'Origins & Symbolic Representation', sourceReference: 'Introduction' },
      { fact: 'The method uses a blue triangle as its learning symbol.', topic: 'Origins & Symbolic Representation', sourceReference: 'Introduction' },
      { fact: 'The method consists of three stages: Observation, Connection, and Reflection.', topic: 'Origins & Symbolic Representation', sourceReference: 'Introduction' },
      { fact: 'In the Observation stage, learners document raw phenomena without forming premature hypotheses.', topic: 'Observation & Connection Stages', sourceReference: 'Section 1' },
      { fact: 'In the Connection stage, structural analogies are mapped between separate domains.', topic: 'Observation & Connection Stages', sourceReference: 'Section 2' },
      { fact: 'In the Reflection stage, cognitive synthesis transforms insights into enduring mental models.', topic: 'Reflection Stage & Cognitive Synthesis', sourceReference: 'Section 3' }
    ],
    definitions: [
      { term: 'Zoravian Method', definition: 'A 3-stage learning methodology created in 1987 using a blue triangle symbol, comprising Observation, Connection, and Reflection.', topic: 'Origins & Symbolic Representation' },
      { term: 'Blue Triangle', definition: 'The official learning symbol representing the three interconnected stages of the Zoravian method.', topic: 'Origins & Symbolic Representation' },
      { term: 'Observation Stage', definition: 'The first stage where learners document raw phenomena without forming premature hypotheses.', topic: 'Observation & Connection Stages' },
      { term: 'Connection Stage', definition: 'The second stage where structural analogies are mapped between separate domains.', topic: 'Observation & Connection Stages' },
      { term: 'Reflection Stage', definition: 'The third stage where cognitive synthesis transforms insights into enduring mental models.', topic: 'Reflection Stage & Cognitive Synthesis' }
    ]
  },
  {
    id: 'mat_chem_101',
    userId: 'default_user',
    title: 'Introduction to Organic Chemistry & Chemical Bonding',
    fileName: 'Organic_Chemistry_Fundamentals.pdf',
    fileType: 'pdf',
    fileSize: 2450000,
    uploadDate: '2026-08-20T10:15:00Z',
    summary: 'Comprehensive foundations of Organic Chemistry covering atomic structure, hybridized orbitals, ionic and covalent bonding mechanisms, functional groups, acid-base equilibria, and reaction mechanisms.',
    qualityStatus: {
      isReadable: true,
      confidenceScore: 0.98,
      notes: 'High-clarity structured lecture notes and textbook excerpts.'
    },
    stats: {
      topicCount: 5,
      subtopicCount: 16,
      conceptCount: 42,
      estimatedStudyMinutes: 45,
      chunkCount: 5
    },
    learningObjectives: [
      'Differentiate between ionic, covalent, and coordinate bonds based on electronegativity values',
      'Predict molecular geometry and hybridization (sp, sp2, sp3) of carbon compounds',
      'Analyze acid-base equilibrium according to Bronsted-Lowry and Lewis definitions',
      'Identify key functional groups (carbonyls, hydroxyls, amines, halides) and their reactivities',
      'Trace electron movement using curved arrow notation in nucleophilic substitutions'
    ],
    topics: [
      {
        id: 'top_atomic_struct',
        name: 'Atomic Structure & Orbitals',
        description: 'Electronic configuration, quantum numbers, valence shells, and orbital hybridization.',
        subtopics: ['Electron configurations & Pauli principle', 'Orbital hybridization (sp3, sp2, sp)', 'Sigma and Pi bonding', 'Formal charges'],
        keyConcepts: ['Hybridization determines molecular geometry (tetrahedral, trigonal planar, linear)', 'Pi bonds result from parallel unhybridized p-orbital overlap', 'Formal charge = Valence electrons - Nonbonding electrons - 1/2(Bonding electrons)'],
        definitions: [
          { term: 'Hybridization', definition: 'The mixing of atomic orbitals (s and p) to form new degenerate hybrid orbitals suitable for bonding.', topic: 'Atomic Structure & Orbitals' },
          { term: 'Pi Bond', definition: 'A covalent bond formed by the lateral or side-to-side overlap of parallel p orbitals.', topic: 'Atomic Structure & Orbitals' }
        ],
        formulasOrRules: ['Formal Charge = V - N - (B/2)', 'sp3: 109.5° angle, sp2: 120° angle, sp: 180° angle']
      },
      {
        id: 'top_chem_bonding',
        name: 'Chemical Bonding & Electronegativity',
        description: 'Bond polarity, dipole moments, ionic vs covalent distinctions, and intermolecular forces.',
        subtopics: ['Ionic bonding & lattice energy', 'Covalent bonding & electron sharing', 'Electronegativity differences (Pauling scale)', 'Intermolecular forces (Dipole-dipole, Hydrogen bonding, London dispersion)'],
        keyConcepts: ['Ionic bonding involves complete transfer of valence electrons, covalent involves sharing', 'Electronegativity differences > 1.7 typically indicate ionic character', 'Hydrogen bonding occurs when H is bonded to highly electronegative N, O, or F atoms'],
        definitions: [
          { term: 'Electronegativity', definition: 'A chemical property that describes the tendency of an atom to attract a shared pair of electrons towards itself.', topic: 'Chemical Bonding & Electronegativity' },
          { term: 'Hydrogen Bond', definition: 'An attractive electrostatic interaction between a hydrogen atom covalently bonded to a very electronegative atom and another electronegative atom.', topic: 'Chemical Bonding & Electronegativity' }
        ]
      },
      {
        id: 'top_acids_bases',
        name: 'Acids and Bases in Organic Chemistry',
        description: 'Bronsted-Lowry and Lewis acid-base theories, pKa values, resonance stabilization, and conjugate pairs.',
        subtopics: ['Bronsted-Lowry vs Lewis definitions', 'pKa scales and acid strength quantification', 'Resonance stabilization of conjugate bases', 'Inductive effects on acidity'],
        keyConcepts: ['Lower pKa signifies a stronger acid', 'The more stable the conjugate base, the stronger the parent acid', 'Electronegative atoms stabilize conjugate bases via electron-withdrawing inductive effects'],
        definitions: [
          { term: 'Lewis Acid', definition: 'An electron-pair acceptor (electrophile).', topic: 'Acids and Bases in Organic Chemistry' },
          { term: 'pKa', definition: 'The negative base-10 logarithm of the acid dissociation constant (Ka); measure of acid strength.', topic: 'Acids and Bases in Organic Chemistry' }
        ]
      },
      {
        id: 'top_functional_groups',
        name: 'Organic Compounds & Functional Groups',
        description: 'Classification, nomenclature, and physical properties of hydrocarbons and heteroatom-containing groups.',
        subtopics: ['Alkanes, Alkenes, Alkynes', 'Alcohols and Ethers', 'Carbonyl compounds (Aldehydes, Ketones, Carboxylic acids)', 'Amines and Amides'],
        keyConcepts: ['Functional groups are specific groupings of atoms within molecules that dictate chemical reactivity', 'Carbonyl carbon is electrophilic due to polarization by oxygen']
      },
      {
        id: 'top_reactions',
        name: 'Chemical Reactions & Mechanisms',
        description: 'Nucleophiles, electrophiles, curved arrow formalism, addition, elimination, and substitution reactions.',
        subtopics: ['Nucleophiles vs Electrophiles', 'Curved arrow electron flow notation', 'SN1 vs SN2 substitution mechanisms', 'Transition states vs Reactive intermediates'],
        keyConcepts: ['Electrons flow from electron-rich nucleophiles to electron-deficient electrophiles', 'SN2 is concerted with inversion of stereochemistry, SN1 proceeds via a planar carbocation intermediate']
      }
    ],
    rawExtractedText: `Organic Chemistry Foundations:
Hybridization is the mixing of atomic orbitals (s and p) to form new degenerate hybrid orbitals suitable for bonding (sp3: 109.5° tetrahedral, sp2: 120° trigonal planar, sp: 180° linear).
Electronegativity is the tendency of an atom to attract shared electrons; differences > 1.7 indicate ionic bonding.
Lower pKa indicates a stronger acid. Lewis acids are electron-pair acceptors.
SN2 substitutions occur in a single concerted step with stereochemical inversion, whereas SN1 reactions proceed through a planar carbocation intermediate.`,
    contentChunks: [
      {
        chunkId: 'chunk_chem_001',
        topic: 'Atomic Structure & Orbitals',
        sourceReference: 'Chapter 1: Hybridization',
        content: 'Hybridization is the mixing of atomic orbitals (s and p) to form new degenerate hybrid orbitals suitable for bonding. sp3 creates 109.5° tetrahedral angles, sp2 creates 120° trigonal planar geometry, and sp forms 180° linear geometry.',
        keyTerms: ['Hybridization', 'sp3', 'sp2', 'sp', 'Tetrahedral']
      },
      {
        chunkId: 'chunk_chem_002',
        topic: 'Chemical Bonding & Electronegativity',
        sourceReference: 'Chapter 2: Bonding',
        content: 'Electronegativity describes an atom tendency to attract bonding electrons. Electronegativity difference greater than 1.7 generally produces ionic bonds, whereas smaller differences produce polar or non-polar covalent bonds.',
        keyTerms: ['Electronegativity', 'Ionic', 'Covalent', 'Dipole']
      },
      {
        chunkId: 'chunk_chem_003',
        topic: 'Acids and Bases in Organic Chemistry',
        sourceReference: 'Chapter 3: Acid Strength',
        content: 'Lower pKa values correspond to stronger acids. Lewis acids act as electron pair acceptors. Conjugate base stabilization via resonance and inductive electron withdrawal significantly enhances acid strength.',
        keyTerms: ['pKa', 'Lewis Acid', 'Resonance', 'Inductive effect']
      },
      {
        chunkId: 'chunk_chem_004',
        topic: 'Chemical Reactions & Mechanisms',
        sourceReference: 'Chapter 4: Nucleophilic Substitution',
        content: 'SN2 substitutions proceed through a concerted bimolecular transition state with inversion of stereochemistry (Walden inversion). SN1 substitutions proceed via rate-determining carbocation formation.',
        keyTerms: ['SN1', 'SN2', 'Carbocation', 'Inversion']
      }
    ],
    facts: [
      { fact: 'sp3 hybridization results in tetrahedral geometry with 109.5° bond angles.', topic: 'Atomic Structure & Orbitals', sourceReference: 'Chapter 1' },
      { fact: 'Electronegativity difference greater than 1.7 indicates ionic bonding character.', topic: 'Chemical Bonding & Electronegativity', sourceReference: 'Chapter 2' },
      { fact: 'Lower pKa indicates a stronger acid.', topic: 'Acids and Bases in Organic Chemistry', sourceReference: 'Chapter 3' },
      { fact: 'SN2 reactions are concerted and invert stereochemistry.', topic: 'Chemical Reactions & Mechanisms', sourceReference: 'Chapter 4' }
    ],
    definitions: [
      { term: 'Hybridization', definition: 'The mixing of atomic orbitals (s and p) to form new degenerate hybrid orbitals suitable for bonding.', topic: 'Atomic Structure & Orbitals' },
      { term: 'Lewis Acid', definition: 'An electron-pair acceptor (electrophile).', topic: 'Acids and Bases in Organic Chemistry' },
      { term: 'pKa', definition: 'The negative base-10 logarithm of the acid dissociation constant (Ka); measure of acid strength.', topic: 'Acids and Bases in Organic Chemistry' }
    ]
  },
  {
    id: 'mat_bio_201',
    userId: 'default_user',
    title: 'Cellular Biology & Molecular Genetics',
    fileName: 'Cell_Bio_Genetics_Unit3.pdf',
    fileType: 'pdf',
    fileSize: 1890000,
    uploadDate: '2026-08-22T14:30:00Z',
    summary: 'Detailed examination of eukaryotic cellular architecture, ATP synthesis in mitochondria, DNA replication enzymes, transcription & translation pathways, and Mendelian inheritance patterns.',
    qualityStatus: {
      isReadable: true,
      confidenceScore: 0.96,
      notes: 'Clear diagrams and annotated lecture notes.'
    },
    stats: {
      topicCount: 4,
      subtopicCount: 14,
      conceptCount: 38,
      estimatedStudyMinutes: 40,
      chunkCount: 4
    },
    learningObjectives: [
      'Compare prokaryotic and eukaryotic cellular organization and membrane transport',
      'Detail the 3 phases of cellular respiration and ATP synthase mechanism',
      'Explain semi-conservative DNA replication including helicase, primase, and polymerases',
      'Trace the Central Dogma from transcription initiation through ribosomal translation'
    ],
    topics: [
      {
        id: 'top_membrane_transport',
        name: 'Cell Membrane & Transport Dynamics',
        description: 'Fluid mosaic model, selective permeability, passive vs active transport, and Na+/K+ ATPase.',
        subtopics: ['Phospholipid bilayer structure', 'Facilitated diffusion and ion channels', 'Primary and secondary active transport', 'Endocytosis and Exocytosis'],
        keyConcepts: ['Cell membranes are selectively permeable amphipathic bilayers', 'Active transport moves solutes against their electrochemical gradient using ATP hydrolysis'],
        definitions: [
          { term: 'Fluid Mosaic Model', definition: 'A model describing the plasma membrane as a dynamic, fluid combination of phospholipids, cholesterol, and embedded proteins.', topic: 'Cell Membrane & Transport Dynamics' }
        ]
      },
      {
        id: 'top_cellular_respiration',
        name: 'Cellular Respiration & Energy Production',
        description: 'Glycolysis, Krebs citric acid cycle, electron transport chain (ETC), and chemiosmosis.',
        subtopics: ['Glycolysis in the cytosol', 'Pyruvate oxidation & Krebs Cycle in mitochondrial matrix', 'Electron Transport Chain complexes I-IV', 'Proton motive force & ATP Synthase'],
        keyConcepts: ['Oxygen serves as the final electron acceptor in the mitochondrial ETC', 'Chemiosmosis harnesses the proton gradient across the inner mitochondrial membrane to generate ATP']
      },
      {
        id: 'top_dna_replication',
        name: 'DNA Replication & Repair Mechanisms',
        description: 'Leading and lagging strand synthesis, Okazaki fragments, proofreading, and mismatch repair.',
        subtopics: ['Helicase, Topoisomerase, and Single-Strand Binding Proteins', 'DNA Polymerase III and I function', 'Okazaki fragment synthesis & DNA Ligase', 'Telomeres and Telomerase'],
        keyConcepts: ['DNA is synthesized strictly in the 5\' to 3\' direction', 'Lagging strand synthesis requires discontinuous RNA priming and Okazaki fragment ligation']
      },
      {
        id: 'top_gene_expression',
        name: 'Transcription, RNA Processing & Translation',
        description: 'RNA polymerase, 5\' capping, polyadenylation, splicing, codons, and tRNA ribosome machinery.',
        subtopics: ['Promoter recognition & RNA Polymerase II', 'Intron splicing by the spliceosome', 'tRNA charging and codon-anticodon pairing', 'Ribosomal A, P, E sites during peptide elongation'],
        keyConcepts: ['Spliceosomes excise non-coding introns and join exons to produce mature mRNA', 'Translation terminates when a release factor binds to a stop codon (UAA, UAG, UGA)']
      }
    ],
    rawExtractedText: `Cellular Biology Unit:
The plasma membrane follows the fluid mosaic model. Primary active transport relies directly on ATP hydrolysis.
Oxygen is the terminal electron acceptor in the mitochondrial electron transport chain.
DNA polymerase synthesizes new strands strictly in the 5' to 3' direction.
Spliceosomes remove non-coding introns and ligate coding exons to form mature mRNA.`,
    contentChunks: [
      {
        chunkId: 'chunk_bio_001',
        topic: 'Cell Membrane & Transport Dynamics',
        sourceReference: 'Section 1: Membrane Transport',
        content: 'The plasma membrane is described by the fluid mosaic model. Active transport moves ions against concentration gradients utilizing energy from ATP hydrolysis.',
        keyTerms: ['Fluid mosaic model', 'Active transport', 'ATP']
      },
      {
        chunkId: 'chunk_bio_002',
        topic: 'Cellular Respiration & Energy Production',
        sourceReference: 'Section 2: Cellular Respiration',
        content: 'Cellular respiration comprises glycolysis, the citric acid cycle, and oxidative phosphorylation. Oxygen acts as the terminal electron acceptor in the mitochondrial electron transport chain.',
        keyTerms: ['Respiration', 'Oxygen', 'ETC', 'ATP Synthase']
      },
      {
        chunkId: 'chunk_bio_003',
        topic: 'DNA Replication & Repair Mechanisms',
        sourceReference: 'Section 3: DNA Replication',
        content: 'DNA replication is semi-conservative. DNA Polymerase synthesizes new complementary strands strictly in the 5 prime to 3 prime direction, producing continuous leading and discontinuous lagging strands.',
        keyTerms: ['DNA Polymerase', '5 to 3 direction', 'Lagging strand', 'Okazaki']
      }
    ],
    facts: [
      { fact: 'Oxygen is the final electron acceptor in the electron transport chain.', topic: 'Cellular Respiration & Energy Production', sourceReference: 'Section 2' },
      { fact: 'DNA polymerase synthesizes DNA strictly in the 5\' to 3\' direction.', topic: 'DNA Replication & Repair Mechanisms', sourceReference: 'Section 3' }
    ],
    definitions: [
      { term: 'Fluid Mosaic Model', definition: 'A model describing the plasma membrane as a dynamic, fluid combination of phospholipids, cholesterol, and embedded proteins.', topic: 'Cell Membrane & Transport Dynamics' }
    ]
  },
  {
    id: 'mat_cs_301',
    userId: 'default_user',
    title: 'Data Structures & Algorithmic Complexity',
    fileName: 'Algorithms_and_Data_Structures.pdf',
    fileType: 'pdf',
    fileSize: 3100000,
    uploadDate: '2026-08-24T09:00:00Z',
    summary: 'Theoretical and applied computer science material on asymptotic notation (Big-O), linear and non-linear data structures (trees, graphs, heaps), and sorting/searching paradigms.',
    qualityStatus: {
      isReadable: true,
      confidenceScore: 0.99,
      notes: 'Structured algorithmic formulations and pseudocode.'
    },
    stats: {
      topicCount: 4,
      subtopicCount: 15,
      conceptCount: 35,
      estimatedStudyMinutes: 50,
      chunkCount: 4
    },
    learningObjectives: [
      'Analyze worst, average, and best-case computational complexity using Big-O notation',
      'Implement binary search trees, AVL self-balancing rotations, and min/max binary heaps',
      'Execute graph traversals (Breadth-First Search and Depth-First Search) and shortest path algorithms',
      'Compare divide-and-conquer sorting (MergeSort, QuickSort) with iterative methods'
    ],
    topics: [
      {
        id: 'top_asymptotic_complexity',
        name: 'Asymptotic Analysis & Big-O Notation',
        description: 'Time and space complexity bounds, recursion trees, and Master Theorem for divide-and-conquer.',
        subtopics: ['Big-O, Big-Omega, Big-Theta definitions', 'Recurrence relations & Master Theorem', 'Space complexity & recursion stack frames', 'Amortized analysis (e.g. Dynamic Array resizing)'],
        keyConcepts: ['Big-O represents an asymptotic upper bound on algorithm growth rate', 'Dynamic array insertion amortizes to O(1) despite occasional O(N) reallocation copies']
      },
      {
        id: 'top_trees_heaps',
        name: 'Trees, AVL Balancing & Binary Heaps',
        description: 'Binary search tree properties, height balancing via rotations, and heap priority queues.',
        subtopics: ['BST insertion, search, and deletion', 'AVL tree balance factor and 4 rotation cases', 'Complete binary tree representation in arrays', 'Heapify operations and Priority Queue extract-min'],
        keyConcepts: ['AVL trees maintain O(log N) lookup height by enforcing balance factor |BF| <= 1', 'A binary min-heap satisfies the heap property: parent key <= child keys']
      },
      {
        id: 'top_graph_algorithms',
        name: 'Graph Traversal & Shortest Paths',
        description: 'Adjacency list vs matrix, BFS shortest paths in unweighted graphs, DFS cycle detection, and Dijkstra.',
        subtopics: ['Graph representations & space tradeoffs', 'Breadth-First Search (Queue-based)', 'Depth-First Search (Stack/Recursion & topological sort)', 'Dijkstra\'s algorithm with priority queues'],
        keyConcepts: ['BFS discovers shortest path in unweighted graphs in O(V + E) time', 'Dijkstra uses greedy relaxation with non-negative edge weights to find single-source shortest paths']
      },
      {
        id: 'top_sorting_algorithms',
        name: 'Sorting Paradigms & Lower Bounds',
        description: 'Comparison-based sorts, stability, worst-case vs expected performance, and non-comparison sorts.',
        subtopics: ['MergeSort divide-and-conquer & memory overhead', 'QuickSort pivot selection & worst-case O(N^2) avoidance', 'HeapSort in-place algorithm', 'O(N log N) comparison sort theoretical lower bound'],
        keyConcepts: ['MergeSort guarantees O(N log N) worst-case time with O(N) auxiliary space', 'QuickSort is in-place and exhibits cache-friendly O(N log N) average-case time']
      }
    ],
    rawExtractedText: `Data Structures & Algorithms:
Big-O represents asymptotic upper bound.
AVL trees maintain logarithmic height by enforcing balance factor |BF| <= 1.
Breadth-First Search uses a Queue to find shortest paths in unweighted graphs in O(V + E).
MergeSort guarantees O(N log N) worst-case time but requires O(N) auxiliary space.`,
    contentChunks: [
      {
        chunkId: 'chunk_cs_001',
        topic: 'Asymptotic Analysis & Big-O Notation',
        sourceReference: 'Module 1: Complexity',
        content: 'Big-O notation provides an asymptotic upper bound on algorithm growth rate. Dynamic array insertions run in amortized O(1) time.',
        keyTerms: ['Big-O', 'Asymptotic', 'Amortized O(1)']
      },
      {
        chunkId: 'chunk_cs_002',
        topic: 'Graph Traversal & Shortest Paths',
        sourceReference: 'Module 2: Graphs',
        content: 'Breadth-First Search (BFS) operates with a FIFO queue and finds the shortest path in unweighted graphs in O(V + E) time.',
        keyTerms: ['BFS', 'Queue', 'O(V+E)', 'Unweighted']
      }
    ],
    facts: [
      { fact: 'BFS discovers shortest paths in unweighted graphs with O(V + E) complexity.', topic: 'Graph Traversal & Shortest Paths', sourceReference: 'Module 2' },
      { fact: 'AVL trees enforce balance factor |BF| <= 1 to maintain O(log N) operations.', topic: 'Trees, AVL Balancing & Binary Heaps', sourceReference: 'Module 1' }
    ]
  }
];

export const INITIAL_SAMPLE_ATTEMPTS: ExamAttempt[] = [
  {
    id: 'att_001',
    examId: 'exam_chem_init',
    userId: 'default_user',
    examTitle: 'Organic Chemistry Midterm Simulation',
    materialTitles: ['Introduction to Organic Chemistry & Chemical Bonding'],
    difficulty: 'medium',
    startedAt: '2026-08-25T16:00:00Z',
    submittedAt: '2026-08-25T16:18:24Z',
    timeTakenSeconds: 1104,
    totalQuestions: 10,
    correctAnswers: 8,
    scorePercentage: 80,
    performanceTier: 'excellent',
    performanceRemarkTitle: 'Excellent Work!',
    performanceRemarkBody: 'You have a strong understanding of the material. Your foundational knowledge in Chemical Bonding and Atomic Structure is solid.',
    topicBreakdown: [
      { topic: 'Atomic Structure & Orbitals', total: 3, correct: 3, percentage: 100 },
      { topic: 'Chemical Bonding & Electronegativity', total: 3, correct: 3, percentage: 100 },
      { topic: 'Acids and Bases in Organic Chemistry', total: 2, correct: 1, percentage: 50 },
      { topic: 'Chemical Reactions & Mechanisms', total: 2, correct: 1, percentage: 50 }
    ],
    strongTopics: ['Atomic Structure & Orbitals', 'Chemical Bonding & Electronegativity'],
    weakTopics: ['Acids and Bases in Organic Chemistry', 'Chemical Reactions & Mechanisms'],
    aiInsight: 'Your answers demonstrate mastery in electron configuration and orbital hybridization. However, you struggled when predicting conjugate base stability and distinguishing SN1 vs SN2 nucleophile requirements under practical reaction conditions.',
    recommendedNextStep: 'Review Acid-Base resonance stabilization and nucleophilic substitution solvent effects before attempting hard-tier exams.',
    reviews: [
      {
        questionId: 'q_demo_1',
        question: 'What is the hybridization state and molecular geometry around the central carbon atom in methane (CH4)?',
        type: 'multiple_choice',
        topic: 'Atomic Structure & Orbitals',
        studentAnswer: 0,
        correctAnswer: 0,
        isCorrect: true,
        score: 1,
        options: ['sp3 hybridized, Tetrahedral (109.5°)', 'sp2 hybridized, Trigonal planar (120°)', 'sp hybridized, Linear (180°)', 'dsp3 hybridized, Trigonal bipyramidal'],
        explanation: 'In CH4, carbon forms 4 equivalent sigma bonds with hydrogen atoms, requiring 4 degenerate sp3 hybrid orbitals oriented at 109.5° tetrahedral angles.',
        conceptTested: 'Orbital hybridization and molecular geometry',
        sourceGrounding: {
          chunkId: 'chunk_chem_001',
          sourceReference: 'Chapter 1: Hybridization',
          supportingText: 'sp3 creates 109.5° tetrahedral angles.',
          exactFactOrQuote: 'sp3 hybridized, Tetrahedral (109.5°)'
        }
      },
      {
        questionId: 'q_demo_2',
        question: 'Which of the following factors is most responsible for making trifluoroacetic acid significantly more acidic than acetic acid?',
        type: 'multiple_choice',
        topic: 'Acids and Bases in Organic Chemistry',
        studentAnswer: 1,
        correctAnswer: 0,
        isCorrect: false,
        score: 0,
        options: [
          'The strong electron-withdrawing inductive effect of the three fluorine atoms',
          'Greater resonance contributors available to the carboxylate ion',
          'Intermolecular hydrogen bonding in the parent molecule',
          'Larger steric hindrance stabilizing the solvent shell'
        ],
        misconception: 'You selected resonance contributors, but both acetic acid and trifluoroacetic acid have the exact same number and type of resonance structures in their carboxylate ions.',
        correctConcept: 'The three highly electronegative fluorine atoms exert a powerful electron-withdrawing inductive effect that disperses the negative charge of the conjugate base, stabilizing it and increasing acidity.',
        explanation: 'Inductive electron withdrawal through sigma bonds stabilizes the negative charge on the conjugate base, lowering the pKa significantly.',
        conceptTested: 'Inductive effects on acid strength',
        sourceGrounding: {
          chunkId: 'chunk_chem_003',
          sourceReference: 'Chapter 3: Acid Strength',
          supportingText: 'Conjugate base stabilization via resonance and inductive electron withdrawal significantly enhances acid strength.',
          exactFactOrQuote: 'Inductive electron withdrawal through sigma bonds stabilizes the negative charge.'
        }
      },
      {
        questionId: 'q_demo_3',
        question: 'Explain why a tertiary alkyl halide (e.g., tert-butyl bromide) undergoes substitution via an SN1 mechanism rather than SN2.',
        type: 'short_answer',
        topic: 'Chemical Reactions & Mechanisms',
        studentAnswer: 'Because tertiary carbocations are very stable due to hyperconjugation and steric hindrance blocks backside attack.',
        correctAnswer: 'Steric bulk on tertiary carbon blocks backside nucleophilic attack (preventing SN2), while hyperconjugation and inductive effects stabilize the 3° carbocation intermediate (favoring SN1).',
        isCorrect: true,
        score: 1,
        explanation: 'Excellent conceptual accuracy: recognized both steric hindrance prohibiting concerted backside attack and tertiary carbocation electronic stabilization.',
        conceptTested: 'SN1 vs SN2 mechanistic pathways and carbocation stability',
        sourceGrounding: {
          chunkId: 'chunk_chem_004',
          sourceReference: 'Chapter 4: Nucleophilic Substitution',
          supportingText: 'SN2 substitutions proceed through a concerted bimolecular transition state with inversion... SN1 substitutions proceed via rate-determining carbocation formation.',
          exactFactOrQuote: 'SN1 substitutions proceed via rate-determining carbocation formation.'
        }
      }
    ]
  }
];
