import type { DepartmentName, QuestionItem } from '../types/sifl';
import { MERGED_QUESTION_BANK } from './mergedQuestionBank';

export const ALL_JAMB_SUBJECTS = [
  'Use of English',
  'Government',
  'Literature in English',
  'CRS',
  'IRS',
  'Economics',
  'Biology',
  'Marketing',
  'Commerce',
  'Accounting',
  'Physics',
  'Mathematics',
  'Chemistry',
  'Geography',
  'General Knowledge',
  'Nigerian History',
] as const;

export const DEPT_SUBJECTS_LOOKUP: Record<DepartmentName, string[]> = {
  Art: [
    'Use of English',
    'Government',
    'Literature in English',
    'CRS',
    'IRS',
    'Economics',
    'Biology',
    'Marketing',
  ],
  Commercial: [
    'Use of English',
    'Government',
    'Commerce',
    'Accounting',
    'Marketing',
    'Biology',
  ],
  Science: [
    'Use of English',
    'Physics',
    'Mathematics',
    'Biology',
    'Chemistry',
    'Geography',
  ],
  General: ['Use of English', 'General Knowledge', 'Nigerian History'],
};

export const SUBJECT_TOPICS_MAP: Record<string, string[]> = {
  'Use of English': [
    'Lexis & Structure',
    'Oral English & Stress',
    'Concord & Tenses',
    'Comprehension & Registers',
    'Idioms & Clauses',
  ],
  Government: [
    'Political Concepts & Constitutions',
    'Pre-Colonial & Colonial Rule',
    'Nigerian Federalism & Arms',
    'Electoral Systems & Public Admin',
    'ECOWAS, AU & Foreign Policy',
  ],
  'Literature in English': [
    'Literary Devices & Figures',
    'Drama & Stagecraft',
    'Prose Fiction & Narrative',
    'Poetry & Prosody',
    'Literary Appreciation',
  ],
  CRS: [
    'Creation, Covenant & Leadership',
    'Prophets & Restoration',
    'Synoptic Gospels & Parables',
    'Acts & Early Church',
    'Epistles & Christian Ethics',
  ],
  IRS: [
    'Quranic Studies & Tafsir',
    'Hadith & Sunnah',
    'Aqidah & Pillars of Islam',
    'Fiqh & Moral Conduct',
    'Islamic History & Civilization',
  ],
  Economics: [
    'Demand, Supply & Elasticity',
    'Production & Cost Curves',
    'Market Structures & Money',
    'National Income & Inflation',
    'Trade & Public Finance',
  ],
  Biology: [
    'Cell Biology & Genetics',
    'Plant Physiology & Ecology',
    'Nutrition & Respiration',
    'Circulation & Coordination',
    'Evolution & Classification',
  ],
  Marketing: [
    'Marketing Mix & 4Ps',
    'Consumer Behaviour & Segmentation',
    'Branding, Packaging & Pricing',
    'Distribution Channels & Promotion',
    'Digital Marketing & Customer Service',
  ],
  Commerce: [
    'Trade, Aids & Warehousing',
    'Business Units & Incorporation',
    'Banking, Insurance & Capital',
    'Marketing & Consumer Rights',
    'Business Documents & Channels',
  ],
  Accounting: [
    'Double Entry & Trial Balance',
    'Depreciation & Adjustments',
    'Control Accounts & Bank Rec',
    'Partnership & Company Accounts',
    'Public Sector & Non-Profit',
  ],
  Physics: [
    'Mechanics & Motion',
    'Waves & Optics',
    'Electricity & Magnetism',
    'Thermal Physics',
    'Gas Laws & Modern Physics',
  ],
  Mathematics: [
    'Number Bases & Indices',
    'Algebra & Quadratics',
    'Geometry & Mensuration',
    'Calculus & Rates',
    'Probability & Statistics',
  ],
  Chemistry: [
    'Atomic Structure & Bonding',
    'Stoichiometry & Gas Laws',
    'Acids, Bases & Salts',
    'Electrochemistry & Equilibrium',
    'Organic Chemistry',
  ],
  Geography: [
    'Geomorphology & Rocks',
    'Climatology & Vegetation',
    'Map Reading & Projections',
    'Population & Settlement',
    'Economic Geography & Nigeria',
  ],
  'General Knowledge': [
    'Nigerian Civic Institutions',
    'International Organizations',
    'Current Affairs & Governance',
    'Science, Tech & Innovation',
    'African Integration & Economy',
  ],
  'Nigerian History': [
    'Pre-Colonial States & Empires',
    'Trans-Saharan & Atlantic Trade',
    'Colonial Conquest & Amalgamation',
    'Nationalism & Constitutional Growth',
    'Post-Independence & Republics',
  ],
};

interface RawFact {
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

const CURATED_POOLS: Record<string, RawFact[]> = {
  Marketing: [
    { topic: 'Marketing Mix & 4Ps', prompt: 'Which set accurately constitutes the traditional 4Ps of marketing?', options: ['Product, Price, Place, Promotion', 'People, Profit, Plan, Publicity', 'Price, Packaging, Patent, Public', 'Production, Procurement, Profit, People'], correctIndex: 0, explanation: 'E. Jerome McCarthy’s 4Ps are Product, Price, Place, and Promotion.' },
    { topic: 'Consumer Behaviour & Segmentation', prompt: 'Dividing a heterogeneous market into smaller buyer groups with shared needs is known as ___.', options: ['product dumping', 'market segmentation', 'price skimming', 'sales forecasting'], correctIndex: 1, explanation: 'Market segmentation groups customers by demographics, behaviour, or geography.' },
    { topic: 'Branding, Packaging & Pricing', prompt: 'Setting a high initial price on an innovative product before lowering it over time is called ___.', options: ['penetration pricing', 'price skimming', 'loss-leader pricing', 'predatory pricing'], correctIndex: 1, explanation: 'Price skimming captures early adopters willing to pay a premium.' },
    { topic: 'Branding, Packaging & Pricing', prompt: 'Introducing a new product at a very low price to rapidly capture market share is known as ___.', options: ['cost-plus pricing', 'penetration pricing', 'prestige pricing', 'geographical pricing'], correctIndex: 1, explanation: 'Penetration pricing attracts price-sensitive mass buyers quickly.' },
    { topic: 'Distribution Channels & Promotion', prompt: 'Which promotional element relies on paid, non-personal mass communication by an identified sponsor?', options: ['Personal selling', 'Advertising', 'Direct lobbying', 'Cold calling'], correctIndex: 1, explanation: 'Advertising is paid non-personal promotion via media channels.' },
    { topic: 'Marketing Mix & 4Ps', prompt: 'In the Product Life Cycle (PLC), profits typically peak or stabilize during which stage?', options: ['Introduction stage', 'Growth to early Maturity stage', 'Decline stage', 'Idea screening stage'], correctIndex: 1, explanation: 'Rising sales volume and economies of scale boost profit across growth into early maturity.' },
    { topic: 'Branding, Packaging & Pricing', prompt: 'A legally registered symbol, name, or logo protecting a brand from imitation is a ___.', options: ['generic label', 'trademark', 'barcode', 'warranty'], correctIndex: 1, explanation: 'A trademark grants exclusive legal rights to brand identifiers.' },
    { topic: 'Distribution Channels & Promotion', prompt: 'Moving goods directly from producer to final consumer without intermediaries is a ___ channel.', options: ['three-level', 'two-level', 'zero-level (direct)', 'brokered'], correctIndex: 2, explanation: 'Zero-level distribution sells directly from manufacturer to end user.' },
    { topic: 'Consumer Behaviour & Segmentation', prompt: 'Which stage in the consumer buying decision process comes immediately after problem recognition?', options: ['Post-purchase evaluation', 'Information search', 'Final payment', 'Brand divestment'], correctIndex: 1, explanation: 'Consumers seek information once they recognize a need.' },
    { topic: 'Digital Marketing & Customer Service', prompt: 'Promotional giveaways, coupons, and buy-one-get-one offers designed to trigger immediate purchase are forms of ___.', options: ['public relations', 'sales promotion', 'institutional branding', 'market skimming'], correctIndex: 1, explanation: 'Sales promotions provide short-term incentives to boost buying.' },
    { topic: 'Marketing Mix & 4Ps', prompt: 'When extended to services marketing, the additional 3Ps alongside Product, Price, Place, and Promotion are ___.', options: ['People, Process, Physical Evidence', 'Profit, Patents, Partnerships', 'Planning, Production, Publicity', 'Policy, Packaging, Personnel'], correctIndex: 0, explanation: 'Services marketing expands the 4Ps to 7Ps via People, Process, and Physical Evidence.' },
    { topic: 'Consumer Behaviour & Segmentation', prompt: 'Segmenting buyers according to lifestyle, values, and personality traits uses ___ segmentation.', options: ['geographic', 'psychographic', 'demographic', 'climatic'], correctIndex: 1, explanation: 'Psychographic segmentation examines attitudes, interests, and lifestyles.' },
    { topic: 'Distribution Channels & Promotion', prompt: 'An intermediary who takes title to goods in bulk from manufacturers and sells in smaller lots to retailers is a ___.', options: ['wholesaler', 'commission agent', 'factor', 'consumer advocate'], correctIndex: 0, explanation: 'Wholesalers buy in bulk and break bulk for retail outlets.' },
    { topic: 'Digital Marketing & Customer Service', prompt: 'Improving unpaid organic search engine visibility for a business website is termed ___.', options: ['Search Engine Optimization (SEO)', 'telemarketing', 'billboard leasing', 'cold canvassing'], correctIndex: 0, explanation: 'SEO optimizes website content and structure for organic search rankings.' },
    { topic: 'Branding, Packaging & Pricing', prompt: 'Which function of packaging protects delicate items during transit and shelf display?', options: ['Containment and physical protection', 'Monetary deflation', 'Trade union bargaining', 'Tax evasion'], correctIndex: 0, explanation: 'Primary and secondary packaging safeguard goods against breakage or spoilage.' },
    { topic: 'Distribution Channels & Promotion', prompt: 'Unpaid favourable media coverage generated through press releases and community events falls under ___.', options: ['public relations (PR)', 'discount pricing', 'wholesaling', 'merchandising allowances'], correctIndex: 0, explanation: 'Public relations builds earned goodwill and positive publicity.' },
    { topic: 'Consumer Behaviour & Segmentation', prompt: 'Anxiety or doubt experienced by a buyer right after purchasing an expensive item is called ___.', options: ['brand equity', 'cognitive dissonance (buyer’s remorse)', 'market saturation', 'channel conflict'], correctIndex: 1, explanation: 'Cognitive dissonance occurs when buyers question major purchases afterwards.' },
    { topic: 'Marketing Mix & 4Ps', prompt: 'Selling a single flagship item below cost strictly to attract foot traffic into a store is ___ pricing.', options: ['loss-leader', 'odd-even', 'penetration', 'captive'], correctIndex: 0, explanation: 'Loss-leaders entice shoppers who then purchase regular-margin items.' },
    { topic: 'Digital Marketing & Customer Service', prompt: 'Which metric tracks the ratio of customers retained over time relative to acquisition cost?', options: ['Customer Lifetime Value (CLV)', 'Inventory Turnover Ratio', 'Acid-Test Ratio', 'Current Liability Ratio'], correctIndex: 0, explanation: 'CLV measures total net revenue expected across a customer relationship.' },
    { topic: 'Distribution Channels & Promotion', prompt: 'Stocking everyday convenience products like sachet water in as many outlets as possible uses ___ distribution.', options: ['exclusive', 'selective', 'intensive', 'vertical'], correctIndex: 2, explanation: 'Intensive distribution maximizes market coverage for fast-moving convenience goods.' },
    { topic: 'Branding, Packaging & Pricing', prompt: 'The total set of all product lines and items a particular seller offers to buyers is its ___.', options: ['product mix (assortment)', 'brand loyalty', 'trade margin', 'sales quota'], correctIndex: 0, explanation: 'A firm’s product mix encompasses all product lines offered for sale.' },
    { topic: 'Consumer Behaviour & Segmentation', prompt: 'Which marketing orientation begins with customer needs and integrates company effort toward customer satisfaction?', options: ['Production concept', 'Marketing concept', 'Selling concept', 'Product-only concept'], correctIndex: 1, explanation: 'The marketing concept places customer value and satisfaction at the core.' },
    { topic: 'Digital Marketing & Customer Service', prompt: 'Collection and systematic analysis of first-hand market surveys directly from respondents is ___ research.', options: ['secondary', 'primary', 'archival', 'census-only'], correctIndex: 1, explanation: 'Primary research gathers fresh data tailored to a specific marketing question.' },
    { topic: 'Distribution Channels & Promotion', prompt: 'Coordinating advertising, sales promotion, PR, and digital messaging to deliver one consistent brand voice is ___.', options: ['Integrated Marketing Communications (IMC)', 'Dump pricing', 'Trade embargo', 'Horizontal merger'], correctIndex: 0, explanation: 'IMC harmonizes all promotional channels around one clear message.' },
    { topic: 'Branding, Packaging & Pricing', prompt: 'Selling identical goods under a supermarket’s own store name rather than the factory brand uses a ___.', options: ['private label (store brand)', 'monopoly patent', 'franchise royalty', 'tariff stamp'], correctIndex: 0, explanation: 'Retailers commission private-label products bearing their own brand name.' },
  ],
  'General Knowledge': [
    { topic: 'International Organizations', prompt: 'Where is the permanent headquarters of the Economic Community of West African States (ECOWAS)?', options: ['Accra, Ghana', 'Abuja, Nigeria', 'Lome, Togo', 'Dakar, Senegal'], correctIndex: 1, explanation: 'The ECOWAS Commission is headquartered in Abuja, Nigeria.' },
    { topic: 'Nigerian Civic Institutions', prompt: 'Which body is constitutionally mandated to conduct federal elections and register political parties in Nigeria?', options: ['EFCC', 'INEC', 'ICPC', 'NYSC'], correctIndex: 1, explanation: 'The Independent National Electoral Commission (INEC) administers elections.' },
    { topic: 'Nigerian Civic Institutions', prompt: 'Who was the first Nigerian female Vice-Chancellor of a university (University of Benin)?', options: ['Prof. Dora Akunyili', 'Prof. Grace Alele-Williams', 'Dr. Ngozi Okonjo-Iweala', 'Funmilayo Ransome-Kuti'], correctIndex: 1, explanation: 'Prof. Grace Alele-Williams became Vice-Chancellor of UNIBEN in 1985.' },
    { topic: 'International Organizations', prompt: 'Which Nigerian economist serves as Director-General of the World Trade Organization (WTO)?', options: ['Amina J. Mohammed', 'Dr. Ngozi Okonjo-Iweala', 'Arunma Oteh', 'Akinwumi Adesina'], correctIndex: 1, explanation: 'Dr. Ngozi Okonjo-Iweala became WTO Director-General in 2021.' },
    { topic: 'Current Affairs & Governance', prompt: 'How many geopolitical zones currently structure Nigeria’s 36 states and FCT?', options: ['4', '6', '8', '12'], correctIndex: 1, explanation: 'Nigeria comprises 6 geopolitical zones: NC, NE, NW, SE, SS, and SW.' },
    { topic: 'Nigerian Civic Institutions', prompt: 'Which river meets the River Niger at Lokoja in Kogi State?', options: ['River Cross', 'River Benue', 'River Ogun', 'River Sokoto'], correctIndex: 1, explanation: 'Lokoja is the historic confluence of the Niger and Benue rivers.' },
    { topic: 'Current Affairs & Governance', prompt: 'What does the acronym NELFUND stand for in Nigerian higher education?', options: ['National Energy & Labour Fund', 'Nigerian Education Loan Fund', 'National Electoral Legal Fund', 'Northern Economic Land Fund'], correctIndex: 1, explanation: 'NELFUND administers interest-free federal student tuition and upkeep loans.' },
    { topic: 'Science, Tech & Innovation', prompt: 'Which layer of Earth’s atmosphere contains the ozone shield that absorbs harmful ultraviolet radiation?', options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'], correctIndex: 1, explanation: 'The stratospheric ozone layer filters incoming UV-B and UV-C radiation.' },
    { topic: 'International Organizations', prompt: 'The African Union (AU) replaced the Organization of African Unity (OAU) officially in ___.', options: ['1994', '1999', '2002', '2010'], correctIndex: 2, explanation: 'The AU was formally launched in Durban, South Africa, in July 2002.' },
    { topic: 'Nigerian Civic Institutions', prompt: 'Which arm of the National Youth Service Corps (NYSC) year promotes civic community projects alongside primary assignment?', options: ['Orientation Camp alone', 'Community Development Service (CDS)', 'JAMB CAPS', 'Federal Executive Council'], correctIndex: 1, explanation: 'Corps members execute weekly Community Development Service projects.' },
    { topic: 'African Integration & Economy', prompt: 'Which landmark trade agreement aims to create a single continental market across Africa?', options: ['AfCFTA', 'ASEAN', 'NAFTA', 'MERCOSUR'], correctIndex: 0, explanation: 'The African Continental Free Trade Area (AfCFTA) promotes intra-African trade.' },
    { topic: 'Nigerian Civic Institutions', prompt: 'Who designed the green-white-green Nigerian national flag in 1959?', options: ['Taiwo Akinkunmi', 'Benedict Odiase', 'Nnamdi Azikiwe', 'Wole Soyinka'], correctIndex: 0, explanation: 'Michael Taiwo Akinkunmi won the national flag design competition in 1959.' },
    { topic: 'Current Affairs & Governance', prompt: 'Which agency accredits programmes in Nigerian universities and regulates university standards?', options: ['NBTE', 'NUC', 'NCCE', 'SUBEB'], correctIndex: 1, explanation: 'The National Universities Commission (NUC) regulates university accreditation.' },
    { topic: 'Current Affairs & Governance', prompt: 'Which body regulates polytechnics and technical colleges such as YABATECH in Nigeria?', options: ['NUC', 'NBTE', 'TRCN', 'SON'], correctIndex: 1, explanation: 'The National Board for Technical Education (NBTE) supervises polytechnics.' },
    { topic: 'Science, Tech & Innovation', prompt: 'What is the SI unit used to measure electric current?', options: ['Volt', 'Ohm', 'Ampere', 'Watt'], correctIndex: 2, explanation: 'Electric current is measured in Amperes (A).' },
    { topic: 'International Organizations', prompt: 'Which specialized United Nations agency focuses on education, science, and cultural heritage?', options: ['UNICEF', 'UNESCO', 'UNDP', 'WHO'], correctIndex: 1, explanation: 'UNESCO stands for United Nations Educational, Scientific and Cultural Organization.' },
    { topic: 'Nigerian Civic Institutions', prompt: 'Who was the first African Nobel Laureate in Literature (1986)?', options: ['Chinua Achebe', 'Prof. Wole Soyinka', 'Nadine Gordimer', 'Ngugi wa Thiong’o'], correctIndex: 1, explanation: 'Nigeria’s Prof. Wole Soyinka won the 1986 Nobel Prize in Literature.' },
    { topic: 'African Integration & Economy', prompt: 'Which Nigerian body is primarily responsible for insuring commercial bank deposits up to statutory limits?', options: ['CBN', 'NDIC', 'SEC', 'NAICOM'], correctIndex: 1, explanation: 'The Nigeria Deposit Insurance Corporation (NDIC) protects depositors.' },
    { topic: 'Current Affairs & Governance', prompt: 'Which Nigerian agency verifies food, pharmaceuticals, and packaged water safety?', options: ['NIS', 'NAFDAC', 'FRSC', 'NSCDC'], correctIndex: 1, explanation: 'NAFDAC regulates foods, drugs, cosmetics, and packaged beverages.' },
    { topic: 'Nigerian Civic Institutions', prompt: 'On the Nigerian Coat of Arms, what do the two white horses represent?', options: ['Fertile soil', 'Dignity', 'Strength', 'Peace'], correctIndex: 1, explanation: 'The two white chargers symbolize national dignity; the eagle represents strength.' },
    { topic: 'Science, Tech & Innovation', prompt: 'Which planet in our solar system has the largest diameter?', options: ['Saturn', 'Earth', 'Jupiter', 'Neptune'], correctIndex: 2, explanation: 'Jupiter is the largest planet in the solar system.' },
    { topic: 'International Organizations', prompt: 'The headquarters of the African Development Bank (AfDB) is situated in ___.', options: ['Abidjan, Cote d’Ivoire', 'Nairobi, Kenya', 'Cairo, Egypt', 'Kampala, Uganda'], correctIndex: 0, explanation: 'The AfDB is headquartered in Abidjan, Cote d’Ivoire.' },
    { topic: 'Current Affairs & Governance', prompt: 'Which document is required alongside O’Level verification and JAMB registration to check Nigerian university admission offers?', options: ['JAMB CAPS portal profile', 'Driver’s license', 'Export manifest', 'Customs tariff receipt'], correctIndex: 0, explanation: 'Candidates accept or monitor admissions via JAMB CAPS.' },
    { topic: 'Nigerian Civic Institutions', prompt: 'How many Senatorial Districts exist in Nigeria’s National Assembly Senate?', options: ['72', '109', '360', '774'], correctIndex: 1, explanation: 'Three senators from each of 36 states plus one from the FCT total 109.' },
    { topic: 'African Integration & Economy', prompt: 'Which West African country uses the Cedi as its official currency?', options: ['Liberia', 'Ghana', 'The Gambia', 'Sierra Leone'], correctIndex: 1, explanation: 'The Ghanaian Cedi (GHS) is Ghana’s official currency.' },
  ],
  'Nigerian History': [
    { topic: 'Colonial Conquest & Amalgamation', prompt: 'In which year did Sir Frederick Lugard amalgamate the Northern and Southern Protectorates of Nigeria?', options: ['1900', '1914', '1922', '1946'], correctIndex: 1, explanation: 'The amalgamation of Northern and Southern Nigeria took effect on 1 January 1914.' },
    { topic: 'Pre-Colonial States & Empires', prompt: 'Which pre-colonial political title served as the council of seven kingmakers in the Old Oyo Empire?', options: ['Ogboni', 'Oyo Mesi', 'Are Ona Kakanfo', 'Etsu'], correctIndex: 1, explanation: 'The Oyo Mesi, led by the Bashorun, selected and checked the Alaafin.' },
    { topic: 'Pre-Colonial States & Empires', prompt: 'Who led the 1804 Sokoto Jihad that established the Sokoto Caliphate across Hausaland?', options: ['El-Kanemi', 'Usman dan Fodio', 'Queen Amina', 'Sultan Bello only'], correctIndex: 1, explanation: 'Shehu Usman dan Fodio launched the reform movement in Gobir in 1804.' },
    { topic: 'Pre-Colonial States & Empires', prompt: 'Bronze and terracotta sculptures excavated around Igbo-Ukwu, Ile-Ife, and Benin are famous early examples of ___.', options: ['European imports', 'sophisticated West African metallurgy and lost-wax casting', 'post-colonial concrete craft', 'colonial railway art'], correctIndex: 1, explanation: 'Ife, Benin, and Igbo-Ukwu excelled in lost-wax bronze and brass casting.' },
    { topic: 'Pre-Colonial States & Empires', prompt: 'Which ancient terracotta civilization flourished in central Nigeria between roughly 500 BC and AD 200?', options: ['Nok Culture', 'Songhai Dynasty', 'Axum Kingdom', 'Ashanti Confederation'], correctIndex: 0, explanation: 'The Nok Culture of Kaduna/Jos Plateau produced West Africa’s earliest known terracottas.' },
    { topic: 'Trans-Saharan & Atlantic Trade', prompt: 'During the 19th century, British naval patrols along West Africa sought to suppress slave trading in favour of ___ trade.', options: ['gunpowder-only', 'legitimate trade in palm oil and ivory', 'uranium mining', 'ambergris monopoly'], correctIndex: 1, explanation: 'Palm oil from the Niger Delta became central to legitimate commerce.' },
    { topic: 'Colonial Conquest & Amalgamation', prompt: 'Which Nigerian monarch resisted British penetration of Opobo before being deported to the West Indies in 1887?', options: ['King Jaja of Opobo', 'King Kosoko', 'Nana Olomu of Itsekiri', 'Oba Ovonramwen'], correctIndex: 0, explanation: 'King Jaja defended middleman trade rights before his arrest in 1887.' },
    { topic: 'Colonial Conquest & Amalgamation', prompt: 'The 1897 British Punitive Expedition targeted which historic southern Nigerian kingdom?', options: ['Benin Kingdom', 'Bornu Empire', 'Nupe Kingdom', 'Tiv Nation'], correctIndex: 0, explanation: 'British forces invaded Benin City in 1897 and exiled Oba Ovonramwen.' },
    { topic: 'Nationalism & Constitutional Growth', prompt: 'Who founded Nigeria’s first political party, the Nigerian National Democratic Party (NNDP), in 1923?', options: ['Herbert Macaulay', 'Chief Obafemi Awolowo', 'Sir Ahmadu Bello', 'Nnamdi Azikiwe'], correctIndex: 0, explanation: 'Herbert Macaulay established the NNDP following the 1922 Clifford elective principle.' },
    { topic: 'Nationalism & Constitutional Growth', prompt: 'The 1929 Aba Women’s War in southeastern Nigeria protested primarily against ___.', options: ['abolition of palm wine', 'warrant chief abuses and rumours of direct taxation on women', 'introduction of western universities', 'building of Lagos port'], correctIndex: 1, explanation: 'Igbo and Ibibio women resisted oppressive warrant chiefs and tax fears.' },
    { topic: 'Nationalism & Constitutional Growth', prompt: 'Which 1937 newspaper founded by Dr. Nnamdi Azikiwe sharpened anti-colonial nationalist consciousness?', options: ['Daily Sketch', 'West African Pilot', 'New Nigerian', 'Lagos Observer'], correctIndex: 1, explanation: 'The West African Pilot mobilized nationalist opinion across Nigeria.' },
    { topic: 'Nationalism & Constitutional Growth', prompt: 'Which Nigerian constitution formally introduced regional houses of assembly in the North, West, and East in 1946?', options: ['Clifford Constitution', 'Richards Constitution', 'Lyttelton Constitution', 'Independence Constitution'], correctIndex: 1, explanation: 'The 1946 Richards Constitution created three regional legislative councils.' },
    { topic: 'Post-Independence & Republics', prompt: 'Who served as Nigeria’s first and only Prime Minister between 1960 and January 1966?', options: ['Dr. Nnamdi Azikiwe', 'Sir Abubakar Tafawa Balewa', 'Chief Obafemi Awolowo', 'Maj. Gen. Aguiyi-Ironsi'], correctIndex: 1, explanation: 'Sir Abubakar Tafawa Balewa led the federal parliamentary cabinet.' },
    { topic: 'Post-Independence & Republics', prompt: 'Nigeria severed ties with the British Privy Council and became a Republic on ___.', options: ['1 October 1960', '1 October 1963', '27 May 1967', '1 October 1979'], correctIndex: 1, explanation: 'The 1963 Republican Constitution made Dr. Nnamdi Azikiwe ceremonial President.' },
    { topic: 'Post-Independence & Republics', prompt: 'Which region of Nigeria was the fourth region created constitutionally in August 1963?', options: ['Cross River Region', 'Mid-Western Region', 'Middle Belt Region', 'Lagos Region'], correctIndex: 1, explanation: 'The Mid-Western Region was carved out of the Western Region in 1963.' },
    { topic: 'Post-Independence & Republics', prompt: 'On 27 May 1967, the Gowon administration reorganized Nigeria’s four regions into ___ states.', options: ['7 states', '12 states', '19 states', '21 states'], correctIndex: 1, explanation: 'Gen. Yakubu Gowon created twelve states prior to the civil war.' },
    { topic: 'Post-Independence & Republics', prompt: 'The 19-state structure in Nigeria was introduced in February 1976 under the leadership of ___.', options: ['Gen. Murtala Muhammed', 'Chief Olusegun Obasanjo', 'Gen. Ibrahim Babangida', 'Gen. Muhammadu Buhari'], correctIndex: 0, explanation: 'Gen. Murtala Muhammed announced 19 states and Abuja as the new FCT.' },
    { topic: 'Post-Independence & Republics', prompt: 'Who was elected Executive President of Nigeria’s Second Republic under the 1979 Constitution?', options: ['Alhaji Shehu Shagari', 'Chief Moshood Abiola', 'Dr. Alex Ekwueme', 'Mallam Aminu Kano'], correctIndex: 0, explanation: 'Alhaji Shehu Shagari served as Second Republic President (1979–1983).' },
    { topic: 'Pre-Colonial States & Empires', prompt: 'The title of the traditional commander-in-chief of the Old Oyo cavalry sent to defend frontier towns was ___.', options: ['Are Ona Kakanfo', 'Balogun', 'Sarkin Yaki', 'Oba'], correctIndex: 0, explanation: 'The Are Ona Kakanfo commanded Oyo’s external military campaigns.' },
    { topic: 'Pre-Colonial States & Empires', prompt: 'Which female warrior-queen expanded the influence of Zazzau (Zaria) and fortified city walls in Hausaland?', options: ['Queen Moremi', 'Queen Amina of Zazzau', 'Queen Idia', 'Madam Tinubu'], correctIndex: 1, explanation: 'Queen Amina fortified Hausa trade towns with earthen walls (Ganuwar Amina).' },
    { topic: 'Nationalism & Constitutional Growth', prompt: 'Which nationalist moved the landmark "Independence in 1956" motion in the House of Representatives in 1953?', options: ['Chief Anthony Enahoro', 'Sir Tafawa Balewa', 'Chief Festus Okotie-Eboh', 'K.O. Mbadiwe'], correctIndex: 0, explanation: 'Chief Anthony Enahoro tabled the historic self-government motion in 1953.' },
    { topic: 'Colonial Conquest & Amalgamation', prompt: 'Lagos was formally annexed as a British Crown Colony in which year?', options: ['1851', '1861', '1885', '1900'], correctIndex: 1, explanation: 'The Treaty of Cession of 1861 made Lagos a British Crown Colony.' },
    { topic: 'Post-Independence & Republics', prompt: 'Nigeria’s Fourth Republic continuous democratic era commenced on ___.', options: ['12 June 1993', '29 May 1999', '1 October 1998', '29 May 2007'], correctIndex: 1, explanation: 'Democratic civilian governance returned on 29 May 1999.' },
    { topic: 'Pre-Colonial States & Empires', prompt: 'The Sayfawa Dynasty ruled which long-lasting empire around Lake Chad?', options: ['Kanem-Bornu Empire', 'Old Oyo Empire', 'Nupe Kingdom', 'Igala Kingdom'], correctIndex: 0, explanation: 'The Sayfawa dynasty governed Kanem-Bornu for nearly a millennium.' },
    { topic: 'Post-Independence & Republics', prompt: 'Festac ’77, hosted in Lagos in 1977, celebrated ___.', options: ['Commonwealth athletic games', 'Black and African Arts and Culture worldwide', 'European railway centenary', 'OPEC oil summit'], correctIndex: 1, explanation: 'FESTAC ’77 was the Second World Black and African Festival of Arts and Culture.' },
  ],
  'Use of English': [
    { topic: 'Lexis & Structure', prompt: 'Choose the option that best completes the gap: Neither the principal nor the tutors ___ aware of the rescheduled JAMB briefing.', options: ['was', 'were', 'is', 'has been'], correctIndex: 1, explanation: 'With "neither...nor", the verb agrees with the nearer plural subject "tutors".' },
    { topic: 'Oral English & Stress', prompt: 'Identify the word with primary stress on the FIRST syllable.', options: ['conTROL', 'EXport (noun)', 'reCORD (verb)', 'unDERstand'], correctIndex: 1, explanation: 'Two-syllable nouns like EXport carry primary stress on the first syllable.' },
    { topic: 'Oral English & Stress', prompt: 'Choose the word that has the same vowel sound as the underlined letters in "b[ea]rd".', options: ['heard', 'chair', 'near', 'pear'], correctIndex: 2, explanation: '"Beard" and "near" share the /ɪə/ diphthong.' },
    { topic: 'Concord & Tenses', prompt: 'By the time the invigilator arrives at 9:00 a.m., the candidates ___ seated for thirty minutes.', options: ['will be', 'will have been', 'are being', 'have been'], correctIndex: 1, explanation: 'Future perfect tense expresses an action completed before a future point.' },
    { topic: 'Comprehension & Registers', prompt: 'In banking register, an order instructing a bank to pay a fixed sum periodically to a recipient is a ___.', options: ['bank overdraft', 'standing order', 'bill of lading', 'promissory note'], correctIndex: 1, explanation: 'A standing order automates fixed recurring bank payments.' },
  ],
  Physics: [
    { topic: 'Mechanics & Motion', prompt: 'A machine has a velocity ratio of 5 and efficiency of 80%. Find its mechanical advantage.', options: ['3.0', '4.0', '5.0', '6.25'], correctIndex: 1, explanation: 'Efficiency = (MA / VR) × 100 => MA = 0.8 × 5 = 4.0.' },
    { topic: 'Gas Laws & Modern Physics', prompt: 'A fixed mass of gas occupies 400 cm³ at 300 K. At constant pressure, what volume does it occupy at 450 K?', options: ['267 cm³', '450 cm³', '600 cm³', '800 cm³'], correctIndex: 2, explanation: 'Charles’s law: V₂ = V₁(T₂/T₁) = 400 × (450/300) = 600 cm³.' },
  ],
  Chemistry: [
    { topic: 'Acids, Bases & Salts', prompt: 'Which salt causes temporary hardness in water?', options: ['Calcium tetraoxosulphate(VI)', 'Magnesium chloride', 'Calcium hydrogen trioxocarbonate(IV)', 'Sodium trioxonitrate(V)'], correctIndex: 2, explanation: 'Ca(HCO₃)₂ and Mg(HCO₃)₂ cause temporary hardness removable by boiling.' },
    { topic: 'Organic Chemistry', prompt: 'Esterification occurs when an alkanoic acid reacts with an alkanol in the presence of ___.', options: ['concentrated H₂SO₄', 'nickel catalyst', 'aqueous NaOH', 'bromine water'], correctIndex: 0, explanation: 'Concentrated H₂SO₄ acts as both catalyst and dehydrating agent.' },
  ],
  Biology: [
    { topic: 'Plant Physiology & Ecology', prompt: 'Which bacterium converts atmospheric nitrogen into nitrates inside legume root nodules?', options: ['Nitrosomonas', 'Rhizobium', 'Azotobacter', 'Pseudomonas'], correctIndex: 1, explanation: 'Rhizobium forms symbiotic nitrogen-fixing nodules in legumes.' },
    { topic: 'Circulation & Coordination', prompt: 'Which hormone lowers high blood glucose levels by promoting glycogen formation in the liver?', options: ['Adrenaline', 'Glucagon', 'Insulin', 'Thyroxine'], correctIndex: 2, explanation: 'Insulin secreted by islets of Langerhans lowers blood sugar.' },
  ],
  Mathematics: [
    { topic: 'Algebra & Quadratics', prompt: 'Find the sum and product of the roots of 2x² - 6x + 5 = 0.', options: ['Sum = 3, Product = 5/2', 'Sum = -3, Product = 5/2', 'Sum = 6, Product = 5', 'Sum = 3, Product = -5/2'], correctIndex: 0, explanation: 'Sum = -b/a = 6/2 = 3; Product = c/a = 5/2.' },
    { topic: 'Calculus & Rates', prompt: 'Evaluate ∫(4x³ + 2x) dx from x = 0 to x = 1.', options: ['1', '2', '3', '6'], correctIndex: 1, explanation: '[x⁴ + x²]₀¹ = 1 + 1 = 2.' },
  ],
  Government: [
    { topic: 'ECOWAS, AU & Foreign Policy', prompt: 'Where is the headquarters of the ECOWAS Commission located?', options: ['Accra, Ghana', 'Abuja, Nigeria', 'Dakar, Senegal', 'Lome, Togo'], correctIndex: 1, explanation: 'The ECOWAS Commission headquarters is in Abuja, Nigeria.' },
  ],
  'Literature in English': [
    { topic: 'Literary Appreciation', prompt: 'A novel written entirely through a series of letters between characters is termed ___.', options: ['picaresque', 'epistolary', 'pastoral', 'gothic'], correctIndex: 1, explanation: 'Epistolary fiction unfolds via letters or diary documents.' },
  ],
  CRS: [
    { topic: 'Prophets & Restoration', prompt: 'Which prophet is particularly renowned for emphasizing social justice and condemning oppression of the poor in Israel?', options: ['Amos', 'Jonah', 'Nahum', 'Obadiah'], correctIndex: 0, explanation: 'Amos denounced exploitation and urged justice to roll down like waters.' },
  ],
  IRS: [
    { topic: 'Aqidah & Pillars of Islam', prompt: 'How many daily obligatory prayers (Salat) are prescribed in the five pillars of Islam?', options: ['Three', 'Four', 'Five', 'Seven'], correctIndex: 2, explanation: 'Muslims observe five daily obligatory prayers: Fajr, Dhuhr, Asr, Maghrib, and Isha.' },
    { topic: 'Quranic Studies & Tafsir', prompt: 'Which Surah is known as the opening chapter of the Noble Qur’an?', options: ['Surah Al-Baqarah', 'Surah Al-Fatihah', 'Surah Al-Ikhlas', 'Surah Al-Nas'], correctIndex: 1, explanation: 'Surah Al-Fatihah ("The Opening") is the first chapter of the Qur’an.' },
  ],
  Economics: [
    { topic: 'Trade & Public Finance', prompt: 'Nigeria’s monetary policy interest rate (MPR) and open market operations are controlled by the ___.', options: ['SEC', 'Central Bank of Nigeria (CBN)', 'FIRS', 'NDIC'], correctIndex: 1, explanation: 'The CBN conducts monetary policy and regulates money supply.' },
  ],
  Commerce: [
    { topic: 'Trade, Aids & Warehousing', prompt: 'A bonded warehouse is primarily used to store ___.', options: ['perishable farm produce locally', 'dutiable imported goods pending customs duty payment', 'retail stationery', 'export raw cotton only'], correctIndex: 1, explanation: 'Importers store goods under customs bond until duties are cleared.' },
  ],
  Accounting: [
    { topic: 'Control Accounts & Bank Rec', prompt: 'Unpresented cheques in a Bank Reconciliation Statement arise when ___.', options: ['the bank charges interest without notice', 'cheques drawn and recorded in the cash book have not yet cleared the bank', 'customers transfer money online directly', 'standing orders bounce'], correctIndex: 1, explanation: 'Issued cheques deducted in cash book haven’t reached the bank statement yet.' },
  ],
  Geography: [
    { topic: 'Economic Geography & Nigeria', prompt: 'Which Nigerian port is located furthest inland along the Niger Delta / Warri estuary system?', options: ['Apapa Port', 'Warri Port', 'Port Harcourt', 'Onne Port'], correctIndex: 1, explanation: 'Warri Port lies along the Warri River inland channel of the western Niger Delta.' },
    { topic: 'Climatology & Vegetation', prompt: 'The seasonal dry, dusty northeast trade wind blowing across Nigeria between November and March is ___.', options: ['Monsoon wind', 'Harmattan', 'Chinook', 'Westerlies'], correctIndex: 1, explanation: 'Harmattan carries cool dry Saharan air across Nigeria in winter months.' },
  ],
};

function normalizePromptKey(prompt: string): string {
  return prompt
    .toLowerCase()
    .replace(/\[mock[^\]]*\]/gi, '')
    .replace(/[^a-z0-9]/g, '');
}

function getDeptForSubject(subj: string): DepartmentName {
  if (['Physics', 'Chemistry', 'Mathematics', 'Geography'].includes(subj)) return 'Science';
  if (['Literature in English', 'CRS', 'IRS', 'Economics', 'Government'].includes(subj)) return 'Art';
  if (['Commerce', 'Accounting', 'Marketing'].includes(subj)) return 'Commercial';
  if (subj === 'Biology') return 'Science';
  return 'General';
}

// Parametric / non-repeating syllabus generator for unfilled higher-mock slots
function buildParametricFallback(
  subject: string,
  mockNumber: number,
  slotIndex: number
): QuestionItem {
  const topics = SUBJECT_TOPICS_MAP[subject] || ['Core Syllabus'];
  const topic = topics[(slotIndex + mockNumber) % topics.length];
  const slug = subject.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const id = `qb_${slug}_m${mockNumber}_q${slotIndex}`;
  const dept = getDeptForSubject(subject);

  if (subject === 'Mathematics') {
    const a = 2 + ((mockNumber + slotIndex) % 7);
    const b = 3 + ((mockNumber * 2 + slotIndex) % 9);
    const variant = (mockNumber + slotIndex) % 5;
    if (variant === 0) {
      const target = a * b + a;
      const ans = target / a;
      return {
        id, subject, department: 'Science', topic: 'Algebra & Quadratics', examType: 'JAMB', year: 2026, mockNumber,
        prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] Solve for x: ${a}x - ${a} = ${target - a}.`,
        options: [`x = ${ans}`, `x = ${ans + 2}`, `x = ${ans - 1}`, `x = ${a + b}`],
        correctIndex: 0,
        explanation: `${a}x = ${target}, so x = ${ans}.`,
      };
    }
    if (variant === 1) {
      const nSides = 5 + ((mockNumber + slotIndex) % 7);
      const sumAngles = (nSides - 2) * 180;
      return {
        id, subject, department: 'Science', topic: 'Geometry & Mensuration', examType: 'JAMB', year: 2026, mockNumber,
        prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] What is the sum of interior angles of a polygon with ${nSides} sides?`,
        options: [`${sumAngles - 180}°`, `${sumAngles}°`, `${sumAngles + 180}°`, `${nSides * 180}°`],
        correctIndex: 1,
        explanation: `Sum = (n - 2) × 180° = ${sumAngles}°.`,
      };
    }
    if (variant === 2) {
      const k = 2 + (mockNumber % 6);
      const p = 2 + (slotIndex % 4);
      const derivCoeff = k * p;
      return {
        id, subject, department: 'Science', topic: 'Calculus & Rates', examType: 'JAMB', year: 2026, mockNumber,
        prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] Find dy/dx if y = ${k}x^${p} + ${b}x.`,
        options: [
          `${derivCoeff}x^${p - 1} + ${b}`,
          `${k}x^${p - 1} + ${b}`,
          `${derivCoeff}x^${p} + ${b}`,
          `${derivCoeff}x^${p - 1}`,
        ],
        correctIndex: 0,
        explanation: `Power rule gives ${k}·${p}x^(${p}-1) + ${b}.`,
      };
    }
    if (variant === 3) {
      const x1 = a * 2 + mockNumber;
      const x2 = x1 + 4;
      const x3 = x1 + 8;
      const mean = (x1 + x2 + x3) / 3;
      return {
        id, subject, department: 'Science', topic: 'Probability & Statistics', examType: 'JAMB', year: 2026, mockNumber,
        prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] Calculate the arithmetic mean of ${x1}, ${x2}, and ${x3}.`,
        options: [`${mean - 2}`, `${mean}`, `${mean + 2}`, `${mean + 4}`],
        correctIndex: 1,
        explanation: `Mean = (${x1}+${x2}+${x3})/3 = ${mean}.`,
      };
    }
    const baseNum = 10 + mockNumber * 2 + slotIndex;
    const bin = baseNum.toString(2);
    return {
      id, subject, department: 'Science', topic: 'Number Bases & Indices', examType: 'JAMB', year: 2026, mockNumber,
      prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] Convert the decimal number ${baseNum}₁₀ to binary (base 2).`,
      options: [`${bin}₂`, `${(baseNum + 1).toString(2)}₂`, `${(baseNum - 1).toString(2)}₂`, `${(baseNum + 2).toString(2)}₂`],
      correctIndex: 0,
      explanation: `${baseNum} divided successively by 2 yields ${bin}₂.`,
    };
  }

  if (subject === 'Physics') {
    const v = (mockNumber + slotIndex) % 4;
    if (v === 0) {
      const u = 3 + (mockNumber % 8);
      const a = 2 + (slotIndex % 4);
      const t = 2 + ((mockNumber + slotIndex) % 6);
      const finalV = u + a * t;
      return {
        id, subject, department: 'Science', topic: 'Mechanics & Motion', examType: 'JAMB', year: 2026, mockNumber,
        prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] A particle moving at ${u} m/s accelerates uniformly at ${a} m/s² for ${t} s. Calculate its final velocity.`,
        options: [`${finalV - 2} m/s`, `${finalV} m/s`, `${finalV + 4} m/s`, `${u * t} m/s`],
        correctIndex: 1,
        explanation: `v = u + at = ${u} + (${a} × ${t}) = ${finalV} m/s.`,
      };
    }
    if (v === 1) {
      const freq = 10 + mockNumber + slotIndex * 2;
      const wl = 2 + (slotIndex % 5);
      const speed = freq * wl;
      return {
        id, subject, department: 'Science', topic: 'Waves & Optics', examType: 'JAMB', year: 2026, mockNumber,
        prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] A wave of frequency ${freq} Hz has a wavelength of ${wl} m. What is its wave velocity?`,
        options: [`${speed} m/s`, `${speed + freq} m/s`, `${Math.round(freq / wl)} m/s`, `${speed - wl} m/s`],
        correctIndex: 0,
        explanation: `v = fλ = ${freq} × ${wl} = ${speed} m/s.`,
      };
    }
    if (v === 2) {
      const i = 2 + ((mockNumber + slotIndex) % 7);
      const r = 4 + ((slotIndex + mockNumber * 2) % 9);
      const volt = i * r;
      return {
        id, subject, department: 'Science', topic: 'Electricity & Magnetism', examType: 'JAMB', year: 2026, mockNumber,
        prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] Calculate the potential difference across a ${r} Ω resistor carrying a steady current of ${i} A.`,
        options: [`${(r / i).toFixed(1)} V`, `${i + r} V`, `${volt} V`, `${volt * 2} V`],
        correctIndex: 2,
        explanation: `Ohm’s law: V = IR = ${i} × ${r} = ${volt} V.`,
      };
    }
    const mass = 2 + (mockNumber % 5);
    const vel = 4 + ((slotIndex + mockNumber) % 6);
    const ke = 0.5 * mass * vel * vel;
    return {
      id, subject, department: 'Science', topic: 'Thermal Physics', examType: 'JAMB', year: 2026, mockNumber,
      prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] Find the kinetic energy of a ${mass} kg trolley moving at ${vel} m/s.`,
      options: [`${ke / 2} J`, `${ke} J`, `${ke * 2} J`, `${mass * vel} J`],
      correctIndex: 1,
      explanation: `KE = ½mv² = 0.5 × ${mass} × ${vel}² = ${ke} J.`,
    };
  }

  if (subject === 'Chemistry') {
    const v = (mockNumber + slotIndex) % 2;
    if (v === 0) {
      const moles = 1 + ((mockNumber * 2 + slotIndex) % 9);
      const mm = 40;
      const mass = moles * mm;
      return {
        id, subject, department: 'Science', topic: 'Stoichiometry & Gas Laws', examType: 'JAMB', year: 2026, mockNumber,
        prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] Calculate the mass of ${moles} mole(s) of NaOH. (Na=23, O=16, H=1)`,
        options: [`${mass} g`, `${mass + 20} g`, `${mass / 2} g`, `${moles * 23} g`],
        correctIndex: 0,
        explanation: `Molar mass of NaOH = 40 g/mol; mass = ${moles} × 40 = ${mass} g.`,
      };
    }
    const vol = 200 + mockNumber * 15 + slotIndex * 10;
    const p1 = 2;
    const v2 = vol / 2;
    return {
      id, subject, department: 'Science', topic: 'Stoichiometry & Gas Laws', examType: 'JAMB', year: 2026, mockNumber,
      prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] By Boyle’s law at constant temperature, ${vol} cm³ of a gas at ${p1} atm is compressed to 4 atm. Find the new volume.`,
      options: [`${v2} cm³`, `${vol} cm³`, `${vol * 2} cm³`, `${v2 + 50} cm³`],
      correctIndex: 0,
      explanation: `P₁V₁ = P₂V₂ => V₂ = (${p1} × ${vol}) / 4 = ${v2} cm³.`,
    };
  }

  if (subject === 'Accounting') {
    const cost = 200000 + mockNumber * 12000 + slotIndex * 5000;
    const scrap = 20000 + slotIndex * 4000;
    const life = 4 + (mockNumber % 3);
    const dep = Math.round((cost - scrap) / life);
    return {
      id, subject, department: 'Commercial', topic: 'Depreciation & Adjustments', examType: 'JAMB', year: 2026, mockNumber,
      prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] Equipment costing ₦${cost.toLocaleString()} has an estimated residual value of ₦${scrap.toLocaleString()} over ${life} years. Compute annual straight-line depreciation.`,
      options: [`₦${dep.toLocaleString()}`, `₦${Math.round(cost / life).toLocaleString()}`, `₦${(dep + 5000).toLocaleString()}`, `₦${scrap.toLocaleString()}`],
      correctIndex: 0,
      explanation: `Annual Depreciation = (Cost - Scrap) / Life = ₦${dep.toLocaleString()}.`,
    };
  }

  if (subject === 'Economics') {
    const fc = 2000 + mockNumber * 250;
    const vc = 1200 + slotIndex * 350;
    const tc = fc + vc;
    return {
      id, subject, department: 'Art', topic: 'Production & Cost Curves', examType: 'JAMB', year: 2026, mockNumber,
      prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] A firm incurs Total Fixed Cost of ₦${fc.toLocaleString()} and Total Variable Cost of ₦${vc.toLocaleString()}. Find its Total Cost.`,
      options: [`₦${(fc - vc).toLocaleString()}`, `₦${tc.toLocaleString()}`, `₦${(tc + 500).toLocaleString()}`, `₦${(vc * 2).toLocaleString()}`],
      correctIndex: 1,
      explanation: `TC = TFC + TVC = ₦${tc.toLocaleString()}.`,
    };
  }

  if (subject === 'Marketing') {
    const cost = 1500 + mockNumber * 100 + slotIndex * 50;
    const markupPct = 20 + ((mockNumber + slotIndex) % 4) * 5;
    const sellPrice = Math.round(cost * (1 + markupPct / 100));
    return {
      id, subject, department: 'Commercial', topic: 'Branding, Packaging & Pricing', examType: 'JAMB', year: 2026, mockNumber,
      prompt: `[Mock ${mockNumber} · Q${slotIndex + 1}] Under cost-plus pricing, a product costs ₦${cost.toLocaleString()} to make and carries a ${markupPct}% markup. What is its selling price?`,
      options: [`₦${sellPrice.toLocaleString()}`, `₦${(cost + markupPct * 10).toLocaleString()}`, `₦${(sellPrice + 250).toLocaleString()}`, `₦${(cost - 100).toLocaleString()}`],
      correctIndex: 0,
      explanation: `Selling price = ₦${cost.toLocaleString()} × (1 + ${markupPct}/100) = ₦${sellPrice.toLocaleString()}.`,
    };
  }

  const pool = CURATED_POOLS[subject] || CURATED_POOLS['Use of English'];
  const baseFact = pool[(mockNumber * 5 + slotIndex) % pool.length];
  return {
    id,
    subject,
    department: dept,
    topic: topic || baseFact.topic,
    examType: 'JAMB',
    year: 2026,
    mockNumber,
    prompt: `[Mock ${mockNumber} · Series ${slotIndex + 1}] ${baseFact.prompt}`,
    options: [...baseFact.options],
    correctIndex: baseFact.correctIndex,
    explanation: baseFact.explanation,
  };
}

let cachedFullBank: QuestionItem[] | null = null;

export function getCompleteQuestionBank(): QuestionItem[] {
  if (cachedFullBank) return cachedFullBank;

  // Step 1: Gather and deduplicate every real extracted + curated question globally by normalized prompt
  const seenPrompts = new Set<string>();
  const groupedBySubject: Record<string, QuestionItem[]> = {};

  const pushUnique = (item: QuestionItem) => {
    const canonicalSubject =
      item.subject === 'Financial Accounting' ? 'Accounting' : item.subject;
    const key = normalizePromptKey(item.prompt);
    if (!key || seenPrompts.has(key)) return;
    seenPrompts.add(key);
    if (!groupedBySubject[canonicalSubject]) {
      groupedBySubject[canonicalSubject] = [];
    }
    groupedBySubject[canonicalSubject].push({
      ...item,
      subject: canonicalSubject,
      department: item.department || getDeptForSubject(canonicalSubject),
    });
  };

  for (const q of MERGED_QUESTION_BANK) {
    pushUnique(q);
  }

  for (const [subj, facts] of Object.entries(CURATED_POOLS)) {
    facts.forEach((f, idx) => {
      pushUnique({
        id: `cur_${subj.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${idx + 1}`,
        subject: subj,
        department: getDeptForSubject(subj),
        topic: f.topic,
        examType: 'JAMB',
        year: 2026,
        prompt: f.prompt,
        options: [...f.options],
        correctIndex: f.correctIndex,
        explanation: f.explanation,
      });
    });
  }

  // Step 2: Partition all unique questions strictly across Mocks 1..25 without repeating any question across mocks
  const items: QuestionItem[] = [];
  for (const subject of ALL_JAMB_SUBJECTS) {
    const realPool = groupedBySubject[subject] || [];
    const perMockTarget = subject === 'Use of English' ? 10 : 5;
    let cursor = 0;

    for (let mockNum = 1; mockNum <= 25; mockNum++) {
      for (let slot = 0; slot < perMockTarget; slot++) {
        if (cursor < realPool.length) {
          const picked = realPool[cursor++];
          items.push({
            ...picked,
            mockNumber: mockNum,
          });
        } else {
          const gen = buildParametricFallback(subject, mockNum, slot);
          const gKey = normalizePromptKey(gen.prompt);
          seenPrompts.add(gKey);
          items.push(gen);
        }
      }
    }

    // Any overflow real questions (e.g. from Use of English 638, Government 271, Lit 222, CRS 222)
    // remain available in fullBank without mockNumber collision for Topic Practice mode!
    while (cursor < realPool.length) {
      items.push(realPool[cursor++]);
    }
  }

  cachedFullBank = items;
  return cachedFullBank;
}

export function getMockQuestionsForAttempt(
  department: DepartmentName,
  mockNumber: number,
  firestoreQuestions: QuestionItem[] = [],
  selectedSubjects?: string[]
): QuestionItem[] {
  const safeMock = Math.max(1, Math.min(25, mockNumber));
  const allowedSubjects = DEPT_SUBJECTS_LOOKUP[department] || DEPT_SUBJECTS_LOOKUP.General;

  let subjects: string[];
  if (department === 'General') {
    subjects = DEPT_SUBJECTS_LOOKUP.General;
  } else if (selectedSubjects && selectedSubjects.length > 0) {
    const cleaned = selectedSubjects.filter(
      (s) => s !== 'Use of English' && allowedSubjects.includes(s)
    );
    subjects = ['Use of English', ...cleaned.slice(0, 3)];
  } else {
    subjects = ['Use of English', ...allowedSubjects.filter((s) => s !== 'Use of English').slice(0, 3)];
  }

  const fullBank = getCompleteQuestionBank();
  const usedInThisAttempt = new Set<string>();
  const selected: QuestionItem[] = [];

  for (const subj of subjects) {
    const perSubjLimit =
      department === 'General'
        ? subj === 'Use of English'
          ? 10
          : subj === 'General Knowledge'
          ? 8
          : 7
        : subj === 'Use of English'
        ? 10
        : 5;

    const matchesSubj = (qSubj: string) =>
      qSubj === subj || (subj === 'Accounting' && qSubj === 'Financial Accounting');

    const builtIn = fullBank.filter(
      (q) => matchesSubj(q.subject) && q.mockNumber === safeMock
    );
    const overflowPool = fullBank.filter(
      (q) => matchesSubj(q.subject) && !q.mockNumber
    );
    const tutorMatch = firestoreQuestions.filter(
      (q) => matchesSubj(q.subject) && (!q.mockNumber || q.mockNumber === safeMock)
    );

    const bucket: QuestionItem[] = [];
    // Include at most 1 tutor-uploaded question slice specific to safeMock first
    if (tutorMatch.length > 0 && safeMock - 1 < tutorMatch.length) {
      const tq = tutorMatch[safeMock - 1];
      const tk = normalizePromptKey(tq.prompt);
      if (tk && !usedInThisAttempt.has(tk)) {
        usedInThisAttempt.add(tk);
        bucket.push({ ...tq, subject: subj });
      }
    }

    for (const candidate of [...builtIn, ...overflowPool]) {
      if (bucket.length >= perSubjLimit) break;
      const ck = normalizePromptKey(candidate.prompt);
      if (!ck || usedInThisAttempt.has(ck)) continue;
      usedInThisAttempt.add(ck);
      bucket.push(candidate);
    }

    selected.push(...bucket);
  }

  return selected;
}

export function getPracticeQuestions(options: {
  subject?: string;
  topic?: string;
  firestoreQuestions?: QuestionItem[];
}): QuestionItem[] {
  const { subject, topic, firestoreQuestions = [] } = options;
  const bank = getCompleteQuestionBank();
  const seen = new Set<string>();
  const combined: QuestionItem[] = [];

  for (const q of [...firestoreQuestions, ...bank]) {
    const canonicalSubj =
      q.subject === 'Financial Accounting' ? 'Accounting' : q.subject;
    const key = normalizePromptKey(q.prompt);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    combined.push({ ...q, subject: canonicalSubj });
  }

  return combined.filter((q) => {
    if (subject && subject !== 'ALL' && q.subject !== subject) return false;
    if (topic && topic !== 'ALL' && q.topic && q.topic !== topic) return false;
    return true;
  });
}
