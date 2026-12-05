import heroCampusImg from '../assets/images/hero_campus_lagos_1794772948784.jpg';
import gadgetsImg from '../assets/images/store_gadgets_laptops_1794772947811.jpg';
import hostelImg from '../assets/images/hostel_student_suite_1794772950072.jpg';
import innovationLabImg from '../assets/images/innovation_lab_students_1794772949259.jpg';
import cbtCenterImg from '../assets/images/cbt_mock_center_1794772950633.jpg';

import type {
  DepartmentName,
  GlobalConfig,
  HostelItem,
  KnowledgeBaseItem,
  MaterialItem,
  NewsBriefingItem,
  ProductItem,
  QuestionItem,
  SiflProject,
  SiflService,
  VirtualClass,
} from '../types/sifl';

export const SIFL_ASSETS = {
  heroCampusImg,
  gadgetsImg,
  hostelImg,
  innovationLabImg,
  cbtCenterImg,
  brandPoster: '/assets/aistudio/IMG-20260926-WA0058_9878ba3d.jpg',
  cbtPreview: '/assets/aistudio/20261026161121_60423731.jpg',
};

export const DEPARTMENTS_CONFIG: Array<{
  id: DepartmentName;
  name: string;
  code: string;
  subjects: string[];
  leadExecutive: string;
  summary: string;
}> = [
  {
    id: 'Art',
    name: 'Arts & Humanities',
    code: 'ART',
    subjects: ['Use of English', 'Government', 'Literature in English', 'CRS', 'IRS', 'Economics', 'Biology', 'Marketing'],
    leadExecutive: 'Babajide Kingsley (Emkay)',
    summary: 'Focused coaching for Law, Mass Communication, International Relations, and Arts.',
  },
  {
    id: 'Commercial',
    name: 'Commercial & Management',
    code: 'COM',
    subjects: ['Use of English', 'Government', 'Commerce', 'Accounting', 'Marketing', 'Biology'],
    leadExecutive: 'Jubreel Hassan (Senator)',
    summary: 'Structured mastery for Accounting, Banking & Finance, Business Admin, and Commerce.',
  },
  {
    id: 'Science',
    name: 'Science & Engineering',
    code: 'SCI',
    subjects: ['Use of English', 'Physics', 'Mathematics', 'Biology', 'Chemistry', 'Geography'],
    leadExecutive: 'Jubreel Hussein (Senator) & Odufuwa Qudus (Oladips)',
    summary: 'Core STEM preparation for Medicine, Engineering, Pharmacy, and Physical Sciences.',
  },
  {
    id: 'General',
    name: 'General Class (Universal)',
    code: 'GEN',
    subjects: ['Use of English', 'General Knowledge', 'Nigerian History', 'Civic Education'],
    leadExecutive: 'SIFL Senate Academic Board',
    summary: 'Universal class for every SIFL scholar covering Use of English, General Knowledge, Nigerian History, and Civic Education.',
  },
];

export const EXECUTIVES_LIST = [
  {
    name: 'Babajide Kingsley (Emkay)',
    role: 'Head of Arts',
    qualification: 'Founder & Lead Admission Strategist, SIFL',
    department: 'Arts · JAMB, Post-UTME & University Information Desk',
    phone: '07012385438',
    secondaryPhone: '08169194039',
    whatsapp: '2348169194039',
    email: 'kingsleydeesilver@gmail.com',
    specialty:
      'Balanced across all departments. All JAMB, Post-UTME, and general university information are anchored on his call (07012385438) & WhatsApp (08169194039) lines. Open for student mentorship.',
  },
  {
    name: 'Jubreel Hussein (Senator)',
    role: 'Executive Director, Science',
    qualification: 'BSc Industrial Chemistry',
    department: 'Science Department',
    phone: '07082475806',
    whatsapp: '2347082475806',
    specialty:
      'In charge of UNILAG admissions & tutorials, student housing/hostels, university tutorials, and student laptops & gadgets. Open for mentorship.',
  },
  {
    name: 'Jubreel Hassan (Senator)',
    role: 'Executive Director, Commercial',
    qualification: 'BSc Economics',
    department: 'Commercial Department',
    phone: '07081536128',
    whatsapp: '2347081536128',
    specialty:
      'In charge of UNILAG admissions & tutorials, student housing/hostels, university tutorials, and student laptops & gadgets. Open for mentorship.',
  },
  {
    name: 'Odufuwa Qudus (Oladips)',
    role: 'Technical Lead, Science',
    qualification: 'BSc Mechanical Engineering',
    department: 'Science Department',
    phone: '09160788142',
    whatsapp: '2349160788142',
    specialty:
      'In charge of graphics, branding, logos, educational reforms, and one-on-one conversations on academics & mentorship.',
  },
];

export const PARTNER_INSTITUTIONS = [
  {
    code: 'UNILAG',
    fullName: 'University of Lagos',
    location: 'Akoka, Yaba · Lagos',
    utmeBenchmark: '200+ UTME Baseline',
    formula: '50% UTME + 30% Post-UTME + 20% O’Level',
    highlights: 'Medicine, Law, Computer Science, Engineering, Accounting',
    accent: '#F59E0B',
  },
  {
    code: 'LASU',
    fullName: 'Lagos State University',
    location: 'Ojo · Lagos State',
    utmeBenchmark: '195+ UTME Baseline',
    formula: '50% UTME + 50% O’Level Point Screening',
    highlights: 'Law, Medicine, Mass Communication, Computer Science, Nursing',
    accent: '#38BDF8',
  },
  {
    code: 'YABATECH',
    fullName: 'Yaba College of Technology',
    location: 'Yaba · Lagos',
    utmeBenchmark: '150+ ND Baseline',
    formula: 'UTME Score + Post-UTME Screening + 5 O’Level Credits',
    highlights: 'Mechanical/Civil Eng, Architecture, Art & Design, Business Admin',
    accent: '#34D399',
  },
  {
    code: 'OOU',
    fullName: 'Olabisi Onabanjo University',
    location: 'Ago-Iwoye · Ogun State',
    utmeBenchmark: '160–180+ UTME Baseline',
    formula: 'UTME + Post-UTME CBT + O’Level Verification',
    highlights: 'Law, Pharmacy, Medicine, Economics, Agricultural Sciences',
    accent: '#A78BFA',
  },
];

export const DEFAULT_CONFIG: GlobalConfig = {
  isMockEnabled: true,
  announcement: '2026/2027 Free JAMB CBT & Admission Registration Now Open — Calls: 07012385438 · WhatsApp: 08169194039 for Department Access Codes.',
  heroHeadline: 'Admission Strategy, Campus Tech & Free JAMB CBT Portal.',
  heroSubheadline:
    'Senators Integrated Firm Limited (SIFL) guides Nigerian scholars into UNILAG, LASU, YABATECH, and OOU with 25 sequential CBT mocks, verified hostels, affordable laptops, and hands-on mentorship.',
  aboutSummary:
    'Founded on academic discipline and practical technology, SIFL bridges secondary school preparation and university life—combining free high-impact JAMB/Post-UTME coaching with verified campus accommodation, student hardware, and admission clearance support.',
};

export const SEED_SERVICES: SiflService[] = [
  {
    id: 'srv-01',
    order: 1,
    category: 'Admissions',
    title: '01. Admission Guidance (UNILAG, LASU, YABATECH, OOU)',
    summary: 'Strategic course selection, aggregate calculation, JAMB CAPS tracking, and Post-UTME screening preparation.',
  },
  {
    id: 'srv-02',
    order: 2,
    category: 'Commerce',
    title: '02. Laptop & Mobile Gadgets Sales',
    summary: 'Tested student laptops and smartphones at affordable Naira pricing with instant WhatsApp order reservation.',
  },
  {
    id: 'srv-03',
    order: 3,
    category: 'Housing',
    title: '03. Hostel Booking & Management',
    summary: 'Inspected, secure off-campus student suites near Akoka, Yaba, Ojo, and Ago-Iwoye with transparent annual rates.',
  },
  {
    id: 'srv-04',
    order: 4,
    category: 'Academics',
    title: '04. On-Campus & Out-Campus Tutorials',
    summary: 'Live physical study centres and structured virtual classes led by BSc-qualified departmental executives.',
  },
  {
    id: 'srv-05',
    order: 5,
    category: 'CBT Prep',
    title: '05. Daily Topic-Based Examination Practice',
    summary: '5-question daily drills across all subjects and syllabus topics refreshing every midnight (12:00 AM).',
  },
  {
    id: 'srv-06',
    order: 6,
    category: 'Assessment',
    title: '06. 25 Sequential Non-Repeating Mock Exams',
    summary: 'Progressive JAMB CBT mock track (Mock 1 through Mock 25) with zero repeated questions, performance targets, and official certificates.',
  },
  {
    id: 'srv-07',
    order: 7,
    category: 'Documentation',
    title: '07. Admission Documents Plug',
    summary: 'Verified assistance with O’Level result upload, Birth Certificate, Local Government ID, and clearance dossiers.',
  },
  {
    id: 'srv-08',
    order: 8,
    category: 'Briefings',
    title: '08. Mentorship, JAMB Briefings & Academic Reforms',
    summary: 'One-on-one academic counselling, Federal Ministry of Education updates, WAEC syllabus changes, and institutional admission bulletins.',
  },
];

export const SEED_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-hp-840',
    name: 'HP EliteBook 840 G6 (UK Used, Grade A)',
    category: 'Laptops',
    priceNaira: 345000,
    specs: 'Core i5 8th Gen · 16GB RAM · 256GB NVMe SSD · Backlit Keyboard · 14" FHD',
    imageUrl: gadgetsImg,
    inStock: true,
  },
  {
    id: 'prod-dell-7400',
    name: 'Dell Latitude 7400 Carbon Edition',
    category: 'Laptops',
    priceNaira: 365000,
    specs: 'Core i7 8th Gen · 16GB RAM · 512GB SSD · Long Battery Life for Campus',
    imageUrl: gadgetsImg,
    inStock: true,
  },
  {
    id: 'prod-macbook-air',
    name: 'Apple MacBook Air M1 (2020, 256GB)',
    category: 'Laptops',
    priceNaira: 780000,
    specs: 'Apple M1 8-Core · 8GB Unified Memory · 256GB SSD · Retina Display',
    imageUrl: gadgetsImg,
    inStock: true,
  },
  {
    id: 'prod-iphone-13',
    name: 'iPhone 13 (128GB, Factory Unlocked)',
    category: 'Smartphones',
    priceNaira: 540000,
    specs: '128GB Storage · 90%+ Battery Health · Face ID & TrueTone Verified',
    imageUrl: gadgetsImg,
    inStock: true,
  },
  {
    id: 'prod-samsung-s22',
    name: 'Samsung Galaxy S22 5G (256GB)',
    category: 'Smartphones',
    priceNaira: 430000,
    specs: 'Snapdragon 8 Gen 1 · 8GB RAM · 256GB · AMOLED 120Hz Display',
    imageUrl: gadgetsImg,
    inStock: true,
  },
  {
    id: 'prod-redmi-note13',
    name: 'Xiaomi Redmi Note 13 (Brand New)',
    category: 'Smartphones',
    priceNaira: 245000,
    specs: '8GB RAM · 256GB Storage · 5000mAh Fast Charge · Ideal for JAMB & Notes',
    imageUrl: gadgetsImg,
    inStock: true,
  },
];

export const SEED_HOSTELS: HostelItem[] = [
  {
    id: 'hos-akoka-senate',
    name: 'Senate Scholars Executive Lodge — Akoka',
    campus: 'UNILAG / YABATECH',
    pricePerYearNaira: 450000,
    roomType: 'Self-Contain Studio (1-Man Room)',
    amenities: '24/7 Borehole · Backup Solar Inverter · Study Desk · 6 mins to UNILAG Gate',
    imageUrl: hostelImg,
    available: true,
  },
  {
    id: 'hos-yaba-tech',
    name: 'Yaba Academic Annex — Herbert Macaulay Way',
    campus: 'YABATECH / UNILAG',
    pricePerYearNaira: 320000,
    roomType: '2-Man En-Suite Room',
    amenities: 'Tiled Floor · Wardrobe · Gated Security · Easy BRT & Campus Shuttle Access',
    imageUrl: hostelImg,
    available: true,
  },
  {
    id: 'hos-lasu-ojo',
    name: 'Ojo Citadel Student Suites — PPL / Iba',
    campus: 'LASU',
    pricePerYearNaira: 280000,
    roomType: 'Self-Contain Room',
    amenities: 'Steady Water · Prepaid Meter · Reading Lounge · 8 mins to LASU Main Gate',
    imageUrl: hostelImg,
    available: true,
  },
  {
    id: 'hos-oou-ago',
    name: 'Ago-Iwoye Senators Villa — Mini Campus Road',
    campus: 'OOU',
    pricePerYearNaira: 240000,
    roomType: 'Executive Single Room',
    amenities: 'Fenced Compound · Security Guard · Study Desk & Bedframe Included',
    imageUrl: hostelImg,
    available: true,
  },
];

export const SEED_NEWS_BRIEFINGS: NewsBriefingItem[] = [
  {
    id: 'news-jamb-policy-2027',
    category: 'jamb_meeting',
    title: 'Upcoming JAMB Policy Meeting & 2027 Admission Cut-Off Directives',
    summary:
      'SIFL Admissions Desk tracks official JAMB National Policy Meeting resolutions on minimum UTME cut-off marks, CAPS marketplace alerts, and Profile Code generation timelines.',
    institution: 'JAMB HQ · Bwari, Abuja',
    eventDate: 'Upcoming Policy Cycle · 2027 Session',
    publishedBy: 'SIFL Admissions Desk',
  },
  {
    id: 'news-inst-unilag-lasu',
    category: 'institution_news',
    title: 'UNILAG, LASU, YABATECH & OOU Post-UTME Screening Bulletins',
    summary:
      'Verified updates on faculty-level O’Level subject combinations, screening portal opening dates, change-of-institution windows, and Akoka/Ojo campus hostel clearance.',
    institution: 'UNILAG · LASU · YABATECH · OOU',
    eventDate: 'Active Admission Watch',
    publishedBy: 'SIFL Institutional Desk',
  },
  {
    id: 'news-waec-syllabus-2027',
    category: 'waec_syllabus',
    title: 'WAEC SSCE Syllabus Focus Areas & Recommended Literature Texts',
    summary:
      'Updated breakdown of practical laboratory requirements in Chemistry & Physics, compulsory English oral drills, and harmonized African/Non-African Literature texts.',
    institution: 'WAEC Nigeria',
    eventDate: '2026/2027 Academic Syllabus',
    publishedBy: 'SIFL Curriculum Board',
  },
  {
    id: 'news-fg-education-reform',
    category: 'fg_education_news',
    title: 'Federal Ministry of Education Reforms, NELFUND Student Loan & CBT Standards',
    summary:
      'Key highlights on Federal Government tertiary funding, NELFUND tuition/upkeep loan verification for admitted scholars, and accredited CBT centre regulations.',
    institution: 'Federal Ministry of Education',
    eventDate: 'National Education Bulletin',
    publishedBy: 'SIFL Policy Briefings',
  },
];

export const SEED_PROJECTS: SiflProject[] = [];

export const SEED_VIRTUAL_CLASSES: VirtualClass[] = [
  {
    id: 'vc-sci-01',
    title: 'Electrochemistry & Stoichiometry Drill',
    department: 'Science',
    subject: 'Chemistry',
    tutorName: 'Jubreel Hussein (Senator)',
    meetingUrl: 'https://meet.google.com',
    scheduledFor: 'Mondays & Thursdays · 5:00 PM WAT',
  },
  {
    id: 'vc-sci-02',
    title: 'Mechanics, Vectors & Projectile Motion',
    department: 'Science',
    subject: 'Physics',
    tutorName: 'Odufuwa Qudus (Oladips)',
    meetingUrl: 'https://meet.google.com',
    scheduledFor: 'Tuesdays & Fridays · 6:00 PM WAT',
  },
  {
    id: 'vc-com-01',
    title: 'Demand Elasticity & National Income Accounting',
    department: 'Commercial',
    subject: 'Economics',
    tutorName: 'Jubreel Hassan (Senator)',
    meetingUrl: 'https://meet.google.com',
    scheduledFor: 'Wednesdays · 5:30 PM WAT',
  },
  {
    id: 'vc-art-01',
    title: 'Constitutional Development & Lexis/Structure',
    department: 'Art',
    subject: 'Government',
    tutorName: 'Babajide Kingsley (Emkay)',
    meetingUrl: 'https://meet.google.com',
    scheduledFor: 'Saturdays · 10:00 AM WAT',
  },
];

export const SEED_MATERIALS: MaterialItem[] = [
  {
    id: 'mat-lekki-01',
    title: 'JAMB Use of English Text: The Lekki Headmaster — Themes, Plot & CBT Questions',
    department: 'General',
    subject: 'Use of English',
    fileUrl: 'https://ibass.jamb.gov.ng/',
    description:
      'Chapter-by-chapter plot breakdown, character index, and likely UTME questions on Kabir Alabi Garba’s prescribed novel.',
  },
  {
    id: 'mat-eng-01',
    title: 'JAMB Use of English: Concord, Oral Vowels & Comprehension Compendium',
    department: 'General',
    subject: 'Use of English',
    fileUrl: 'https://openlibrary.org/subjects/english_language',
    description: '45-page annotated revision booklet covering stress patterns, idioms, and Lexis.',
  },
  {
    id: 'mat-jamb-policy',
    title: 'JAMB 2027 Policy Directives, IBASS Brochure & CAPS Screening Compliance',
    department: 'General',
    subject: 'General Knowledge',
    fileUrl: 'https://www.jamb.gov.ng/',
    description:
      'Official guide covering NIN profile codes, O’Level upload windows, subject combination rules, and CAPS admission clearance.',
  },
  {
    id: 'mat-phy-01',
    title: 'Physics Formula & Dimensional Analysis Quick Sheet',
    department: 'Science',
    subject: 'Physics',
    fileUrl: 'https://openstax.org/subjects/science',
    description: 'High-yield mechanics, waves, optics, and electricity equations for CBT speed.',
  },
  {
    id: 'mat-chem-bio',
    title: 'OpenStax Chemistry & Biology Core Diagrams & Equilibrium Revision',
    department: 'Science',
    subject: 'Chemistry',
    fileUrl: 'https://openstax.org/subjects/science',
    description: 'Free peer-reviewed textbooks and practice sets for Organic Chemistry, Bonding, Genetics, and Ecology.',
  },
  {
    id: 'mat-com-01',
    title: 'Final Accounts, Depreciation & Partnership Adjustment Workbook',
    department: 'Commercial',
    subject: 'Accounting',
    fileUrl: 'https://openstax.org/subjects/business',
    description: 'Worked trial balance and income statement problems tailored to UTME Accounting & Commerce.',
  },
  {
    id: 'mat-art-01',
    title: 'Nigerian Pre-Colonial & Republican Constitutional History Notes',
    department: 'Art',
    subject: 'Government',
    fileUrl: 'https://openlibrary.org/subjects/history',
    description: 'Structured timeline from 1914 amalgamation to 1999 Constitution.',
  },
  {
    id: 'mat-lit-01',
    title: 'JAMB & WAEC Harmonized Literature Texts (Drama, Prose & Poetry)',
    department: 'Art',
    subject: 'Literature in English',
    fileUrl: 'https://www.gutenberg.org/',
    description: 'Free classic public-domain drama, prose, and poetry reference editions with literary devices.',
  },
];

export const PUBLIC_MEDIA_LIBRARIES = [
  {
    id: 'pm-openlibrary',
    name: 'Open Library (Internet Archive)',
    type: 'Free E-Books & Textbooks',
    description:
      'Over 2 million free borrowable and downloadable textbooks, Literature novels, Science references, and Nigerian academic guides.',
    url: 'https://openlibrary.org/subjects/textbooks',
    highlight: 'Best for Free E-Books',
  },
  {
    id: 'pm-openstax',
    name: 'OpenStax Academic Textbooks',
    type: 'Free Peer-Reviewed PDFs',
    description:
      'Download complete, peer-reviewed Physics, Chemistry, Biology, Mathematics, Economics, and Accounting PDF textbooks at zero cost.',
    url: 'https://openstax.org/subjects',
    highlight: 'Science & Commercial PDFs',
  },
  {
    id: 'pm-gutenberg',
    name: 'Project Gutenberg Free Library',
    type: 'Literature & Humanities EPUB/PDF',
    description:
      '70,000+ free full-text classic novels, plays, poetry anthologies, and historical texts readable in browser or on mobile.',
    url: 'https://www.gutenberg.org/',
    highlight: 'Literature Classics',
  },
  {
    id: 'pm-khan',
    name: 'Khan Academy Open Media',
    type: 'Video Lectures & Practice',
    description:
      'Free step-by-step video lessons and interactive exercises in Calculus, Physics, Organic Chemistry, Biology, and Economics.',
    url: 'https://www.khanacademy.org/',
    highlight: 'Video & Audio Lessons',
  },
  {
    id: 'pm-libretexts',
    name: 'LibreTexts Open Commons',
    type: 'Open Textbooks & Worksheets',
    description:
      'Modular open educational library covering Biology, Chemistry, Physics, Social Sciences, and Humanities revision sheets.',
    url: 'https://libretexts.org/',
    highlight: 'Open Study Commons',
  },
  {
    id: 'pm-wikibooks',
    name: 'Wikibooks & Wikimedia Public Media',
    type: 'Open Knowledge & Diagrams',
    description:
      'Free crowd-reviewed study guides, labeled biological diagrams, historical archives, and open textbook modules.',
    url: 'https://en.wikibooks.org/',
    highlight: 'Public Media Archive',
  },
  {
    id: 'pm-jamb-ibass',
    name: 'JAMB IBASS Official Syllabus & Brochure',
    type: 'Official JAMB Policy & Texts',
    description:
      'Verify official 2027 UTME syllabuses, new JAMB policy rules, prescribed reading texts, and UNILAG/LASU/OOU/YABATECH combinations.',
    url: 'https://ibass.jamb.gov.ng/',
    highlight: 'Official Policy Source',
  },
  {
    id: 'pm-waec-elearn',
    name: 'WAEC E-Learning & Past Paper Insights',
    type: 'Chief Examiners Reports',
    description:
      'Official WAEC candidate performance analyses, marking scheme pitfalls, and O’Level syllabus outlines.',
    url: 'https://waeconline.org.ng/e-learning/',
    highlight: 'O’Level Mastery',
  },
];

export const SEED_KNOWLEDGE_BASE: KnowledgeBaseItem[] = [
  {
    id: 'kb-unilag',
    institution: 'UNILAG',
    topic: 'University of Lagos Cut-Off & Screening Formula',
    content:
      'Minimum UTME score is 200. Aggregate = UTME/8 (50%) + Post-UTME (30%) + O-Level 5 relevant credits in one sitting (20%). Medicine, Law, CS require 72%+ aggregate.',
  },
  {
    id: 'kb-lasu',
    institution: 'LASU',
    topic: 'Lagos State University Screening & Indigene Policy',
    content:
      'Minimum UTME eligibility is 195. Screening uses 50% UTME + 50% O-Level grades (A1=10, B2=9, B3=8, C4=7, C5=6, C6=5). Stream 1 & Stream 2 admissions supported.',
  },
  {
    id: 'kb-yabatech',
    institution: 'YABATECH',
    topic: 'Yaba College of Technology ND Cut-Off Marks',
    content:
      'Minimum UTME eligibility is 150 for National Diploma. Five O-Level credits including English & Mathematics are required within two sittings.',
  },
  {
    id: 'kb-oou',
    institution: 'OOU',
    topic: 'Olabisi Onabanjo University Admission Guidelines',
    content:
      'Minimum UTME eligibility is 160–180 depending on course. Competitive courses like Law, Pharmacy, and Nursing require 230+ UTME and strong Post-UTME scores.',
  },
];

export const SEED_QUESTIONS: QuestionItem[] = [
  // Use of English (General)
  {
    id: 'q-eng-1',
    subject: 'Use of English',
    department: 'General',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Choose the option opposite in meaning to the italicized word: The witness gave a *candid* account of what transpired at the senate hearing.',
    options: ['frank', 'evasive', 'honest', 'direct'],
    correctIndex: 1,
    explanation: '"Candid" means frank and open; its opposite is "evasive".',
  },
  {
    id: 'q-eng-2',
    subject: 'Use of English',
    department: 'General',
    examType: 'JAMB',
    year: 2023,
    prompt: 'Select the option that best completes the sentence: Neither the principal nor the tutors ___ responsible for the delay.',
    options: ['is', 'are', 'were', 'have been'],
    correctIndex: 1,
    explanation: 'With "neither...nor", the verb agrees with the nearer noun ("tutors" is plural -> "are").',
  },
  {
    id: 'q-eng-3',
    subject: 'Use of English',
    department: 'General',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Identify the word that has the same vowel sound as the underlined letters in "b**ea**d":',
    options: ['bread', 'head', 'key', 'said'],
    correctIndex: 2,
    explanation: '"Bead" contains the long /iː/ vowel sound, matching "key" (/kiː/).',
  },
  {
    id: 'q-eng-4',
    subject: 'Use of English',
    department: 'General',
    examType: 'JAMB',
    year: 2022,
    prompt: 'Choose the correct stress pattern for the word "EDUCATION":',
    options: ['ED-u-ca-tion', 'ed-U-ca-tion', 'ed-u-CA-tion', 'ed-u-ca-TION'],
    correctIndex: 2,
    explanation: 'Words ending in "-tion" carry primary stress on the penultimate syllable: ed-u-CA-tion.',
  },
  {
    id: 'q-eng-5',
    subject: 'Use of English',
    department: 'General',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Choose the nearest in meaning: The committee decided to *shelve* the hostel renovation proposal until next quarter.',
    options: ['accelerate', 'postpone', 'cancel permanently', 'audit'],
    correctIndex: 1,
    explanation: 'To "shelve" a plan means to postpone or defer it temporarily.',
  },

  // Physics (Science)
  {
    id: 'q-phy-1',
    subject: 'Physics',
    department: 'Science',
    examType: 'JAMB',
    year: 2024,
    prompt: 'A body of mass 4 kg accelerates uniformly from rest at 3 m/s² for 5 s. Calculate the kinetic energy gained.',
    options: ['150 J', '300 J', '450 J', '600 J'],
    correctIndex: 2,
    explanation: 'v = u + at = 0 + 3×5 = 15 m/s. KE = ½mv² = 0.5 × 4 × 15² = 450 J.',
  },
  {
    id: 'q-phy-2',
    subject: 'Physics',
    department: 'Science',
    examType: 'JAMB',
    year: 2023,
    prompt: 'Which of the following electromagnetic waves has the shortest wavelength?',
    options: ['Ultraviolet rays', 'X-rays', 'Infrared rays', 'Gamma rays'],
    correctIndex: 3,
    explanation: 'Gamma rays have the highest frequency and shortest wavelength in the electromagnetic spectrum.',
  },
  {
    id: 'q-phy-3',
    subject: 'Physics',
    department: 'Science',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Three resistors of 2 Ω, 3 Ω, and 6 Ω are connected in parallel. What is their equivalent resistance?',
    options: ['1 Ω', '2 Ω', '3.6 Ω', '11 Ω'],
    correctIndex: 0,
    explanation: '1/R = 1/2 + 1/3 + 1/6 = (3 + 2 + 1)/6 = 6/6 = 1, so R = 1 Ω.',
  },
  {
    id: 'q-phy-4',
    subject: 'Physics',
    department: 'Science',
    examType: 'JAMB',
    year: 2022,
    prompt: 'What is the SI unit of specific latent heat of fusion?',
    options: ['J/kg·K', 'J/kg', 'N/m²', 'W/m·K'],
    correctIndex: 1,
    explanation: 'Specific latent heat L = Q / m, measured in Joules per kilogram (J/kg).',
  },

  // Chemistry (Science)
  {
    id: 'q-chm-1',
    subject: 'Chemistry',
    department: 'Science',
    examType: 'JAMB',
    year: 2024,
    prompt: 'What is the oxidation number of Chromium (Cr) in K₂Cr₂O₇?',
    options: ['+3', '+4', '+6', '+7'],
    correctIndex: 2,
    explanation: '2(+1) + 2x + 7(-2) = 0 => 2x - 12 = 0 => x = +6.',
  },
  {
    id: 'q-chm-2',
    subject: 'Chemistry',
    department: 'Science',
    examType: 'JAMB',
    year: 2023,
    prompt: 'Which gas is evolved when dilute hydrochloric acid reacts with zinc granules?',
    options: ['Oxygen', 'Chlorine', 'Hydrogen', 'Nitrogen'],
    correctIndex: 2,
    explanation: 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g).',
  },
  {
    id: 'q-chm-3',
    subject: 'Chemistry',
    department: 'Science',
    examType: 'JAMB',
    year: 2024,
    prompt: 'The IUPAC name of CH₃-CH₂-COOH is:',
    options: ['Ethanoic acid', 'Propanoic acid', 'Butanoic acid', 'Methanoic acid'],
    correctIndex: 1,
    explanation: 'Three carbon atoms with a carboxylic acid functional group (-COOH) is propanoic acid.',
  },
  {
    id: 'q-chm-4',
    subject: 'Chemistry',
    department: 'Science',
    examType: 'JAMB',
    year: 2022,
    prompt: 'Which separation technique is best used to obtain pure water from sea water?',
    options: ['Filtration', 'Simple distillation', 'Sublimation', 'Chromatography'],
    correctIndex: 1,
    explanation: 'Simple distillation separates a pure liquid solvent from dissolved non-volatile salts.',
  },

  // Biology (Science)
  {
    id: 'q-bio-1',
    subject: 'Biology',
    department: 'Science',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Which organelle is directly responsible for cellular respiration and ATP synthesis?',
    options: ['Golgi apparatus', 'Ribosome', 'Mitochondrion', 'Lysosome'],
    correctIndex: 2,
    explanation: 'The mitochondrion carries out oxidative phosphorylation to produce ATP.',
  },
  {
    id: 'q-bio-2',
    subject: 'Biology',
    department: 'Science',
    examType: 'JAMB',
    year: 2023,
    prompt: 'In mammals, deoxygenated blood from the body enters the heart through the:',
    options: ['Left atrium', 'Right atrium', 'Left ventricle', 'Pulmonary vein'],
    correctIndex: 1,
    explanation: 'The superior and inferior vena cava empty deoxygenated blood into the right atrium.',
  },
  {
    id: 'q-bio-3',
    subject: 'Biology',
    department: 'Science',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Which blood group is known as the universal recipient?',
    options: ['Group O', 'Group A', 'Group B', 'Group AB'],
    correctIndex: 3,
    explanation: 'Individuals with blood group AB lack anti-A and anti-B antibodies in their plasma.',
  },
  {
    id: 'q-bio-4',
    subject: 'Biology',
    department: 'Science',
    examType: 'JAMB',
    year: 2022,
    prompt: 'The nitrogenous base present in RNA but absent in DNA is:',
    options: ['Adenine', 'Thymine', 'Uracil', 'Cytosine'],
    correctIndex: 2,
    explanation: 'RNA contains Uracil (U) instead of Thymine (T).',
  },

  // Mathematics (Science & Commercial)
  {
    id: 'q-mth-1',
    subject: 'Mathematics',
    department: 'Science',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Find the derivative of y = 3x⁴ - 5x² + 7 with respect to x.',
    options: ['12x³ - 10x', '12x⁴ - 10x', '3x³ - 5x', '12x³ - 5x'],
    correctIndex: 0,
    explanation: 'dy/dx = 12x³ - 10x + 0.',
  },
  {
    id: 'q-mth-2',
    subject: 'Mathematics',
    department: 'Science',
    examType: 'JAMB',
    year: 2023,
    prompt: 'If log₁₀(x) = 3, what is the value of x?',
    options: ['30', '100', '300', '1000'],
    correctIndex: 3,
    explanation: 'log₁₀(x) = 3 implies x = 10³ = 1000.',
  },
  {
    id: 'q-mth-3',
    subject: 'Mathematics',
    department: 'Commercial',
    examType: 'JAMB',
    year: 2024,
    prompt: 'A laptop bought for ₦200,000 was sold at a profit of 15%. What was the selling price?',
    options: ['₦215,000', '₦230,000', '₦225,000', '₦240,000'],
    correctIndex: 1,
    explanation: 'Selling Price = 200,000 × 1.15 = ₦230,000.',
  },
  {
    id: 'q-mth-4',
    subject: 'Mathematics',
    department: 'Commercial',
    examType: 'JAMB',
    year: 2023,
    prompt: 'Find the simple interest on ₦50,000 for 3 years at 8% per annum.',
    options: ['₦4,000', '₦8,000', '₦12,000', '₦15,000'],
    correctIndex: 2,
    explanation: 'I = PRT/100 = (50,000 × 8 × 3)/100 = ₦12,000.',
  },

  // Government (Art)
  {
    id: 'q-gov-1',
    subject: 'Government',
    department: 'Art',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Which Nigerian constitution introduced federalism for the first time?',
    options: ['Clifford Constitution of 1922', 'Richards Constitution of 1946', 'Macpherson Constitution of 1951', 'Lyttelton Constitution of 1954'],
    correctIndex: 3,
    explanation: 'The Lyttelton Constitution of 1954 formally established federalism in Nigeria.',
  },
  {
    id: 'q-gov-2',
    subject: 'Government',
    department: 'Art',
    examType: 'JAMB',
    year: 2023,
    prompt: 'The principle of separation of powers is primarily associated with:',
    options: ['Karl Marx', 'Baron de Montesquieu', 'John Locke', 'A.V. Dicey'],
    correctIndex: 1,
    explanation: 'Montesquieu formulated the doctrine of separation of powers into Executive, Legislature, and Judiciary.',
  },
  {
    id: 'q-gov-3',
    subject: 'Government',
    department: 'Art',
    examType: 'JAMB',
    year: 2024,
    prompt: 'In Nigeria’s Second Republic (1979–1983), which system of government was practiced?',
    options: ['Parliamentary system', 'Presidential system', 'Confederal system', 'Unitary system'],
    correctIndex: 1,
    explanation: 'The 1979 Constitution adopted the executive presidential system.',
  },

  // Literature in English (Art)
  {
    id: 'q-lit-1',
    subject: 'Literature in English',
    department: 'Art',
    examType: 'JAMB',
    year: 2024,
    prompt: 'A fourteen-line poem written in iambic pentameter with a specific rhyme scheme is called a:',
    options: ['Ballad', 'Elegy', 'Sonnet', 'Ode'],
    correctIndex: 2,
    explanation: 'A sonnet consists of 14 lines typically in iambic pentameter.',
  },
  {
    id: 'q-lit-2',
    subject: 'Literature in English',
    department: 'Art',
    examType: 'JAMB',
    year: 2023,
    prompt: '"The smiling sun watched the students enter the exam hall" is an example of:',
    options: ['Hyperbole', 'Personification', 'Oxymoron', 'Euphemism'],
    correctIndex: 1,
    explanation: 'Attributing human traits ("smiling", "watched") to the sun is personification.',
  },

  // CRS (Art)
  {
    id: 'q-crs-1',
    subject: 'CRS',
    department: 'Art',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Who succeeded Moses as the leader of Israel to cross the River Jordan?',
    options: ['Caleb', 'Aaron', 'Joshua', 'Gideon'],
    correctIndex: 2,
    explanation: 'Joshua, son of Nun, was commissioned to lead Israel across the Jordan into Canaan.',
  },
  {
    id: 'q-crs-2',
    subject: 'CRS',
    department: 'Art',
    examType: 'JAMB',
    year: 2023,
    prompt: 'In the parable of the talents, how many talents did the master give to the first servant?',
    options: ['Two', 'Five', 'Ten', 'One'],
    correctIndex: 1,
    explanation: 'The master gave five talents to one, two to another, and one to the third (Matthew 25:15).',
  },

  // Economics (Art & Commercial)
  {
    id: 'q-eco-1',
    subject: 'Economics',
    department: 'Commercial',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Opportunity cost is best defined as:',
    options: ['Total monetary cost of production', 'The next best alternative forgone', 'Fixed cost plus variable cost', 'Average revenue minus marginal cost'],
    correctIndex: 1,
    explanation: 'Opportunity cost represents the value of the next best alternative sacrificed when making a choice.',
  },
  {
    id: 'q-eco-2',
    subject: 'Economics',
    department: 'Art',
    examType: 'JAMB',
    year: 2023,
    prompt: 'When price elasticity of demand is greater than 1 (|Ed| > 1), demand is said to be:',
    options: ['Perfectly inelastic', 'Unit elastic', 'Relatively elastic', 'Inelastic'],
    correctIndex: 2,
    explanation: 'If percentage change in quantity demanded exceeds percentage change in price, demand is elastic.',
  },

  // Commerce (Commercial)
  {
    id: 'q-com-1',
    subject: 'Commerce',
    department: 'Commercial',
    examType: 'JAMB',
    year: 2024,
    prompt: 'Which document is issued by a seller to a buyer to correct an overcharge on an invoice?',
    options: ['Debit note', 'Credit note', 'Pro-forma invoice', 'Consignment note'],
    correctIndex: 1,
    explanation: 'A credit note reduces the amount owed by the buyer when an overcharge or return occurs.',
  },
  {
    id: 'q-com-2',
    subject: 'Commerce',
    department: 'Commercial',
    examType: 'JAMB',
    year: 2023,
    prompt: 'The type of business organization owned by 2 to 20 persons with the aim of making profit is:',
    options: ['Sole proprietorship', 'Partnership', 'Public limited company', 'Cooperative society'],
    correctIndex: 1,
    explanation: 'A general partnership consists of 2 to 20 partners (except banking/professional exemptions).',
  },

  // Accounting (Commercial)
  {
    id: 'q-acc-1',
    subject: 'Accounting',
    department: 'Commercial',
    examType: 'JAMB',
    year: 2024,
    prompt: 'According to the accounting equation, Capital equals:',
    options: ['Assets + Liabilities', 'Assets - Liabilities', 'Current Assets - Fixed Assets', 'Revenue - Drawings'],
    correctIndex: 1,
    explanation: 'Assets = Capital + Liabilities, therefore Capital = Assets - Liabilities.',
  },
  {
    id: 'q-acc-2',
    subject: 'Accounting',
    department: 'Commercial',
    examType: 'JAMB',
    year: 2023,
    prompt: 'Which of the following is a real account?',
    options: ['Rent Expense Account', 'Tunde’s Account', 'Machinery Account', 'Sales Account'],
    correctIndex: 2,
    explanation: 'Real accounts relate to tangible/intangible assets such as Machinery, Land, and Buildings.',
  },
];
