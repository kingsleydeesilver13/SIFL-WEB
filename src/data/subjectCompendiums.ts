import type { DepartmentName } from '../types/sifl';

export interface FormulaHackItem {
  name: string;
  formula: string;
  usage: string;
}

export interface TheoryNoteItem {
  title: string;
  explanation: string;
}

export interface SubjectCompendium {
  id: string;
  subject: string;
  department: DepartmentName;
  departmentsList: DepartmentName[];
  tagline: string;
  briefing: string;
  syllabusTopics: string[];
  formulaHacks: FormulaHackItem[];
  theorySheet: TheoryNoteItem[];
  cbtSpeedTips: string[];
  whatsappTutorName: string;
  whatsappTutorRole: string;
  whatsappNumber: string;
  freeResourceUrl: string;
  freeResourceLabel: string;
}

export const SUBJECT_COMPENDIUMS: SubjectCompendium[] = [
  // ===================== SCIENCE SUBJECTS =====================
  {
    id: 'comp-physics',
    subject: 'Physics',
    department: 'Science',
    departmentsList: ['Science'],
    tagline: 'Mechanics, Waves, Electricity, Optics & Modern Physics Formula Sheet',
    briefing:
      'UTME Physics tests fast algebraic substitution, unit conversion, vector resolution, circuit analysis, and conceptual laws. Master the core equations and sign conventions below to solve calculation items in under 45 seconds.',
    syllabusTopics: [
      'Measurements, Units, Dimensions & Scalars/Vectors',
      'Kinematics, Equations of Motion, Projectiles & Circular Motion',
      'Newton’s Laws, Momentum, Equilibrium, Work, Energy & Power',
      'Simple Harmonic Motion, Machines, Elasticity (Hooke’s Law) & Pressure',
      'Thermal Physics: Gas Laws, Calorimetry, Latent Heat & Expansion',
      'Waves, Sound, Mirrors, Lenses & Optical Instruments',
      'Electrostatics, Current Electricity, Capacitors & Electromagnetism',
      'Modern Physics: Photoelectric Effect, Radioactivity & Semiconductors',
    ],
    formulaHacks: [
      {
        name: 'Linear & Projectile Motion',
        formula: 'v = u + at  |  s = ut + ½at²  |  v² = u² + 2as  |  R = u²sin(2θ)/g',
        usage: 'Max height H = u²sin²θ / (2g); time of flight T = 2u sinθ / g; max horizontal range occurs at θ = 45°.',
      },
      {
        name: 'Work, Power & Mechanical Machines',
        formula: 'KE = ½mv²  |  PE = mgh  |  P = F·v = W/t  |  Eff = (MA / VR) × 100%',
        usage: 'In an inclined plane of angle θ, VR = 1/sinθ. For pulley systems, VR = number of supporting ropes/pulleys.',
      },
      {
        name: 'Waves, Mirrors & Lenses',
        formula: 'v = fλ  |  1/f = 1/u + 1/v  |  m = v/u  |  n = sin i / sin r = 1/sin C',
        usage: 'Real-is-positive sign rule: focal length f is (+) for converging/concave mirror & convex lens, (−) for diverging.',
      },
      {
        name: 'Current Electricity & Capacitors',
        formula: 'V = IR  |  P = IV = I²R = V²/R  |  H = I²Rt  |  Q = CV  |  E = ½CV²',
        usage: 'Resistors add directly in series; Capacitors add directly in parallel (opposite of resistors!).',
      },
      {
        name: 'Gas Laws & Heat Transfer',
        formula: 'P₁V₁/T₁ = P₂V₂/T₂  |  Q = mcΔθ  |  Q = mL  |  α : β : γ = 1 : 2 : 3',
        usage: 'Always convert Celsius to Kelvin (T = °C + 273) before applying Boyle’s, Charles’s, or Pressure laws.',
      },
      {
        name: 'Modern & Nuclear Physics',
        formula: 'E = hf = hc/λ  |  KE_max = hf − φ  |  N = N₀(½)^n  where n = t / T_½',
        usage: 'Alpha decay reduces mass number by 4 and atomic number by 2; Beta⁻ decay increases atomic number by 1.',
      },
    ],
    theorySheet: [
      {
        title: 'Newton’s Laws & Conservation of Momentum',
        explanation:
          'Total linear momentum before collision equals total momentum after collision (m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂) in an isolated system. Only elastic collisions conserve kinetic energy as well as momentum.',
      },
      {
        title: 'Fleming’s Rules & Electromagnetic Induction',
        explanation:
          'Left-Hand Rule predicts force/motor motion (FBI: Thumb = Force, First = B-field, Second = Current); Right-Hand Rule predicts induced EMF/generator current. Lenz’s law opposes the flux change producing it.',
      },
      {
        title: 'Simple Harmonic Motion (SHM) & Pendulum',
        explanation:
          'Acceleration a = −ω²x is directed toward the equilibrium centre. Period T = 2π√(L/g) is independent of bob mass, while T = 2π√(m/k) applies to a loaded spiral spring.',
      },
      {
        title: 'Thermal Anomalies & Latent Heat',
        explanation:
          'During change of state (melting/boiling), temperature remains constant because supplied heat breaks intermolecular bonds rather than raising average molecular kinetic energy.',
      },
    ],
    cbtSpeedTips: [
      'Speed shortcut: divide km/h by 3.6 to get m/s instantly (e.g., 72 km/h = 20 m/s; 108 km/h = 30 m/s).',
      'Use dimensional analysis on unknown formulas: Power = ML²T⁻³, Force = MLT⁻², Pressure = ML⁻¹T⁻².',
      'Check extreme boundary cases on Optics questions: object at 2F always yields real, inverted, same-size image.',
    ],
    whatsappTutorName: 'Jubreel Hussein (Senator)',
    whatsappTutorRole: 'Executive Director, Science',
    whatsappNumber: '2347082475806',
    freeResourceUrl: 'https://openstax.org/subjects/science',
    freeResourceLabel: 'OpenStax Free Physics Textbooks',
  },
  {
    id: 'comp-chemistry',
    subject: 'Chemistry',
    department: 'Science',
    departmentsList: ['Science'],
    tagline: 'Stoichiometry, Gas Laws, Electrochemistry, Equilibrium & Organic Hacks',
    briefing:
      'UTME Chemistry combines fast mole calculations, periodic trends, qualitative ion analysis, redox balancing, and IUPAC organic naming. Master molar volume, titration shortcuts, and precipitate colours below.',
    syllabusTopics: [
      'Separation of Mixtures, Particulate Nature & Kinetic Theory',
      'Mole Concept, Molar Mass, Percentage Composition & Empirical Formula',
      'Gas Laws: Boyle, Charles, Avogadro, Graham’s Law & Dalton’s Partial Pressure',
      'Atomic Structure, Quantum Orbitals, Periodic Trends & Chemical Bonding',
      'Acids, Bases, Salts, pH Scale & Volumetric Titration Calculations',
      'Oxidation-Reduction (Redox), Electrolysis (Faraday’s Laws) & Electrode Potentials',
      'Rates of Reaction, Chemical Equilibrium (Le Chatelier) & Energetics (ΔH/ΔG)',
      'Metals, Non-Metals, Petroleum & Organic Functional Groups (IUPAC & Reactions)',
    ],
    formulaHacks: [
      {
        name: 'Mole, Concentration & Titration',
        formula: 'n = m/M = C·V(dm³) = N / (6.02×10²³) = V_gas / 22.4 dm³ (at STP)',
        usage: 'For acid-base titrations: (C_a × V_a) / (C_b × V_b) = n_a / n_b; dilution formula C₁V₁ = C₂V₂.',
      },
      {
        name: 'Graham’s Law of Diffusion & Ideal Gas',
        formula: 'R₁ / R₂ = √(M₂ / M₁) = t₂ / t₁  |  PV = nRT  |  ΔG = ΔH − TΔS',
        usage: 'Lighter gases diffuse faster. For spontaneity, Gibbs free energy ΔG must be negative (ΔG < 0).',
      },
      {
        name: 'pH, pOH & Hydrogen Ion Concentration',
        formula: 'pH = −log₁₀[H⁺]  |  pH + pOH = 14  |  [H⁺][OH⁻] = 10⁻¹⁴',
        usage: 'Quick trick: if [H⁺] = 10⁻³ mol/dm³, pH = 3. Notice dibasic H₂SO₄ doubles [H⁺] = 2 × Molarity.',
      },
      {
        name: 'Faraday’s First Law of Electrolysis',
        formula: 'm = (M × I × t) / (n × 96,500)  |  Q = I × t (t in seconds)',
        usage: '1 Faraday (96,500 C) deposits 1 mole of monovalent ions (Ag⁺, Na⁺) or 0.5 mole of divalent ions (Cu²⁺, Zn²⁺).',
      },
      {
        name: 'Organic Homologous General Formulas',
        formula: 'Alkanes: CₙH₂ₙ₊₂ | Alkenes: CₙH₂ₙ | Alkynes: CₙH₂ₙ₋₂ | Alkanols: CₙH₂ₙ₊₁OH',
        usage: 'Alkanoic acids + Alkanols -> Esters (Esterification, sweet fruity smell) + Water using conc. H₂SO₄ catalyst.',
      },
    ],
    theorySheet: [
      {
        title: 'Qualitative Cation & Anion Identification',
        explanation:
          'NaOH & NH₃ precipitates: Cu²⁺ gives light blue (deep blue in excess NH₃); Fe²⁺ gives dirty green; Fe³⁺ gives reddish-brown; Zn²⁺ gives white gelatinous soluble in excess of BOTH NaOH and NH₃; Pb²⁺/Al³⁺ soluble only in excess NaOH.',
      },
      {
        title: 'Le Chatelier’s Principle & Industrial Processes',
        explanation:
          'Increasing pressure favours fewer gas moles (Haber process N₂ + 3H₂ ⇌ 2NH₃ shifts right); raising temperature shifts in the endothermic direction. Contact process uses V₂O₅ catalyst for H₂SO₄.',
      },
      {
        title: 'Periodic Trends & Bonding Types',
        explanation:
          'Across a period (left -> right): atomic radius decreases while ionization energy & electronegativity increase. Ionic bonds form between metals & non-metals (ΔEN > 1.7); hydrogen bonding gives H₂O, NH₃, HF abnormally high boiling points.',
      },
      {
        title: 'Redox Mnemonic & IUPAC Naming',
        explanation:
          'OIL RIG (Oxidation Is Loss of electrons, Reduction Is Gain). At anode: oxidation occurs (AN OX); at cathode: reduction occurs (RED CAT). Always number carbon chains to give functional groups the lowest locant.',
      },
    ],
    cbtSpeedTips: [
      'Memorize common molar masses: H=1, C=12, N=14, O=16, Na=23, S=32, Cl=35.5, Ca=40, Cu=64 -> H₂SO₄ = 98, CaCO₃ = 100, NaOH = 40.',
      'Remember sp³ = tetrahedral (109.5°, alkanes), sp² = trigonal planar (120°, alkenes), sp = linear (180°, alkynes).',
      'Test separating funnel = immiscible liquids; fractional distillation = close boiling points; chromatography = coloured pigments.',
    ],
    whatsappTutorName: 'Jubreel Hussein (Senator)',
    whatsappTutorRole: 'Executive Director, Science',
    whatsappNumber: '2347082475806',
    freeResourceUrl: 'https://openstax.org/subjects/science',
    freeResourceLabel: 'OpenStax Free Chemistry Editions',
  },
  {
    id: 'comp-biology',
    subject: 'Biology',
    department: 'Science',
    departmentsList: ['Science', 'Art', 'Commercial'],
    tagline: 'Genetics Ratios, Cell Organelles, Physiology, Ecology & Taxonomy Guide',
    briefing:
      'UTME Biology covers cellular biology, plant & mammalian physiology, ecology, evolution, and Mendelian genetics. Knowing exact enzyme sites, hereditary ratios, and ecological cycles unlocks top scores.',
    syllabusTopics: [
      'Concept of Living Things, Cell Theory & Plant vs. Animal Cell Organelles',
      'Taxonomy (Monera, Protista, Fungi, Plantae, Animalia) & Viruses',
      'Diffusion, Osmosis, Plasmolysis, Turgidity & Active Transport',
      'Nutrition (Photosynthesis & Human Digestion), Enzymes & Food Tests',
      'Transport System (Blood, Heart, Xylem/Phloem) & Cellular Respiration',
      'Excretion (Kidney Nephron), Homeostasis & Supporting Tissues',
      'Nervous & Hormonal Coordination, Sense Organs (Eye & Ear Defects)',
      'Genetics, ABO Blood Inheritance, Ecology, Pollution & Evolution',
    ],
    formulaHacks: [
      {
        name: 'Genetics Mendelian Ratios & Probability',
        formula: 'Monohybrid F₂: 3:1 (Phenotype), 1:2:1 (Genotype) | Dihybrid: 9:3:3:1',
        usage: 'Test cross (Tt × tt) yields 1:1 ratio; incomplete dominance gives 1:2:1 phenotype & genotype.',
      },
      {
        name: 'Photosynthesis vs. Aerobic Respiration',
        formula: '6CO₂ + 6H₂O —(Light/Chlorophyll)→ C₆H₁₂O₆ + 6O₂  |  Aerobic net yield ≈ 38 ATP',
        usage: 'Anaerobic respiration in yeast produces Ethanol + CO₂ + 2 ATP; in fatigued muscle produces Lactic Acid + 2 ATP.',
      },
      {
        name: 'Ecology & Microscope Magnification',
        formula: 'Population N = (n₁ × n₂) / m  |  Magnification = Image size / Object size',
        usage: '10% trophic energy law: only ~10% passes from producers to primary consumers; 90% is lost via heat/respiration.',
      },
    ],
    theorySheet: [
      {
        title: 'Cell Organelles & Division (Mitosis vs Meiosis)',
        explanation:
          'Mitochondria = ATP powerhouse; Ribosomes = protein synthesis; Lysosomes = intracellular digestion ("suicide bags"); Chloroplasts = photosynthesis (plants only). Mitosis yields 2 diploid somatic cells; Meiosis yields 4 haploid gametes with crossing over.',
      },
      {
        title: 'Digestive Enzymes & Optimal pH',
        explanation:
          'Mouth: Ptyalin/Salivary amylase (alkaline/neutral, starch -> maltose). Stomach: Pepsin (acidic pH 2 via HCl, protein -> peptones) & Rennin (coagulates milk). Duodenum: Pancreatic amylase, Trypsin, Lipase (bile emulsifies fats).',
      },
      {
        title: 'Kidney Nephron & Eye Defects',
        explanation:
          'Bowman’s capsule performs ultrafiltration; proximal convoluted tubule reabsorbs 100% glucose & amino acids; Loop of Henle regulates water via ADH. Myopia (short sight) = diverging concave lens; Hypermetropia = converging convex lens; Astigmatism = cylindrical lens.',
      },
      {
        title: 'Food Tests & ABO Compatibility',
        explanation:
          'Starch + Iodine = blue-black; Reducing sugar + Benedict’s (heat) = brick-red; Protein + Biuret = purple/violet; Fats + Sudan III = red colouration. Blood Group O is universal donor; AB is universal recipient.',
      },
    ],
    cbtSpeedTips: [
      'Taxonomy order mnemonic: Keep Ponds Clean Or Frogs Get Sick (Kingdom, Phylum, Class, Order, Family, Genus, Species).',
      'Xylem transports water/minerals upward (dead lignified cells); Phloem translocates manufactured sugars in both directions (living sieve tubes).',
      'Rhizobium bacteria live symbiotically in legume root nodules for Nitrogen fixation; Nitrobacter converts nitrites to nitrates.',
    ],
    whatsappTutorName: 'Jubreel Hussein (Senator)',
    whatsappTutorRole: 'Executive Director, Science',
    whatsappNumber: '2347082475806',
    freeResourceUrl: 'https://openstax.org/subjects/science',
    freeResourceLabel: 'OpenStax Free Biology Textbook',
  },
  {
    id: 'comp-mathematics',
    subject: 'Mathematics',
    department: 'Science',
    departmentsList: ['Science'],
    tagline: 'Algebra, Calculus, Trigonometry, Mensuration & Probability Shortcuts',
    briefing:
      'JAMB Mathematics rewards pattern recognition, formula mastery, and smart elimination. Keep these quadratic, progression, differentiation, and circle theorem shortcuts sharp for rapid CBT accuracy.',
    syllabusTopics: [
      'Number Bases, Modular Arithmetic, Fractions, Decimals & Percentages',
      'Indices, Logarithms & Surds (Rationalizing Denominators)',
      'Sets, Venn Diagrams, Mapping, Variations & Inequalities',
      'Polynomials, Quadratic Equations, Remainder Theorem & Simultaneous Systems',
      'Arithmetic (AP) & Geometric Progressions (GP), Matrices & Determinants',
      'Plane Geometry, Polygons, Circle Theorems & Coordinate Geometry',
      'Mensuration: Areas & Volumes of Cones, Cylinders, Spheres & Frustums',
      'Trigonometry, Differentiation, Integration, Permutations, Combinations & Statistics',
    ],
    formulaHacks: [
      {
        name: 'Quadratics & Roots Relationships',
        formula: 'x = [−b ± √(b²−4ac)] / 2a  |  α + β = −b/a  |  αβ = c/a',
        usage: 'Discriminant Δ = b²−4ac: Δ > 0 gives 2 real distinct roots; Δ = 0 gives equal roots; Δ < 0 gives complex roots.',
      },
      {
        name: 'Sequences, Matrices & Determinants',
        formula: 'AP: Tₙ = a+(n−1)d  |  GP: Tₙ = arⁿ⁻¹  |  S∞ = a/(1−r) for |r|<1  |  det = ad − bc',
        usage: 'A 2×2 matrix is singular (has NO inverse) when ad − bc = 0. Remember A⁻¹ = (1/det)·[[d,−b],[−c,a]].',
      },
      {
        name: 'Calculus: Derivatives & Integrals',
        formula: 'd/dx(xⁿ) = nxⁿ⁻¹  |  ∫xⁿdx = xⁿ⁺¹/(n+1) + C  |  d/dx(sin x) = cos x  |  d/dx(cos x) = −sin x',
        usage: 'Maximum/minimum stationary points occur where dy/dx = 0; max if d²y/dx² < 0, min if d²y/dx² > 0.',
      },
      {
        name: 'Mensuration & Coordinate Geometry',
        formula: 'Cone V = ⅓πr²h | Sphere V = 4/3 πr³ | Cylinder V = πr²h | m = (y₂−y₁)/(x₂−x₁)',
        usage: 'Parallel lines share m₁ = m₂; perpendicular lines satisfy m₁ × m₂ = −1. Circle: (x−a)²+(y−b)² = r².',
      },
      {
        name: 'Permutations, Combinations & Trig',
        formula: 'ⁿPᵣ = n! / (n−r)!  |  ⁿCᵣ = n! / [r!(n−r)!]  |  sin²θ + cos²θ = 1  |  a/sinA = b/sinB',
        usage: 'Use ⁿPᵣ when order matters (arrangements/passwords); use ⁿCᵣ when order does NOT matter (committees/selections).',
      },
    ],
    theorySheet: [
      {
        title: 'Essential Circle Theorems',
        explanation:
          '1) Angle at centre = 2 × angle at circumference; 2) Angle in a semicircle = 90°; 3) Angles in the same segment are equal; 4) Opposite angles of a cyclic quadrilateral sum to 180°; 5) Tangent is perpendicular to radius at contact point.',
      },
      {
        title: 'Logarithm & Index Laws',
        explanation:
          'log(AB) = logA + logB; log(A/B) = logA − logB; log(Aⁿ) = n logA; log_a(a) = 1; log_a(1) = 0; x⁰ = 1; x⁻ⁿ = 1/xⁿ.',
      },
      {
        title: 'Polygon Angles & Statistics Measures',
        explanation:
          'Sum of interior angles of an n-gon = (n − 2) × 180°; sum of ALL exterior angles = 360° (each = 360°/n). Variance = Σ(x − x̄)²/N; Standard Deviation = √Variance.',
      },
    ],
    cbtSpeedTips: [
      'When stuck on algebra or equation MCQs, substitute simple test options (like x=0, x=1) back into the question.',
      'Memorize special Pythagorean triples: (3,4,5), (5,12,13), (8,15,17), (7,24,25) to skip long square-root steps.',
      'For Number Bases, check the units digit first (e.g. multiplying in base 5 immediately gives remainder mod 5).',
    ],
    whatsappTutorName: 'Odufuwa Qudus (Oladips)',
    whatsappTutorRole: 'Technical Lead, Science',
    whatsappNumber: '2349160788142',
    freeResourceUrl: 'https://www.khanacademy.org/math',
    freeResourceLabel: 'Khan Academy Free Maths Lessons',
  },
  {
    id: 'comp-geography',
    subject: 'Geography',
    department: 'Science',
    departmentsList: ['Science'],
    tagline: 'Map Work, Time Calculations, Climatology, Rocks & Regional Nigeria',
    briefing:
      'UTME Geography tests practical map-reading calculations, earth-sun geometry, rock & landform processes, weather elements, and Nigeria’s relief, rivers, and economic resources.',
    syllabusTopics: [
      'Map Reading: Scales, Bearings, Contours, Cross-Sections & Gradient',
      'Earth Shape, Rotation, Revolution, Longitudes, Time & International Date Line',
      'Rocks (Igneous, Sedimentary, Metamorphic), Weathering & Mass Wasting',
      'Landforms by Rivers, Wind (Aeolian), Waves (Coastal) & Underground Water (Karst)',
      'Weather, Climate Classification (Koppen), Pressure Belts & Ocean Currents',
      'Soil Types, Vegetation Zones, Environmental Hazards & Conservation',
      'Population Distribution, Migration, Settlement Patterns & Urbanization',
      'Regional Geography of Nigeria, ECOWAS & World Trade',
    ],
    formulaHacks: [
      {
        name: 'Longitude & Time Calculation',
        formula: '360° = 24 hours  =>  15° = 1 hour  =>  1° = 4 minutes',
        usage: 'Rule: East Gains Add (EGA), West Loses Subtract (WLS). Example: Lagos 3°E vs London 0° -> 12 mins ahead.',
      },
      {
        name: 'Map Gradient & Scale Conversion',
        formula: 'Gradient = Vertical Interval (VI) / Horizontal Equivalent (HE)  (express in same unit, e.g. 1 in X)',
        usage: '1 km = 100,000 cm. On a 1:50,000 map, 1 cm on paper represents 0.5 km on the ground.',
      },
      {
        name: 'Lapse Rate & Population Density',
        formula: 'Normal Lapse Rate ≈ −6.5°C per 1,000 m ascent | Density = Total Population / Land Area (km²)',
        usage: 'Temperature drops steadily as altitude rises, explaining snow on Mount Kilimanjaro near the Equator.',
      },
    ],
    theorySheet: [
      {
        title: 'Three Main Rock Classes',
        explanation:
          'Igneous (molten magma cooled, crystalline, no fossils—granite, basalt); Sedimentary (stratified layers, contains fossils—limestone, sandstone, coal); Metamorphic (heat/pressure altered—marble from limestone, slate from clay/shale, quartzite from sandstone).',
      },
      {
        title: 'Nigerian Vegetation & Mineral Belt',
        explanation:
          'Mangrove/Swamp (Niger Delta) -> Tropical Rainforest (cocoa/rubber/oil palm) -> Guinea, Sudan & Sahel Savanna (groundnuts, cotton, millet). Coal = Enugu; Tin/Columbite = Jos Plateau; Crude Oil = Niger Delta; Limestone = Ewekoro/Nkalagu; Iron Ore = Itakpe.',
      },
      {
        title: 'Weather Instruments',
        explanation:
          'Thermometer (Temp), Mercury/Aneroid Barometer (Pressure), Anemometer (Wind Speed), Wind Vane (Direction), Hygrometer (Humidity), Rain Gauge (Rainfall).',
      },
    ],
    cbtSpeedTips: [
      'Always convert Vertical Interval (metres) and Horizontal Equivalent (km) BOTH to metres or centimetres before dividing for Gradient!',
      'Solstices: June 21 = Summer Solstice (sun overhead Tropic of Cancer 23.5°N); Dec 22 = Winter Solstice (Tropic of Capricorn 23.5°S).',
    ],
    whatsappTutorName: 'Odufuwa Qudus (Oladips)',
    whatsappTutorRole: 'Technical Lead, Science',
    whatsappNumber: '2349160788142',
    freeResourceUrl: 'https://openlibrary.org/subjects/geography',
    freeResourceLabel: 'Open Library Physical Geography Texts',
  },

  // ===================== COMMERCIAL SUBJECTS =====================
  {
    id: 'comp-accounting',
    subject: 'Accounting',
    department: 'Commercial',
    departmentsList: ['Commercial'],
    tagline: 'Double Entry, Trial Balance, Depreciation, Control Accounts & Ratios',
    briefing:
      'Financial Accounting requires clean command of double-entry rules, year-end adjustments (accruals, prepayments, bad debts), partnership appropriation, non-profit accounts, and financial ratios.',
    syllabusTopics: [
      'Nature, Concepts, Conventions & Accounting Equation',
      'Books of Prime Entry (Cash Book, Sales/Purchases Day Books) & Double Entry',
      'Trial Balance, Suspense Account & Correction of Errors',
      'Bank Reconciliation Statement & Control Accounts (Sales & Purchases Ledger)',
      'Adjustments: Accruals, Prepayments, Depreciation & Bad/Doubtful Debts',
      'Final Accounts of a Sole Trader, Manufacturing & Incomplete Records',
      'Partnership Accounts (Appropriation, Goodwill, Admission & Dissolution)',
      'Company Accounts, Issue of Shares, Public Sector & Accounting Ratios',
    ],
    formulaHacks: [
      {
        name: 'Accounting Equation & Trading Account',
        formula: 'Assets = Capital + Liabilities  |  Net Profit = Gross Profit + Other Income − Expenses',
        usage: 'Cost of Goods Sold = Opening Stock + Net Purchases + Carriage Inwards − Closing Stock. Remember Carriage Outwards is an Expense in P&L!',
      },
      {
        name: 'Mark-Up vs. Margin Shortcut',
        formula: 'Margin = Gross Profit / Sales  |  Mark-Up = Gross Profit / Cost  |  Margin = Mark-Up / (1 + Mark-Up)',
        usage: 'Quick conversion: 25% (1/4) Mark-Up = 20% (1/5) Margin; 20% (1/5) Mark-Up = 16.67% (1/6) Margin.',
      },
      {
        name: 'Depreciation Methods',
        formula: 'Straight Line = (Cost − Scrap Value) / Useful Life  |  Reducing Balance = % × Net Book Value',
        usage: 'Accumulated depreciation reduces Asset Book Value on the Balance Sheet; annual charge goes to Profit & Loss.',
      },
      {
        name: 'Liquidity & Solvency Ratios',
        formula: 'Current Ratio = CA / CL (ideal 2:1)  |  Acid Test = (CA − Stock) / CL (ideal 1:1)',
        usage: 'Working Capital = Current Assets − Current Liabilities. Capital Owned = Capital + Reserves; Capital Employed = Equity + Long-Term Debt.',
      },
    ],
    theorySheet: [
      {
        title: 'Golden Double-Entry Rule (DEAD CLIC)',
        explanation:
          'Debit increases: Expenses, Assets, Drawings (DEAD). Credit increases: Liabilities, Income, Capital (CLIC). Real accounts track tangible assets; Nominal accounts track income/expenses; Personal accounts track debtors/creditors.',
      },
      {
        title: 'Trial Balance Errors (Which Affect Agreement?)',
        explanation:
          'Errors NOT affecting Trial Balance totals: Error of Omission, Commission, Principle, Original Entry, Complete Reversal, Compensating. Errors affecting totals go into Suspense Account (single-sided entry, casting errors, wrong side posting).',
      },
      {
        title: 'Non-Profit vs. Partnership Adjustments',
        explanation:
          'Receipts & Payments = Cash Book summary; Income & Expenditure = P&L equivalent yielding Surplus/Deficit (using Accumulated Fund instead of Capital). In Partnerships, Interest on Capital is Credited to Current Account; Interest on Drawings is Debited.',
      },
    ],
    cbtSpeedTips: [
      'Carriage INWARDS goes to Trading Account (adds to purchases cost); Carriage OUTWARDS goes to Profit & Loss expenses.',
      'For Bank Reconciliation starting from Cash Book balance: Add credit transfers/dividends received; Deduct bank charges & standing orders.',
      'Receipts & Payments ignores accruals; always convert Subscriptions received to true annual income by adjusting arrears & advances.',
    ],
    whatsappTutorName: 'Jubreel Hassan (Senator)',
    whatsappTutorRole: 'Executive Director, Commercial',
    whatsappNumber: '2347081536128',
    freeResourceUrl: 'https://openstax.org/subjects/business',
    freeResourceLabel: 'OpenStax Free Accounting Textbooks',
  },
  {
    id: 'comp-commerce',
    subject: 'Commerce',
    department: 'Commercial',
    departmentsList: ['Commercial'],
    tagline: 'Trade, Business Units, Insurance, Banking, Stock Exchange & Law',
    briefing:
      'UTME Commerce evaluates your understanding of how goods move from producers to consumers, aids to trade, corporate structures, business documents, consumer rights, and Nigerian commercial institutions.',
    syllabusTopics: [
      'Scope of Commerce, Occupation, Production & Division of Labour',
      'Home Trade (Retail, Wholesale, Branding) & Foreign Trade (Documents & Customs)',
      'Aids to Trade: Banking, Insurance, Warehousing, Transport, Communication & Advertising',
      'Business Units: Sole Trader, Partnership, Cooperatives, Ltd Companies & Public Enterprises',
      'Trade Associations, Chambers of Commerce, Mergers & Cartels',
      'Capital Market, Stock Exchange (NGX), Speculators (Bulls, Bears, Stags)',
      'Commercial Documents, Terms of Payment & Credit Facilities',
      'Elements of Law of Contract, Agency, Sale of Goods & Consumer Protection',
    ],
    formulaHacks: [
      {
        name: 'Rate of Stock Turnover & Discounts',
        formula: 'Stock Turnover = Cost of Goods Sold / Average Stock  where  Average Stock = (Open + Close)/2',
        usage: 'Apply Trade Discount FIRST to catalogue price (invoice total), then apply Cash Discount ONLY on prompt payment.',
      },
      {
        name: 'FOB, CIF & Balance of Trade',
        formula: 'Balance of Trade = Visible Exports − Visible Imports  |  CIF = Cost + Insurance + Freight',
        usage: 'FOB (Free On Board) covers cost up to loading onto ship; CIF covers buyer all the way to destination port.',
      },
    ],
    theorySheet: [
      {
        title: '7 Principles of Insurance',
        explanation:
          'Insurable Interest (you must suffer financial loss if peril occurs), Utmost Good Faith (Uberrimae Fidei — disclose all material facts), Indemnity (restore to prior position, except life assurance), Subrogation (insurer assumes recovery rights), Contribution, Proximate Cause.',
      },
      {
        title: 'Stock Exchange Speculators & Instruments',
        explanation:
          'Bull = buys hoping prices rise; Bear = sells expecting prices to fall; Stag = applies for new IPO shares to resell quickly at a premium. Debentures = fixed-interest creditors (not owners); Preference shares get priority dividends.',
      },
      {
        title: 'Order of Commercial Trade Documents',
        explanation:
          'Letter of Enquiry -> Quotation / Catalogue -> Order -> Delivery/Consignment Note -> Invoice -> Credit Note (if overcharged/goods returned) or Debit Note (if undercharged) -> Statement of Account -> Receipt.',
      },
    ],
    cbtSpeedTips: [
      'Private Ltd (Ltd) has 2–50 members and cannot invite public subscription; Public Ltd (Plc) has min 2 (no upper limit) and sells shares publicly.',
      'Bonded warehouse holds dutiable imported goods until customs duties are paid; Public warehouse serves general traders.',
    ],
    whatsappTutorName: 'Jubreel Hassan (Senator)',
    whatsappTutorRole: 'Executive Director, Commercial',
    whatsappNumber: '2347081536128',
    freeResourceUrl: 'https://openlibrary.org/subjects/commerce',
    freeResourceLabel: 'Open Library Commerce Resources',
  },
  {
    id: 'comp-economics',
    subject: 'Economics',
    department: 'Commercial',
    departmentsList: ['Commercial', 'Art'],
    tagline: 'Elasticity, Cost Curves, Market Structures, National Income & Trade',
    briefing:
      'UTME Economics blends microeconomic diagrams/equations (demand, elasticity, cost curves, market equilibrium) with macroeconomic policy (national income, inflation, CBN, taxation, and international trade).',
    syllabusTopics: [
      'Scarcity, Choice, Scale of Preference, Opportunity Cost & PPF Curves',
      'Demand, Supply, Equilibrium Price, Price Floors/Ceilings & Elasticity',
      'Utility Theory (TU/MU), Indifference Curves & Consumer Equilibrium',
      'Theory of Production, Law of Variable Proportions & Cost Curves (TC/AC/MC)',
      'Market Structures: Perfect Competition, Monopoly, Monopolistic & Oligopoly',
      'Population Theories (Malthus), Labour Market & Trade Unions',
      'National Income (GDP/GNP/NNP), Consumption, Savings & Multiplier',
      'Money, Central Bank (CBN), Inflation, Fiscal Policy, Trade & International Bodies',
    ],
    formulaHacks: [
      {
        name: 'Price, Cross & Income Elasticity',
        formula: 'PED = (%ΔQd) / (%ΔP)  |  If |PED| > 1 Elastic; < 1 Inelastic; = 1 Unitary',
        usage: 'Cross Elasticity > 0 implies Substitutes (tea & coffee); < 0 implies Complements (car & fuel). Income Elasticity < 0 = Inferior goods.',
      },
      {
        name: 'Production Costs & Profit Maximization',
        formula: 'TC = TFC + TVC  |  AC = AFC + AVC  |  MC = ΔTC / ΔQ  |  Profit Max: MC = MR',
        usage: 'MC curve always cuts both AVC and AC curves at their minimum points! In Perfect Competition, P = AR = MR.',
      },
      {
        name: 'National Income & Keynesian Multiplier',
        formula: 'Y = C + I + G + (X − M)  |  k = 1 / (1 − MPC) = 1 / MPS  |  MPC + MPS = 1',
        usage: 'GNP = GDP + Net Property Income from Abroad. NNP = GNP − Depreciation.',
      },
      {
        name: 'Fisher’s Quantity Theory of Money',
        formula: 'M · V = P · T  (Money Supply × Velocity = Price Level × Transactions)',
        usage: 'Shows that if V and T stay fixed, rapid growth in money supply M directly drives inflation P.',
      },
    ],
    theorySheet: [
      {
        title: 'Market Structures Comparison',
        explanation:
          'Perfect Competition: many buyers/sellers, homogeneous product, free entry, price takers, normal profit in long run. Monopoly: single seller, high barriers, price maker, downward-sloping demand curve (AR > MR).',
      },
      {
        title: 'CBN Monetary Policy Tools vs Inflation',
        explanation:
          'To curb inflation (contractionary): raise Monetary Policy Rate (MPR)/Bank Rate, raise Cash Reserve Ratio (CRR), sell Treasury Bills via Open Market Operations (OMO). Fiscal contraction raises taxes and trims government spending.',
      },
      {
        title: 'Taxation Systems & Comparative Advantage',
        explanation:
          'Progressive tax rate rises with income (PAYE); Regressive takes larger % from the poor (VAT on staples); Proportional uses a flat rate. David Ricardo’s Comparative Advantage urges countries to specialize where opportunity cost is lowest.',
      },
    ],
    cbtSpeedTips: [
      'Change in Quantity Demanded (movement ALONG curve) = caused ONLY by own Price; Change in Demand (SHIFT of curve) = Income, Taste, Population, Substitute prices.',
      'Minimum Wage / Price Floor is set ABOVE equilibrium (causes surplus); Rent Control / Price Ceiling is set BELOW equilibrium (causes shortage).',
    ],
    whatsappTutorName: 'Jubreel Hassan (Senator)',
    whatsappTutorRole: 'Executive Director, Commercial',
    whatsappNumber: '2347081536128',
    freeResourceUrl: 'https://openstax.org/subjects/economics',
    freeResourceLabel: 'OpenStax Free Economics Textbooks',
  },
  {
    id: 'comp-marketing',
    subject: 'Marketing',
    department: 'Commercial',
    departmentsList: ['Commercial', 'Art'],
    tagline: '4Ps/7Ps Mix, Consumer Behaviour, Pricing, Channels & Product Life Cycle',
    briefing:
      'Marketing evaluates strategic product positioning, buyer decision stages, promotional tools, channel management, and modern digital/service marketing principles.',
    syllabusTopics: [
      'Introduction to Marketing, Core Concepts (Needs/Wants/Exchange) & Orientations',
      'The Marketing Mix: 4Ps (Product, Price, Place, Promotion) & Extended 7Ps',
      'Market Segmentation, Targeting, Positioning (STP) & Marketing Environment (SWOT/PEST)',
      'Consumer & Organizational Buying Behaviour & Maslow’s Hierarchy',
      'Product Classification, Branding, Packaging, Labelling & Product Life Cycle (PLC)',
      'Pricing Objectives & Strategies (Skimming, Penetration, Cost-Plus)',
      'Distribution Channels, Merchandising, Retailing, Franchising & Warehousing',
      'Promotional Mix, Advertising, Public Relations, E-Marketing & Customer Care',
    ],
    formulaHacks: [
      {
        name: 'Break-Even & Cost-Plus Pricing',
        formula: 'BEP (Units) = Fixed Cost / (Selling Price − Variable Cost)  |  Price = Unit Cost + % Mark-up',
        usage: 'Contribution per unit = Selling Price − Variable Cost per unit. Used to decide minimum profitable sales volume.',
      },
      {
        name: 'The 4Ps vs 7Ps Service Formula',
        formula: '4Ps = Product, Price, Place, Promotion  +  3 Service Ps = People, Process, Physical Evidence',
        usage: 'Physical items rely primarily on 4Ps; services (banking, education, hotels) depend heavily on all 7Ps.',
      },
    ],
    theorySheet: [
      {
        title: 'Product Life Cycle (PLC) Stages',
        explanation:
          'Introduction (slow sales, heavy promotion, skimming/penetration pricing) -> Growth (rising profit, competitors enter) -> Maturity (peak sales, intense differentiation) -> Decline (falling demand, cost cutting or product harvesting).',
      },
      {
        title: 'Pricing & Promotion Strategies',
        explanation:
          'Price Skimming starts high for early adopters (new tech); Penetration Pricing starts low to capture mass market share quickly. Push strategy targets channel intermediaries; Pull strategy uses heavy consumer advertising so buyers demand the brand.',
      },
      {
        title: '5-Stage Consumer Buying Process',
        explanation:
          '1) Problem Recognition -> 2) Information Search -> 3) Evaluation of Alternatives -> 4) Purchase Decision -> 5) Post-Purchase Behaviour (cognitive dissonance).',
      },
    ],
    cbtSpeedTips: [
      'Marketing Concept focuses on satisfying customer needs profitably; Selling Concept pushes whatever the factory already made.',
      'Primary market research collects fresh data (surveys, focus groups); Secondary uses existing records (NBS reports, journals).',
    ],
    whatsappTutorName: 'Jubreel Hassan (Senator)',
    whatsappTutorRole: 'Executive Director, Commercial',
    whatsappNumber: '2347081536128',
    freeResourceUrl: 'https://openstax.org/subjects/business',
    freeResourceLabel: 'OpenStax Free Business & Marketing',
  },

  // ===================== GENERAL & ART SUBJECTS =====================
  {
    id: 'comp-use-of-english',
    subject: 'Use of English',
    department: 'General',
    departmentsList: ['General', 'Science', 'Art', 'Commercial'],
    tagline: 'Compulsory for All UTME Candidates: Concord, Oral Stress, Lexis & Reading Text',
    briefing:
      'Worth 60 questions in every JAMB exam, Use of English rewards mastery of concord rules, idiomatic precision, vowel/consonant phonetics, emphatic word stress, and thorough recall of the prescribed JAMB novel (Wounds to Wings / The Lekki Headmaster).',
    syllabusTopics: [
      'Comprehension & Summary Skills (Main Ideas, Tone, Inference & Vocab in Context)',
      'Cloze Register Passages (Law, Medicine, ICT, Agriculture, Banking & Aviation)',
      'Lexis: Synonyms (Nearest in Meaning), Antonyms (Opposite) & Phrasal Verbs',
      'Structure: Subject-Verb Concord, Tenses, Modals, Conditionals & Question Tags',
      'Idioms, Figurative Expressions & Sentence Interpretation',
      'Oral English: Monophthongs, Diphthongs, Consonants, Rhymes & Voicing',
      'Word Stress (2–4+ Syllables), Compound Stress & Emphatic/Contrastive Stress',
      'Prescribed JAMB Reading Novel (2027 Proposed: Wounds to Wings | Prior: The Lekki Headmaster)',
    ],
    formulaHacks: [
      {
        name: 'Golden Concord Equations',
        formula: 'A with/as well as B -> agrees with A  |  Neither A nor B -> agrees with B (nearer)',
        usage: '"Each", "Every", "Neither", "One of the boys", "A number of" (plural) vs "The number of" (singular verb!).',
      },
      {
        name: 'Word & Emphatic Stress Rule',
        formula: 'Suffixes -tion, -sion, -ic, -ian -> Stress falls RIGHT BEFORE the suffix (e.g. e-du-CA-tion)',
        usage: 'For Emphatic Stress: select the option that specifically CONTRADICTS ONLY the capitalized/stressed word in the prompt.',
      },
      {
        name: 'Noun vs Verb 2-Syllable Shift',
        formula: 'NOUN/ADJ = Stress 1st Syllable (PRE-sent, EX-port)  |  VERB = Stress 2nd Syllable (pre-SENT, ex-PORT)',
        usage: 'Notice classic JAMB traps: "pro-TEST" (v) vs "PRO-test" (n); "re-CORD" (v) vs "RE-cord" (n).',
      },
    ],
    theorySheet: [
      {
        title: 'Key Oral English Sound Distinctions',
        explanation:
          'Long /iː/ (bead, key, people, quay) vs Short /ɪ/ (bit, busy, women, village); /ʌ/ (cup, blood, flood, love) vs /ɑː/ (calm, heart, clerk); Silent letters: "b" in debt/subtle/plumber, "p" in receipt/psychology, "s" in debris/island.',
      },
      {
        title: 'Conditional Clauses & Subjunctive Mood',
        explanation:
          '1st Conditional: If + Present, will + Verb. 2nd (Unreal present): If + Past ("If I were you"), would + Verb. 3rd (Unreal past): If + had + Past Participle, would have + Past Participle. "It is high time we LEFT" (always past tense after "It is high time").',
      },
      {
        title: 'Question Tags & Comparative Traps',
        explanation:
          'Positive statement -> Negative tag ("She came, didn’t she?"). Words like "seldom, rarely, barely, scarcely, hardly" are already NEGATIVE, so they take a POSITIVE tag ("He seldom visits, does he?").',
      },
    ],
    cbtSpeedTips: [
      'Always read the questions BEFORE scanning long Comprehension passages so your brain flags the exact paragraph.',
      'Check prepositional collocations carefully: "congratulate ON" (never for), "comply WITH", "in accordance WITH", "averse TO".',
      'Verify the active Use of English novel (Wounds to Wings for 2027 UTME / The Lekki Headmaster) directly in our Literary Hub below!',
    ],
    whatsappTutorName: 'Babajide Kingsley (Emkay)',
    whatsappTutorRole: 'Head of Arts & Lead Strategist',
    whatsappNumber: '2348169194039',
    freeResourceUrl: 'https://ibass.jamb.gov.ng/',
    freeResourceLabel: 'JAMB IBASS Official English Syllabus',
  },
  {
    id: 'comp-literature',
    subject: 'Literature in English',
    department: 'Art',
    departmentsList: ['Art'],
    tagline: 'Drama, Prose, Poetry, Literary Devices & Unseen Appreciation Guide',
    briefing:
      'UTME Literature tests your mastery of all prescribed African & Non-African texts alongside unseen literary appreciation, dramatic terms, and figurative language.',
    syllabusTopics: [
      'Nature & Functions of Literature, Genres (Drama, Prose, Poetry) & Forms',
      'Literary Appreciation: Figures of Speech, Sound Devices & Tone/Mood',
      'Plot Devices: Flashback, Foreshadowing, Suspense, Climax, Denouement & Catharsis',
      'African Drama: The Marriage of Anansewa (Efua Sutherland)',
      'Non-African Drama: Antony and Cleopatra (William Shakespeare)',
      'African Prose: So the Path Does Not Die (Pede Hollist) & Redemption Road (Elma Shaw)',
      'Non-African Prose: Path of Lucas: The Journey He Endured (Susanne Bellefeuille)',
      'African & Non-African Poetry: Okara, Soyinka, Osundare, Byron, Chaucer, Adcock & Gibson',
    ],
    formulaHacks: [
      {
        name: 'Essential Contrast Figures',
        formula: 'Oxymoron (2 adjacent opposites: "bittersweet")  vs  Antithesis (balanced contrasting ideas)',
        usage: 'Paradox is a seemingly absurd statement hiding deep truth ("The child is father of the man"); Irony means the opposite of stated/expected.',
      },
      {
        name: 'Association & Sound Devices',
        formula: 'Metonymy ("The Crown" = King)  vs  Synecdoche ("All hands on deck" = sailors)',
        usage: 'Alliteration repeats initial consonant sounds; Assonance repeats internal vowel sounds; Onomatopoeia imitates actual sound.',
      },
    ],
    theorySheet: [
      {
        title: 'Aristotelian & Shakespearean Tragedy Elements',
        explanation:
          'Tragic Hero possesses noble stature and Hamartia (tragic flaw—Antony’s passion over duty), experiences Peripeteia (reversal of fortune at Actium) and Anagnorisis (tragic recognition), evoking Catharsis (purgation of pity and fear).',
      },
      {
        title: 'Poetry Forms & Metre',
        explanation:
          'Shakespearean Sonnet = 14 lines (3 quatrains + rhyming couplet ABAB CDCD EFEF GG); Petrarchan Sonnet = Octave (ABBAABBA) + Sestet. Elegy mourns death; Ode celebrates formally; Ballad tells a folk story in quatrains.',
      },
    ],
    cbtSpeedTips: [
      'Use our built-in Literary Study Reader right below on this page to revise every Act, Chapter, and Poem in minutes!',
      'In unseen poetry questions, distinguish TONE (poet’s attitude: satirical, nostalgic, solemn) from MOOD (reader’s emotional feeling).',
    ],
    whatsappTutorName: 'Babajide Kingsley (Emkay)',
    whatsappTutorRole: 'Head of Arts & Literature',
    whatsappNumber: '2348169194039',
    freeResourceUrl: 'https://literaturepadi.com.ng/',
    freeResourceLabel: 'Literature PADI Free Syllabus Guides',
  },
  {
    id: 'comp-government',
    subject: 'Government',
    department: 'Art',
    departmentsList: ['Art', 'Commercial'],
    tagline: 'Political Concepts, Nigerian Constitutions, Federalism & Foreign Policy',
    briefing:
      'UTME Government combines core political theory (sovereignty, systems, rule of law) with Nigerian constitutional history from 1914 to the Fourth Republic and international organizations.',
    syllabusTopics: [
      'Basic Political Concepts: State, Sovereignty, Power, Authority, Legitimacy & Ideologies',
      'Forms & Systems of Government: Presidential, Parliamentary, Unitary, Federal & Confederal',
      'Arms of Government, Separation of Powers, Checks & Balances & Rule of Law',
      'Pre-Colonial Political Systems: Hausa-Fulani Emirate, Oyo Empire & Igbo Acephalous Village',
      'Colonial Administration: Indirect Rule vs French Assimilation/Association & Nationalism',
      'Nigerian Constitutional History: Clifford 1922, Richards 1946, Macpherson 1951, Lyttleton 1954, 1960–1999',
      'Electoral Systems, Public Administration, Civil Service & Military Interventions (1966–1999)',
      'Nigerian Foreign Policy (Africa as Centrepiece) & UN, AU, ECOWAS, Commonwealth, OPEC',
    ],
    formulaHacks: [
      {
        name: 'Nigerian Constitutional Milestones',
        formula: '1922 Clifford (Elective Principle) -> 1946 Richards (Regionalism) -> 1954 Lyttleton (True Federalism)',
        usage: '1960 = Independence (Parliamentary, Queen Head of State); 1963 = Republican (Azikiwe President); 1979 = Executive Presidential (Shagari).',
      },
      {
        name: 'Pre-Colonial Comparison Key',
        formula: 'Hausa-Fulani = Centralized Emirate | Oyo = Checks & Balances (Alaafin/Oyomesi/Ogboni) | Igbo = Decentralized',
        usage: 'In Oyo, Bashorun heads the Oyomesi (7 kingmakers) and can present the empty calabash to reject an authoritarian Alaafin.',
      },
    ],
    theorySheet: [
      {
        title: 'Presidential vs. Parliamentary Systems',
        explanation:
          'Presidential (Nigeria 1979/1999, USA): Separation of powers, single executive President elected separately, fixed term. Parliamentary (UK, Nigeria 1960–66): Fusion of executive & legislature, dual head (Ceremonial President + Prime Minister), collective responsibility & vote of no confidence.',
      },
      {
        title: 'Colonial Policies: British vs French',
        explanation:
          'British Indirect Rule succeeded in the North (centralized Emirates), partially in the West (tax riots), and failed in the East (Warrant Chiefs -> Aba Women’s Riot 1929). French Assimilation aimed to turn Africans into French citizens in the Four Communes of Senegal before shifting to Association.',
      },
    ],
    cbtSpeedTips: [
      'Remember A.V. Dicey’s 3 pillars of Rule of Law: Supremacy of Law, Equality before the Law, and Fundamental Human Rights.',
      'ECOWAS was founded on May 28, 1975 in Lagos (15 members, HQ Abuja); AU replaced OAU in 2002 (Durban, HQ Addis Ababa).',
    ],
    whatsappTutorName: 'Babajide Kingsley (Emkay)',
    whatsappTutorRole: 'Head of Arts',
    whatsappNumber: '2348169194039',
    freeResourceUrl: 'https://openlibrary.org/subjects/political_science',
    freeResourceLabel: 'Open Library Government & Politics',
  },
  {
    id: 'comp-crs',
    subject: 'CRS',
    department: 'Art',
    departmentsList: ['Art'],
    tagline: 'Covenants, Prophets, Synoptic Gospels, Acts & Epistles Study Sheet',
    briefing:
      'Christian Religious Studies covers biblical narratives, leadership patterns, prophetic social justice, Jesus’ parables and passion, and Pauline teachings on civic responsibility and Christian ethics.',
    syllabusTopics: [
      'Sovereignty of God, Creation & Covenants with Noah, Abraham & Moses',
      'Leadership Patterns: Joseph, Moses, Joshua, Deborah, Gideon, Samuel, Saul, David & Solomon',
      'Disobedience & Consequences: Adam, Eli’s Sons, Saul, David & Gehazi',
      'Prophetic Ministries: Elijah (Mt Carmel), Amos (Social Justice) & Hosea (Unfailing Love)',
      'Post-Exilic Restoration: Nehemiah, Ezra & Religious Reforms under Josiah',
      'Synoptic Gospels: Baptism, Temptation, Beatitudes, Parables & Miracles',
      'Passion, Trial, Crucifixion, Resurrection & Great Commission',
      'Acts of the Apostles (Pentecost, Paul’s Journeys) & Selected Epistles (Romans, James, 1 Cor, 1 Peter)',
    ],
    formulaHacks: [
      {
        name: '3 Temptations of Jesus (Matthew 4)',
        formula: '1) Stones -> Bread (Physical appetite) | 2) Temple Pinnacle (Presumption) | 3) World Kingdoms (Idolatry)',
        usage: 'Jesus answered every temptation directly with Scripture from Deuteronomy.',
      },
      {
        name: 'Key Prophetic Themes Quick-Map',
        formula: 'Amos = Social Justice & True Worship | Hosea = God’s Steadfast Love (Gomer) | Isaiah = Holiness & Messiah',
        usage: 'Amos condemned bribery at the gate, rich exploiting the poor, and hollow religious festivals.',
      },
    ],
    theorySheet: [
      {
        title: 'Acts of the Apostles & Early Church Growth',
        explanation:
          'Pentecost (Acts 2) empowered the apostles; 7 Hellenistic Deacons (including Stephen, first martyr, and Philip) relieved administrative duties. Saul’s Damascus conversion birthed 3 missionary journeys; Jerusalem Council (Acts 15) exempted Gentile believers from circumcision.',
      },
      {
        title: 'Key Epistles Doctrines Tested by JAMB',
        explanation:
          'Romans 13: Civic obedience to governing authorities; Galatians 3: Justification by Faith; James 2: Genuine Faith must produce good Works; 1 Corinthians 12–13: Spiritual Gifts governed by Agape Love.',
      },
    ],
    cbtSpeedTips: [
      'Watch exact biblical names: Elijah faced 450 prophets of Baal on Mt Carmel; Jehu executed Jezebel; Rehoboam’s harsh tax answer split Israel.',
      'Compare Synoptic differences: Matthew emphasizes Jesus as King/Messiah; Luke highlights compassion for Gentiles, women & outcasts.',
    ],
    whatsappTutorName: 'Babajide Kingsley (Emkay)',
    whatsappTutorRole: 'Head of Arts',
    whatsappNumber: '2348169194039',
    freeResourceUrl: 'https://openlibrary.org/subjects/bible',
    freeResourceLabel: 'Open Library Biblical Studies Texts',
  },
  {
    id: 'comp-irs',
    subject: 'IRS',
    department: 'Art',
    departmentsList: ['Art'],
    tagline: 'Qur’anic Tafsir, Hadith Sciences, Fiqh, Tawhid & Islamic History',
    briefing:
      'Islamic Religious Studies tests Qur’anic revelation & compilation, Hadith transmission, Articles of Faith (Iman), Five Pillars (Ibadah), Sharia ethics, and Islamic civilization in Arabia & West Africa.',
    syllabusTopics: [
      'Revelation, Preservation & Uthmanic Standardization of the Glorious Qur’an',
      'Selected Surahs & Tafsir (Al-Fatihah, Al-Baqarah Verses, Luqman, Al-Ma’un, Al-Kawthar, Al-Ikhlas)',
      'Hadith Compilation, Isnad vs Matn & As-Sihah As-Sittah (Six Authentic Collections)',
      'Tawhid (Oneness of Allah), Shirk, Angels, Books, Messengers, Qadar & Last Day',
      'Ibadah: Taharah, Salat, Zakat (Categories & Nisab), Sawm & Hajj Rites',
      'Sharia Sources (Qur’an, Sunnah, Ijma, Qiyas) & Family/Commercial Ethics (Halal/Haram)',
      'Sirah of Prophet Muhammad (SAW), Hijrah, Medina Charter, Badr & Treaty of Hudaybiyyah',
      'Khulafa ar-Rashidun (Abu Bakr, Umar, Uthman, Ali) & Islam in West Africa (Sokoto Caliphate)',
    ],
    formulaHacks: [
      {
        name: 'Six Authentic Hadith Books (Sahih Sittah)',
        formula: 'Bukhari, Muslim, Abu Dawud, At-Tirmidhi, An-Nasa’i, Ibn Majah',
        usage: 'Each Hadith has two parts: Isnad (chain of narrators) and Matn (actual text/content).',
      },
      {
        name: 'Four Sources of Islamic Law (Sharia)',
        formula: '1) Al-Qur’an -> 2) Sunnah -> 3) Ijma (Consensus) -> 4) Qiyas (Analogical Deduction)',
        usage: 'Zakat al-Mal is typically 2.5% (1/40) on savings held for one full lunar year (Hawl) above Nisab.',
      },
    ],
    theorySheet: [
      {
        title: 'Compilation of the Glorious Qur’an',
        explanation:
          'Memorized and written on parchment/palm leaves during the Prophet’s lifetime; compiled into a single Mushaf under Caliph Abu Bakr (led by Zayd ibn Thabit after Battle of Yamamah); standardized across the Muslim world under Caliph Uthman ibn Affan.',
      },
      {
        title: 'Six Articles of Iman vs Five Pillars of Islam',
        explanation:
          'Iman: Belief in Allah, Angels, Revealed Books, Prophets, Day of Judgment, Divine Decree (Qadar). Islam: Shahadah, 5 Daily Prayers (Salat), Zakat, Fasting in Ramadan (Sawm), Pilgrimage (Hajj once if able).',
      },
    ],
    cbtSpeedTips: [
      'Know the Makkan vs Madinan Surah distinctions: Makkan Surahs stress Tawhid and the Hereafter; Madinan Surahs detail legislation, community & social justice.',
      'Surah Al-Ikhlas (112) affirms pure Tawhid; Surah Al-Ma’un (107) links sincere worship to caring for orphans and the needy.',
    ],
    whatsappTutorName: 'Babajide Kingsley (Emkay)',
    whatsappTutorRole: 'Head of Arts',
    whatsappNumber: '2348169194039',
    freeResourceUrl: 'https://openlibrary.org/subjects/islam',
    freeResourceLabel: 'Open Library Islamic Studies Texts',
  },
  {
    id: 'comp-history',
    subject: 'Nigerian History',
    department: 'General',
    departmentsList: ['General', 'Art'],
    tagline: 'Pre-Colonial Civilizations, Colonial Era, Independence & Republics',
    briefing:
      'Covers Nigerian heritage from Nok terracotta and Kanem-Borno through Sokoto Jihad, British conquest, nationalist movements, 1960 independence, civil war, and Fourth Republic governance.',
    syllabusTopics: [
      'Sources & Historiography of Nigerian History (Oral, Archaeology, Written)',
      'Pre-Colonial Civilizations: Nok, Igbo-Ukwu, Ife, Benin, Oyo & Kanem-Borno',
      'Trans-Saharan Trade, Islam in Northern Nigeria & Sokoto Jihad (1804)',
      'Trans-Atlantic Slave Trade, Legitimate Commerce & Christian Missionary Impact',
      'British Penetration, Royal Niger Company, 1914 Amalgamation & Indirect Rule',
      'Nationalist Movements (NNDP, NYM, NCNC, AG, NPC) & Road to Independence',
      'First Republic, 1966 Coups & Nigerian Civil War (1967–1970)',
      'Oil Boom, Military Regimes (1975–1999) & Return to Democracy (1999–Present)',
    ],
    formulaHacks: [
      {
        name: 'Chronological Milestone Formula',
        formula: '1861 (Lagos Colony) -> 1900 (Protectorates) -> 1914 (Amalgamation) -> Oct 1, 1960 (Independence)',
        usage: '1963 = Republic; Jan 1966 = First Coup; 1967–1970 = Civil War; 1979 = 2nd Republic; 1999 = 4th Republic.',
      },
    ],
    theorySheet: [
      {
        title: 'Pre-Colonial Trade & Art Centres',
        explanation:
          'Nok (500 BC–200 AD) = earliest West African terracotta & iron smelting; Igbo-Ukwu = intricate bronze vessels; Ife = lifelike bronze/terracotta heads (Ooni); Benin = guild bronze plaques (Oba); Kanem-Borno = Mai Idris Alooma & trans-Saharan ties.',
      },
      {
        title: 'Key Nationalist Leaders & Milestones',
        explanation:
          'Herbert Macaulay ("Father of Nigerian Nationalism", founded NNDP 1923); Nnamdi Azikiwe (NCNC & West African Pilot); Obafemi Awolowo (Action Group); Ahmadu Bello (NPC); Anthony Enahoro (1953 motion for independence).',
      },
    ],
    cbtSpeedTips: [
      'Lord Frederick Lugard unified Northern and Southern Protectorates in January 1914 chiefly for fiscal/railway efficiency.',
      'ECOWAS & OAU founding diplomacy peaked under Gowon (1975) and Murtala/Obasanjo (Angola MPLA support).',
    ],
    whatsappTutorName: 'Babajide Kingsley (Emkay)',
    whatsappTutorRole: 'Head of Arts & History',
    whatsappNumber: '2348169194039',
    freeResourceUrl: 'https://openlibrary.org/subjects/history',
    freeResourceLabel: 'Open Library African History Archive',
  },
  {
    id: 'comp-civic',
    subject: 'Civic Education',
    department: 'General',
    departmentsList: ['General'],
    tagline: 'Citizenship, Human Rights, Rule of Law, Democracy & Public Order',
    briefing:
      'Universal subject testing constitutional values, citizenship acquisition, anti-corruption agencies, traffic laws, youth empowerment, and national consciousness.',
    syllabusTopics: [
      'Our Values, Integrity, Contentment, Discipline & Community Service',
      'Citizenship (Birth, Registration, Naturalization) & Rights/Duties of Citizens',
      'Human Rights (UDHR 1948 & Chapter IV 1999 Constitution) & Limitations',
      'Rule of Law, Constitutionalism & Representative Democracy',
      'Drug Abuse Prevention (NDLEA), Cultism, Human Trafficking (NAPTIP) & HIV/AIDS',
      'Public Service Reforms, Code of Conduct Bureau, EFCC & ICPC',
      'Traffic Regulations, FRSC Roles, Road Signs & Safety Compliance',
      'Political Apathy, Popular Participation & National Integration (NYSC)',
    ],
    formulaHacks: [
      {
        name: 'Key Nigerian Agencies Acronym Check',
        formula: 'EFCC/ICPC = Anti-Corruption | NDLEA = Illicit Drugs | NAPTIP = Human Trafficking | FRSC = Road Safety',
        usage: 'NAFDAC regulates foods & drugs; SON enforces product standards; INEC conducts federal/state elections.',
      },
    ],
    theorySheet: [
      {
        title: 'Modes of Acquiring Nigerian Citizenship',
        explanation:
          '1) By Birth (born in or outside Nigeria with at least one Nigerian parent/grandparent); 2) By Registration (foreign spouse married to Nigerian or eligible descendant); 3) By Naturalization (15 years residency, good character, contribution & presidential approval).',
      },
      {
        title: 'Limitations on Fundamental Human Rights',
        explanation:
          'Rights can be lawfully restricted during declared State of Emergency, criminal conviction by competent court, public health quarantine, national security needs, or defamation/libel laws.',
      },
    ],
    cbtSpeedTips: [
      'Octagonal red traffic sign always means STOP; Inverted red triangle means GIVE WAY; Circular signs give mandatory/prohibitory orders.',
      'NYSC was established in May 1973 by Decree No. 24 under General Yakubu Gowon to foster post-war national unity.',
    ],
    whatsappTutorName: 'Babajide Kingsley (Emkay)',
    whatsappTutorRole: 'Head of Arts & Civic',
    whatsappNumber: '2348169194039',
    freeResourceUrl: 'https://www.jamb.gov.ng/',
    freeResourceLabel: 'Official Nigerian Civic & IBASS Portal',
  },
  {
    id: 'comp-general-knowledge',
    subject: 'General Knowledge',
    department: 'General',
    departmentsList: ['General'],
    tagline: 'Current Affairs, Nigerian Institutions, CAPS Policy & UNILAG/LASU Formulas',
    briefing:
      'Equips every SIFL candidate across Arts, Commercial, and Science with Nigerian current affairs, international organization headquarters, and exact UNILAG/LASU/OOU/YABATECH admission screening formulas.',
    syllabusTopics: [
      'Nigerian Federal Ministries, Parastatals, States & Natural Resources',
      'JAMB CAPS, UTME Policy Rules, Direct Entry & O’Level Upload Compliance',
      'University Screening Formulas (UNILAG, LASU, YABATECH, OOU)',
      'International Organizations: UN, AU, ECOWAS, OPEC, WHO, UNESCO & AfDB',
      'Science, Technology, Digital Literacy & Nigerian Innovations',
      'African Integration, Sports Landmarks & Contemporary Global Issues',
    ],
    formulaHacks: [
      {
        name: 'UNILAG Admission Aggregate Formula',
        formula: 'Total (100%) = (UTME / 8) [50%] + Post-UTME Score [30%] + O’Level 5 Credits [20%]',
        usage: 'O’Level weights (1 sitting required): A1 = 4.0, B2 = 3.6, B3 = 3.2, C4 = 2.8, C5 = 2.4, C6 = 2.0.',
      },
      {
        name: 'LASU Admission Screening Formula',
        formula: 'Total (100%) = (UTME / 8) [50%] + O’Level Grade Points [50%]',
        usage: 'LASU O’Level grade points across 5 relevant subjects: A1 = 10, B2 = 9, B3 = 8, C4 = 7, C5 = 6, C6 = 5.',
      },
    ],
    theorySheet: [
      {
        title: 'JAMB CAPS & Screening Compliance Rules',
        explanation:
          'Never leave admission pending without uploading O’Level results at an accredited CBT centre onto JAMB CAPS. Monitor "Transfer Approval" if offered an alternative course, and verify exact subject combinations on IBASS before UTME registration closes.',
      },
      {
        title: 'Key International Body Headquarters',
        explanation:
          'UN = New York; ICJ = The Hague; WHO/ILO/WTO = Geneva; UNESCO = Paris; AU = Addis Ababa; ECOWAS = Abuja; AfDB = Abidjan; OPEC = Vienna.',
      },
    ],
    cbtSpeedTips: [
      'Check UNILAG 1-sitting O’Level rule vs LASU/OOU/YABATECH policies early before finalizing institution choices.',
      'Combine daily SIFL Practice Space drills with sequential Mock 1–25 benchmarks to hit 260–320+ UTME.',
    ],
    whatsappTutorName: 'Babajide Kingsley (Emkay)',
    whatsappTutorRole: 'Lead Admission Strategist, SIFL',
    whatsappNumber: '2348169194039',
    freeResourceUrl: 'https://ibass.jamb.gov.ng/',
    freeResourceLabel: 'JAMB IBASS & Admission Guidelines',
  },
];
