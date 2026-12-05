import type { DepartmentName } from '../types/sifl';

export type LiteraryCategory =
  | 'Use of English Novel'
  | 'African Drama'
  | 'Non-African Drama'
  | 'African Prose'
  | 'Non-African Prose'
  | 'African Poetry'
  | 'Non-African Poetry';

export interface StudySection {
  heading: string;
  title: string;
  summary: string;
}

export interface StudyCharacter {
  name: string;
  role: string;
}

export interface FreeReadLink {
  label: string;
  url: string;
  accessType: 'Full Free Text (Public Domain)' | 'Free Study Guide & Text' | 'Free Library Borrow / Catalog' | 'Official Exam Syllabus';
  note: string;
}

export interface LiteraryStudyText {
  id: string;
  title: string;
  author: string;
  category: LiteraryCategory;
  department: DepartmentName;
  subject: string;
  jambStatus: string;
  setting: string;
  overview: string;
  sections: StudySection[];
  characters: StudyCharacter[];
  themes: string[];
  literaryDevices: string[];
  examTips: string[];
  freeLinks: FreeReadLink[];
}

export const LIBRARY_STUDY_TEXTS: LiteraryStudyText[] = [
  {
    id: 'lit-wounds-to-wings',
    title: 'Wounds to Wings',
    author: 'Samuel Adekoya',
    category: 'Use of English Novel',
    department: 'General',
    subject: 'Use of English',
    jambStatus: 'Newly Proposed 2027 UTME Use of English Text (Succeeding The Lekki Headmaster)',
    setting: 'Contemporary Nigerian society examining personal loss, widowhood & cultural expectations',
    overview:
      'Published by Worldwide Christians Writers’ Network Publication, Samuel Adekoya’s "Wounds to Wings" is reported across Nigerian education portals as the recommended 2027 JAMB UTME Use of English novel succeeding "The Lekki Headmaster". The title captures a transformative moral journey from deep personal trauma and social limitation ("wounds") to resilience, empowerment, and victory ("wings").',
    sections: [
      {
        heading: 'Curriculum Status',
        title: '2027 UTME Rollout & Accredited CBT Centre Distribution',
        summary:
          'Reported by Myschool, EduTimes Africa, and SmartJamb as succeeding Kabir Alabi Garba’s "The Lekki Headmaster" for the 2027 Use of English examination. Physical/official digital copies are issued directly through JAMB-accredited CBT centres upon candidate UTME registration—always confirm your registration slip and IBASS listing.',
      },
      {
        heading: 'Title Metaphor',
        title: 'From "Wounds" (Adversity) to "Wings" (Triumph)',
        summary:
          'The central title contrasts emotional pain, bereavement, and rigid social hurdles ("wounds") against moral courage, personal growth, and hard-won freedom ("wings"). Every narrative turn tests how vulnerable individuals endure cultural hardship without surrendering integrity.',
      },
      {
        heading: 'Core Focus 1',
        title: 'Widowhood, Family Trials & Societal Pressure',
        summary:
          'Early curriculum briefings highlight strong thematic focus on widowhood, community judgment, and the heavy cultural pressures imposed on grieving or disadvantaged individuals trying to rebuild stability with dignity.',
      },
      {
        heading: 'Core Focus 2',
        title: 'Resilience, Inner Strength & Moral Breakthrough',
        summary:
          'Following a sequential arc from initial conflict and grief through sustained endurance and breakthrough, the narrative underscores perseverance, faith, character integrity, and transforming past scars into purposeful strength.',
      },
      {
        heading: 'UTME Preparation',
        title: 'How JAMB Tests Compulsory Use of English Novels',
        summary:
          'JAMB sets 10+ objective items targeting minor character names, specific turning-point incidents, figurative expressions, proverbs, tone/mood, and contextual vocabulary directly from the primary text—so read your registration-issued primary copy carefully alongside SIFL WhatsApp class breakdowns.',
      },
    ],
    characters: [
      {
        name: 'Primary Protagonist & Widowhood Arc',
        role: 'Central figure enduring personal bereavement, cultural scrutiny, and gradual empowerment from "wounds" to "wings".',
      },
      {
        name: 'Family, Community & Antagonistic Pressures',
        role: 'Traditional and institutional voices representing social expectations, conflict, and tests of endurance.',
      },
    ],
    themes: [
      'Resilience, personal growth, and transforming trauma into empowerment',
      'Widowhood and navigating oppressive cultural/societal expectations',
      'Perseverance, moral integrity, and hope amidst adversity',
      'Human dignity and overcoming social stigma',
    ],
    literaryDevices: [
      'Extended Title Metaphor ("Wounds to Wings" — pain converted into elevation)',
      'Contrast (adversity vs. triumph; societal prejudice vs. inner strength)',
      'Didactic & Moral Realism typical of JAMB Use of English prose',
      'Contextual Idioms, Proverbs & Dramatic Turning Points',
    ],
    examTips: [
      'Collect and read the full official copy issued at your accredited JAMB CBT centre at registration—never rely solely on short online summaries for minor plot questions.',
      'Highlight every character’s full name, occupation, setting shifts, and key proverbs while reading.',
      'Join the SIFL General & Arts WhatsApp Class once CBT registration copies circulate for live chapter-by-chapter walkthroughs and 2027 UTME mock drills.',
    ],
    freeLinks: [
      {
        label: 'JAMB Official Portal (Confirm 2027 Reading Text)',
        url: 'https://www.jamb.gov.ng/',
        accessType: 'Official Exam Syllabus',
        note: 'Verify official UTME registration bulletins and reading text directives.',
      },
      {
        label: 'JAMB IBASS Syllabus & Brochure',
        url: 'https://ibass.jamb.gov.ng/',
        accessType: 'Official Exam Syllabus',
        note: 'Inspect official Use of English exam structure and policy notices.',
      },
      {
        label: 'Myschool.ng 2027 JAMB Novel Classroom',
        url: 'https://myschool.ng/classroom',
        accessType: 'Free Study Guide & Text',
        note: 'Follow latest 2027 UTME "Wounds to Wings" updates, discussions & practice Q&A.',
      },
      {
        label: 'Literature PADI Nigerian Exam Study Guides',
        url: 'https://literaturepadi.com.ng/',
        accessType: 'Free Study Guide & Text',
        note: 'Bookmark for chapter-by-chapter study guides as registration editions roll out.',
      },
    ],
  },
  {
    id: 'lit-lekki-headmaster',
    title: 'The Lekki Headmaster',
    author: 'Kabir Alabi Garba',
    category: 'Use of English Novel',
    department: 'General',
    subject: 'Use of English',
    jambStatus: '2025/2026 UTME Use of English Text (Succeeded by Wounds to Wings for 2027)',
    setting: 'Stardom Schools, Lekki, Lagos & Ibadan/UK diaspora backdrop (Contemporary Nigeria)',
    overview:
      'A contemporary Nigerian novel following Mr. Adebepo Adewale ("Bepo"), the dedicated principal of Stardom Schools in Lekki, Lagos. Caught between his family’s migration to the United Kingdom ("Japa" syndrome) and over two decades of selfless commitment to his Nigerian students, Bepo’s emotional conflict highlights integrity, institutional pressure, parental entitlement, and vocational purpose.',
    sections: [
      {
        heading: 'Chapter 1',
        title: 'Dusk',
        summary:
          'During the morning assembly at Stardom Schools, respected principal Mr. Bepo Adewale steps up to deliver his routine address, pauses abruptly, drops the microphone, and breaks down weeping uncontrollably. Vice Principal Mrs. Grace Apeh and baffled staff rush to comfort him as curiosity sweeps across the school.',
      },
      {
        heading: 'Chapter 2',
        title: 'The Enticement',
        summary:
          'The reason behind Bepo’s tears emerges: he is preparing to relocate to the United Kingdom to join his wife, Seri (a nurse), and daughters Nike and Kike. While colleagues envy the prospect of earning pounds abroad, Bepo feels torn between family duty and leaving the school community he built over 24 years.',
      },
      {
        heading: 'Chapter 3',
        title: 'Migration Tales',
        summary:
          'Bepo researches the realities of Nigerian diaspora life and weighs the overwhelming social pressure to "Japa" against his retirement dreams of establishing a private school or transport enterprise at home. The chapter spotlights how economic anxiety pushes skilled professionals out of fulfilling domestic careers.',
      },
      {
        heading: 'Chapter 4',
        title: 'Visa Denials & Institutional Pressures',
        summary:
          'Attention turns to administrative pressures inside Stardom Schools: fluctuating school fees, strict WASSCE/NECO performance targets monitored by Managing Director Mrs. Ibidun Gloss, and staff like Mr. Audu facing job insecurity whenever student results dip.',
      },
      {
        heading: 'Chapter 5',
        title: 'Snake in the Roof',
        summary:
          'Behind her stern corporate exterior, Managing Director Mrs. Ibidun Gloss retreats privately during break to manage a chronic, painful health condition she conceals from everyone. Her silent struggle mirrors how school leaders often mask personal fragility to uphold institutional confidence.',
      },
      {
        heading: 'Chapter 6',
        title: 'Principles and Precedents',
        summary:
          'Bepo recalls his earlier years at Beesway Group of Schools, where his insistence on grammatical accuracy, meticulous record-keeping, and strict ethical standards frequently caused friction. His lifelong reputation for precision defines his leadership at Stardom Schools.',
      },
      {
        heading: 'Chapter 7',
        title: 'Reflections on Service',
        summary:
          'As Bepo’s exit approaches, staff and students organize a novelty farewell football match refereed by Mr. Ibe. Colleagues marvel at Bepo’s genuine grief over departing despite a higher foreign income waiting for him, underscoring the clash between money and calling.',
      },
      {
        heading: 'Chapter 8',
        title: 'The Weight of Expectations',
        summary:
          'The narrative examines class privilege in Lekki, showing how wealthy and influential parents attempt to bend discipline policies or extract special favours. Bepo’s refusal to dilute academic standards earns lasting respect alongside quiet resentment.',
      },
      {
        heading: 'Chapter 9',
        title: 'Temptations and Integrity',
        summary:
          'Ethical pressures intensify when affluent individuals attempt bribery and backdoor influence to override examination or admission procedures. Bepo rejects every inducement, proving his moral compass cannot be purchased.',
      },
      {
        heading: 'Chapter 10',
        title: 'Passport Pains',
        summary:
          'While renewing his expired Nigerian passport, Bepo faces chaotic crowds and bureaucratic delays in Lagos, forcing him to travel toward Ibadan and engage an agent named Tai. The ordeal exposes everyday institutional bottlenecks and the culture of "connections" in public service.',
      },
      {
        heading: 'Chapter 11',
        title: 'The Farewell Package',
        summary:
          'Managing Director Mrs. Ibidun Gloss honours Bepo’s 24 years of stellar service with a generous send-off package, including a $10,000 cheque. Even so, the emotional weight of parting from his students and teachers overshadows the monetary reward.',
      },
      {
        heading: 'Chapter 12',
        title: 'The Turning Point & Re-evaluation',
        summary:
          'Standing at the threshold of departure after bureaucratic hurdles and emotional goodbyes, Bepo confronts his deepest sense of purpose. Rather than surrendering completely to the "Japa" wave, he reaffirms his patriotism and vocation as an educator committed to shaping young Nigerian minds.',
      },
    ],
    characters: [
      { name: 'Mr. Adebepo Adewale ("Bepo" / "Principoo")', role: 'Dedicated principal of Stardom Schools torn between emigrating to the UK and staying in Nigeria.' },
      { name: 'Mrs. Ibidun Gloss', role: 'Strict Managing Director of Stardom Schools who secretly endures a chronic ailment yet deeply values Bepo.' },
      { name: 'Mrs. Grace Apeh', role: 'Supportive Vice Principal who comforts Bepo during his assembly breakdown and assists school operations.' },
      { name: 'Seri Adewale', role: 'Bepo’s wife working as a nurse in the United Kingdom alongside daughters Nike and Kike.' },
      { name: 'Mr. Jeremi Amos & Mr. Audu', role: 'Stardom Schools staff reflecting administrative realities, accounting rigor, and teacher performance anxiety.' },
      { name: 'Mr. Ibe & Tai', role: 'School colleague (novelty match referee) and passport processing agent along the Lagos–Ibadan corridor.' },
    ],
    themes: [
      'The "Japa" syndrome, brain drain, and diaspora dilemma',
      'Integrity and moral courage against bribery and elite privilege',
      'Selfless educational leadership and vocational fulfilment',
      'Public bureaucracy and institutional corruption',
      'Family obligation versus national service',
    ],
    literaryDevices: [
      'Symbolism (the dropped microphone, passport bottlenecks, farewell cheque)',
      'Flashback (memories of Beesway Group of Schools)',
      'Contrast (material sterling wealth vs. emotional educational impact)',
      'Situational Irony (weeping over an enviable UK relocation)',
    ],
    examTips: [
      'Always verify your specific UTME registration slip and JAMB IBASS for the active year’s compulsory Use of English novel.',
      'Know character names accurately: Bepo’s nickname ("Principoo"), MD Mrs. Ibidun Gloss, VP Mrs. Grace Apeh, wife Seri, and former school Beesway Group of Schools.',
      'Pay attention to Chapter 1 ("Dusk"), Chapter 5 ("Snake in the Roof"), and Chapter 10 ("Passport Pains")—common UTME recall points.',
    ],
    freeLinks: [
      {
        label: 'JAMB IBASS Official Policy & Text Portal',
        url: 'https://ibass.jamb.gov.ng/',
        accessType: 'Official Exam Syllabus',
        note: 'Confirm the active UTME Use of English novel and syllabus directly on JAMB IBASS.',
      },
      {
        label: 'Literature PADI Free Study Guides',
        url: 'https://literaturepadi.com.ng/',
        accessType: 'Free Study Guide & Text',
        note: 'Read free Nigerian exam chapter breakdowns, character notes, and theme discussions.',
      },
      {
        label: 'Myschool.ng JAMB Novel Classroom',
        url: 'https://myschool.ng/classroom',
        accessType: 'Free Study Guide & Text',
        note: 'Browse student discussions and likely UTME questions on the prescribed text.',
      },
      {
        label: 'Open Library Search Catalog',
        url: 'https://openlibrary.org/search?q=The+Lekki+Headmaster+Kabir+Alabi+Garba',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Check ISBN and public library availability via Open Library.',
      },
    ],
  },
  {
    id: 'lit-anansewa',
    title: 'The Marriage of Anansewa',
    author: 'Efua T. Sutherland',
    category: 'African Drama',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 Harmonized JAMB / WAEC African Drama',
    setting: 'Post-colonial Ghana (Ananse’s leaky household & traditional chieftaincy courts)',
    overview:
      'Rooted in Ghanaian Akan storytelling ("Anansesem") and punctuated by "Mboguo" musical interludes, Efua Sutherland’s four-act comedy tracks cunning widower George Kweku Ananse as he escapes grinding poverty by sending his educated daughter Anansewa’s photograph to four wealthy chiefs—only to stage a mock funeral when all four arrive simultaneously.',
    sections: [
      {
        heading: 'Act 1',
        title: 'Poverty, Letters & the Four Photograph Engagements',
        summary:
          'Inside his dilapidated, rain-leaking home, broke widower George Kweku Ananse convinces his 20-year-old secretarial-school daughter Anansewa to type four separate courtship letters accompanied by her photographs. Without telling her the whole scheme, Ananse pitches her to four wealthy rulers: Chief-Who-Is-Chief, the Chief of Sapaase, Togbe Klu IV, and the Chief of Mines. When Ananse later hands Anansewa 120 cedis for fees and reveals a suitor sent money, she realizes she has been entered into a high-stakes gamble.',
      },
      {
        heading: 'Act 2',
        title: 'Influx of Gifts & Juggling the Suitors',
        summary:
          'Messengers and delegations bearing lavish cash gifts and traditional tokens begin pouring in from the rival chiefs. Ananse carefully schedules and manipulates each visit so no suitor discovers the others, rapidly transforming himself from pauper to sharply dressed city operator while the Storyteller and Mboguo chorus comment humorously on his greed. Meanwhile, Anansewa grows anxious about being treated like merchandise and dreads the looming collision.',
      },
      {
        heading: 'Act 3',
        title: 'The Staged Death & Funeral Test',
        summary:
          'All four chiefs simultaneously announce they are dispatching delegations to perform final head-drink marriage rites. Trapped, Ananse enlists stylish confidante Christie to help stage Anansewa’s sudden illness and fake death. Placed motionless inside a ceremonial casket, Anansewa listens as each chief’s delegation arrives with customary funeral donations and reacts to her "passing". While some chiefs react coldly or pragmatically, Chief-Who-Is-Chief displays profound, unselfish grief and honours her memory tenderly.',
      },
      {
        heading: 'Act 4',
        title: 'Resurrection by Love & Comic Resolution',
        summary:
          'After gathering all tributes, Ananse dramatically invokes ancestral power and declares Anansewa raised back to life through the "power of genuine love". To the astonishment of neighbours and onlookers, Anansewa rises from the bier. Because Chief-Who-Is-Chief proved his devotion during the crisis without ulterior calculation, Anansewa happily consents to marry him, turning Ananse’s comic trickery into both financial survival and authentic romance.',
      },
    ],
    characters: [
      { name: 'George Kweku Ananse', role: 'Clever, impoverished widower who exploits marriage customs to escape debt and test suitors.' },
      { name: 'Anansewa', role: 'Educated, principled young secretarial student initially uncomfortable with her father’s scheme who finds true love.' },
      { name: 'Christie', role: 'Fashionable, resourceful ally who assists Ananse in managing guests and staging the mock funeral.' },
      { name: 'Chief-Who-Is-Chief', role: 'Sincere, noble chief whose heartfelt mourning during the fake funeral proves his genuine love for Anansewa.' },
      { name: 'Chief of Sapaase, Togbe Klu IV & Chief of Mines', role: 'The three rival wealthy chiefs outmanoeuvred by Ananse’s photography trick.' },
      { name: 'Storyteller & Property Man', role: 'Traditional Akan Anansesem framing figures who guide audience commentary and stage props.' },
    ],
    themes: [
      'Monetization and commercialization of traditional marriage customs',
      'Parental cunning versus filial duty and female agency',
      'Genuine love tested against material ostentation',
      'Post-colonial economic hardship and survival wit',
    ],
    literaryDevices: [
      'Storytelling Theatre (Anansesem framing, Storyteller, and Mboguo call-and-response songs)',
      'Dramatic Irony (the audience and Anansewa know she is alive inside the funeral scene)',
      'Satire (mocking materialistic greed in courtship)',
      'Meta-theatre (Property Man visibly shifting props on stage)',
    ],
    examTips: [
      'Memorize the exact role of "Mboguo" (musical interludes embedded in Akan storytelling drama) and the "Property Man".',
      'Know all four suitors: Chief-Who-Is-Chief, Chief of Sapaase, Togbe Klu IV, and Chief of Mines.',
      'Be ready for questions on how Anansewa transitions from passive pawn in Act 1 to an active test-observer inside the coffin in Act 3.',
    ],
    freeLinks: [
      {
        label: 'Open Library Free Borrow / Catalog',
        url: 'https://openlibrary.org/search?q=The+Marriage+of+Anansewa+Efua+Sutherland',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Borrow or preview Efua Sutherland’s play through Open Library public media.',
      },
      {
        label: 'Internet Archive Public Search',
        url: 'https://archive.org/search?query=The+Marriage+of+Anansewa+Efua+Sutherland',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Search digitized lending copies and academic commentary on Internet Archive.',
      },
      {
        label: 'Literature PADI Act-by-Act Guide',
        url: 'https://literaturepadi.com.ng/',
        accessType: 'Free Study Guide & Text',
        note: 'Access detailed act breakdowns, character roles, and WAEC/JAMB questions.',
      },
    ],
  },
  {
    id: 'lit-antony-cleopatra',
    title: 'Antony and Cleopatra',
    author: 'William Shakespeare',
    category: 'Non-African Drama',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 Harmonized JAMB / WAEC Non-African Drama',
    setting: 'Alexandria (Egypt), Rome, Athens & Actium (c. 40–30 BC)',
    overview:
      'William Shakespeare’s grand Roman tragedy dramatizes the clash between austere Roman political duty and intoxicating Egyptian passion. Triumvir Mark Antony sacrifices empire and military reputation for Queen Cleopatra, culminating in catastrophic defeat at Actium and two iconic tragic suicides.',
    sections: [
      {
        heading: 'Act 1',
        title: 'Alexandrian Passion vs. Roman Duty',
        summary:
          'Roman soldiers Philo and Demetrius lament that mighty general Mark Antony has become "the bellows and the fan to cool a gipsy’s lust". In Alexandria, Antony neglects state dispatches to bask in Cleopatra’s wit and charisma. News arrives that his wife Fulvia died after waging war against Octavius Caesar and that Sextus Pompey threatens Rome, compelling Antony to depart reluctantly for Rome despite Cleopatra’s theatrical jealousy.',
      },
      {
        heading: 'Act 2',
        title: 'Political Truce & Marriage to Octavia',
        summary:
          'In Rome, Octavius Caesar chastises Antony for neglecting imperial affairs. To mend the fractured triumvirate, Agrippa proposes—and Antony accepts—a strategic political marriage to Caesar’s virtuous sister Octavia. The triumvirs strike a peace treaty with Pompey aboard his galley while Enobarbus famously celebrates Cleopatra’s "infinite variety" aboard her gilded barge on the Cydnus. Back in Egypt, Cleopatra flies into a fury upon learning of Antony’s marriage.',
      },
      {
        heading: 'Act 3',
        title: 'Broken Alliance & the Disaster at Actium',
        summary:
          'Caesar breaks the truce with Pompey, sidelines Lepidus, and turns against Antony, who returns to Alexandria and crowns Cleopatra and their children rulers of eastern kingdoms. Ignoring his seasoned generals’ advice to fight on land, Antony fatally agrees to Cleopatra’s insistence on a naval battle at Actium. Mid-battle, Cleopatra’s fleet retreats and Antony dishonourably follows her, shattering his military prestige and prompting Enobarbus to question his loyalty.',
      },
      {
        heading: 'Act 4',
        title: 'Enobarbus’s Betrayal & Antony’s Suicide',
        summary:
          'Antony wins a brief land skirmish, yet his devoted lieutenant Enobarbus defects to Caesar; overcome by guilt when Antony generously sends Enobarbus’s treasure after him, Enobarbus dies of a broken heart. When the Egyptian fleet surrenders to Caesar, Antony accuses Cleopatra of betrayal. To calm his rage, Cleopatra sends false word that she has died; devastated, Antony falls upon his sword, survives long enough to be hoisted into Cleopatra’s monument, and dies in her arms.',
      },
      {
        heading: 'Act 5',
        title: 'Cleopatra’s Majesty & Death by the Asp',
        summary:
          'Captured inside her monument, Cleopatra learns Octavius Caesar intends to parade her through Rome in triumph. Refusing humiliation, she arranges for a countryman to smuggle poisonous asps hidden inside a basket of figs. Dressed in royal robes and crown, Cleopatra applies the asps to her breast and arm alongside loyal attendants Charmian and Iras, declaring "I have immortal longings in me". Caesar arrives too late, ordering her buried honourably beside Antony.',
      },
    ],
    characters: [
      { name: 'Mark Antony', role: 'Celebrated Roman general and triumvir torn between imperial honour and consuming love for Cleopatra.' },
      { name: 'Cleopatra', role: 'Charismatic, dramatic, fiercely regal Queen of Egypt embodying passion, wit, and political cunning.' },
      { name: 'Octavius Caesar', role: 'Calculating, disciplined young Roman ruler who prioritizes absolute empire over emotion.' },
      { name: 'Enobarbus', role: 'Antony’s pragmatic, perceptive friend whose famous Cydnus speech and tragic defection anchor the play’s moral centre.' },
      { name: 'Octavia', role: 'Gentle, dutiful sister of Caesar married off as a political pawn to seal a temporary truce.' },
      { name: 'Charmian & Iras', role: 'Devoted attendants to Cleopatra who remain loyal unto death in Act 5.' },
    ],
    themes: [
      'Reason and political duty (Rome) versus passion and sensuality (Egypt)',
      'Honour, reputation, and tragic hubris',
      'Loyalty, betrayal, and the instability of political alliances',
      'Theatricality, gender power, and transcendence through death',
    ],
    literaryDevices: [
      'Spatial Contrast (orderly, cold Rome vs. lush, fluid Alexandria)',
      'Hyperbole & Imagery (water/serpent imagery, Enobarbus’s golden barge speech)',
      'Tragic Irony (Cleopatra’s fake suicide message causing Antony’s real death)',
      'Blank Verse & Foil Characters (Octavia as foil to Cleopatra; Caesar as foil to Antony)',
    ],
    examTips: [
      'Read Enobarbus’s "The barge she sat in, like a burnish’d throne" speech (Act 2, Scene 2)—frequently tested in UTME/WAEC.',
      'Understand why Antony loses at Actium: choosing sea warfare against his experienced soldiers’ counsel.',
      'Note the symbolic ending: Cleopatra’s royal robes and the figs carrying the venomous asps.',
    ],
    freeLinks: [
      {
        label: 'Project Gutenberg — Full Free E-Book (#1501)',
        url: 'https://www.gutenberg.org/ebooks/1501',
        accessType: 'Full Free Text (Public Domain)',
        note: 'Read complete play online or download free HTML, EPUB, and Kindle formats.',
      },
      {
        label: 'Folger Shakespeare Library Complete Digital Play',
        url: 'https://www.folger.edu/explore/shakespeares-works/antony-and-cleopatra/',
        accessType: 'Full Free Text (Public Domain)',
        note: 'Clean scene-by-scene digital edition with character lists and editorial notes.',
      },
      {
        label: 'Open Library Shakespeare Editions',
        url: 'https://openlibrary.org/search?q=Antony+and+Cleopatra+William+Shakespeare',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Access annotated study editions free on Open Library.',
      },
    ],
  },
  {
    id: 'lit-path-does-not-die',
    title: 'So the Path Does Not Die',
    author: 'Pede Hollist',
    category: 'African Prose',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 Harmonized JAMB / WAEC African Prose',
    setting: 'Talaba & Freetown (Sierra Leone), Koidu diamond district, & Maryland/D.C. (USA)',
    overview:
      'Pede Hollist’s evocative novel follows Finaba ("Fina") Marah from an interrupted female initiation ritual in rural Sierra Leone to university life in Freetown, gruelling immigrant survival in America, and an eventual homecoming to heal postwar wounds and reconcile heritage with self-determination.',
    sections: [
      {
        heading: 'Prologue',
        title: 'The Myth of Musudugu & Kumba Kargbo',
        summary:
          'The novel opens with the ancestral legend of Musudugu, an all-female fortress city ruled by strict taboos forbidding men after dusk. Defiant Kumba Kargbo questions stagnant customs and climbs to the sky to meet Atala the Supreme, returning grown so massive that her footsteps accidentally crush Musudugu—foreshadowing the novel’s central tension between rigid tradition and necessary change.',
      },
      {
        heading: 'Chapters 1–2',
        title: 'Talaba Village & the Halted Initiation',
        summary:
          'Traditional matriarch Baramusu clashes with her daughter-in-law Nabou, who opposes female genital cutting after her first daughter Dimusu bled to death following initiation. Determined to preserve custom, Baramusu secretly takes young Fina into the sacred forest for the Bondo rite. Fina’s father Amadu breaches strict taboo by storming the women’s grove to rescue her mid-ritual, triggering village outrage, a curse from Baramusu, and the family’s flight.',
      },
      {
        heading: 'Chapters 3–4',
        title: 'Freetown, Pa Heddle & Crowther College',
        summary:
          'In Freetown, Amadu works hard under corrupt civil servant Pa Heddle until tetanus abruptly claims Amadu’s life, leaving Fina fostered in the cold Heddle household while foster-sister Edna leaves secretly for America. Entering Crowther College ("Mount Olympus"), Fina endures ethnic teasing over her Fula heritage and is tragically betrayed and sexually assaulted by lab assistant Kizzy while seeking help with Organic Chemistry.',
      },
      {
        heading: 'Chapter 5',
        title: 'Koidu Clinic, Meredith & Sidibe Kakay',
        summary:
          'Working at a rural clinic in Koidu alongside selfless American missionary nurse Meredith Frank, Fina resists wealthy diamond trader Sidibe Kakay’s corrupt attempts to buy clinic medicine and impress her with a "glitter bath". Though Fina refuses his romantic overtures after meeting his third wife Aziza, Sidibe later surprises Fina by arranging a passport and funds so she can pursue a future abroad.',
      },
      {
        heading: 'Chapters 6–7',
        title: 'America, Job Loss & Family Grief',
        summary:
          'Welcomed in the U.S. by Meredith and Chip, Fina studies business management while working exhausting night shifts at a daycare until a false crisis gets her fired. Aided by fellow Sierra Leonean Sangallay, she moves to Maryland, finds a job at Be Assured, and bonds with Afrocentric mentor Aman—yet suffers two blows: discovering Edna married her abuser Kizzy, and learning her mother Nabou died back home.',
      },
      {
        heading: 'Chapters 8–12',
        title: 'Jemal, Cammy & the Weight of the Past',
        summary:
          'Seeking immigration stability, Fina briefly enters and later courageously divorces a marriage of convenience to Jemal once she secures independence. She then falls deeply for accomplished Trinidadian urologist Cammy in Washington, D.C.; however, unspoken scars surrounding her childhood initiation, Cammy’s Westernized perspective, and personal family disclosures create widening cultural friction.',
      },
      {
        heading: 'Final Chapters',
        title: 'Homecoming to Sierra Leone & Mending the Rope',
        summary:
          'Pregnant with Cammy’s child, Fina leaves America for war-recovering Freetown against Cammy’s initial skepticism. Joining Svetlana’s NGO to protect vulnerable girls and care for Mawaf and Mama Yegbe, she searches displacement camps tirelessly for Baramusu, never finding her. By birthing her daughter Dimusu Celeste and protecting the next generation, Fina spiritually mends the broken path, with signs that Cammy will reunite with her in Africa.',
      },
    ],
    characters: [
      { name: 'Finaba ("Fina") Marah', role: 'Resilient protagonist navigating trauma, diaspora alienation, and purposeful return home.' },
      { name: 'Baramusu', role: 'Fierce traditionalist grandmother whose attempted initiation sparks Fina’s lifelong dislocation.' },
      { name: 'Amadu & Nabou', role: 'Fina’s protective parents who defy harmful custom after losing their eldest daughter Dimusu.' },
      { name: 'Meredith Frank & Aman', role: 'Crucial female mentors bridging missionary care in Koidu and Black diaspora solidarity in Maryland.' },
      { name: 'Sidibe Kakay & Kizzy', role: 'Contrasting male figures from Sierra Leone—a diamond patron and a predatory lab assistant who marries Edna.' },
      { name: 'Jemal & Cammy', role: 'Fina’s pragmatic first husband and her deeply loved Trinidadian fiancé and father of Dimusu Celeste.' },
    ],
    themes: [
      'Tradition versus modernity and harmful cultural practices (FGM)',
      'Migration, "double consciousness", and immigrant resilience',
      'Post-traumatic healing, sisterhood, and moral agency',
      'Rootlessness versus homecoming and cultural reconciliation',
    ],
    literaryDevices: [
      'Oral Myth Framing (the Musudugu prologue setting thematic stakes)',
      'Proverbial Motif ("So the path does not die" — mending generational ties)',
      'Contrast (Talaba sacred grove vs. Freetown campus vs. Washington suburbs)',
      'Flashback & Symbolic Naming (Dimusu Celeste honouring her late sister)',
    ],
    examTips: [
      'Understand the symbolic parallel between Kumba Kargbo in the Prologue and Fina’s own rebellion against rigid custom.',
      'Keep key names straight: Koidu (Meredith & Sidibe Kakay), Crowther College (Kizzy), Be Assured in Maryland (Aman), Trinidadian urologist (Cammy).',
      'Note why Fina fails to find Baramusu at the end yet still achieves spiritual closure through her NGO work and child.',
    ],
    freeLinks: [
      {
        label: 'Open Library Search & Borrow',
        url: 'https://openlibrary.org/search?q=So+the+Path+Does+Not+Die+Pede+Hollist',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Check Open Library catalog for digital borrowing and edition metadata.',
      },
      {
        label: 'Internet Archive Research Lookup',
        url: 'https://archive.org/search?query=So+the+Path+Does+Not+Die+Pede+Hollist',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Search Internet Archive texts and scholarly reviews.',
      },
      {
        label: 'Literature PADI Novel Breakdown',
        url: 'https://literaturepadi.com.ng/',
        accessType: 'Free Study Guide & Text',
        note: 'Review prologue, chapter guides, character traits, and likely JAMB questions.',
      },
    ],
  },
  {
    id: 'lit-redemption-road',
    title: 'Redemption Road',
    author: 'Elma Shaw',
    category: 'African Prose',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 Harmonized JAMB / WAEC African Prose',
    setting: 'Monrovia & Duluma displacement camp, Post-Civil War Liberia (2000)',
    overview:
      'Set in Monrovia under post-war tension, Elma Shaw’s gripping novel centres on Bendu Marie Lewis, an NGO trauma counsellor haunted by atrocities she endured at Duluma camp. When she discovers her warlord captor "Commander Cobra" living brazenly under the alias Moses Varney, Bendu risks everything to pursue justice and inner healing.',
    sections: [
      {
        heading: 'Chapter 1',
        title: 'Granny May’s Symbolic Memorial',
        summary:
          'Ten years after the civil war tragedy, Bendu Lewis attends a memorial service in Monrovia for her late grandmother Catherine May Tyler Lewis ("Granny May"). Because Granny May’s remains were never found, her grieving parents Ben and Eva return briefly from America to bury an empty casket holding her Bible, photos, a white rose, and the Liberian flag.',
      },
      {
        heading: 'Chapters 2–3',
        title: 'The Rusty Wheelbarrow & Capture by Cobra',
        summary:
          'Flashbacks transport Bendu back to the chaos of rebel-besieged Monrovia, where she stubbornly pushed frail Granny May in a rusty wheelbarrow along crowded escape roads. When Granny May dies inside the wheelbarrow, rebel soldiers surround Bendu; notorious warlord Commander Cobra stops a soldier named Samson from killing her only to drag her captive into the horrors of Duluma camp.',
      },
      {
        heading: 'Chapters 4–5',
        title: 'Peace in Practice & Return of Calvin',
        summary:
          'Back in the present, Bendu co-directs Peace in Practice (PIP) with Agnes Jallah, facilitating group therapy for traumatized women including bitter Rosetta, nurturing Josephine, and depressed Tenneh. Journalist Calvin Daniels—childhood friend of Bendu’s late brother Benji—arrives to profile PIP, even as former Commander Cobra quietly operates in Monrovia society under his real identity, Moses Varney.',
      },
      {
        heading: 'Chapters 6–8',
        title: 'The Quest for Justice & Diaspora Tensions',
        summary:
          'Determined to stop hiding from her wartime trauma, Bendu resolves to track down and prosecute Commander Cobra despite Agnes’s warnings about his dangerous connections. Family conversations with Bendu’s sister Siatta and government-employed brother-in-law Terrance expose sharp divides between diaspora expectations and postwar Liberian realities, while Calvin offers steady emotional support.',
      },
      {
        heading: 'Chapters 9–13',
        title: 'Uncovering Moses Varney’s Trail',
        summary:
          'Bendu confirms that Commander Cobra has reinvented himself as respectable citizen Moses Varney, using bribery and political patronage to whitewash his bloodstained past. Despite Siatta urging caution and legal restraint, Bendu shares her evidence with Calvin and decides that silence only perpetuates impunity.',
      },
      {
        heading: 'Chapters 14–16',
        title: 'Police Report & Institutional Resistance',
        summary:
          'Accompanied by her resolve and Agnes’s solidarity, Bendu walks into the police station and files a formal criminal complaint against Moses Varney with Lieutenant Tarpeh. Facing corrupt roadblocks, institutional skepticism, and veiled intimidation meant to shield warlords, Bendu refuses to back down from demanding public accountability.',
      },
      {
        heading: 'Epilogue',
        title: 'Truth, Confession & Stepping onto Redemption Road',
        summary:
          'Elma Shaw closes with quiet moral clarity: wartime scars cannot be erased overnight, nor can reconciliation occur through denial. By confronting her darkest memories and holding perpetrators to account, Bendu steps onto the "redemption road"—proving personal peace and national renewal require truth, courage, and collective justice.',
      },
    ],
    characters: [
      { name: 'Bendu Marie Lewis', role: 'Trauma survivor and co-director of Peace in Practice NGO who confronts her former warlord captor.' },
      { name: 'Commander Cobra / Moses Varney', role: 'Ruthless civil war commander attempting to buy respectability and immunity in postwar Monrovia.' },
      { name: 'Granny May (Catherine May Tyler Lewis)', role: 'Bendu’s beloved grandmother whose wartime death in a wheelbarrow symbolizes unburied national grief.' },
      { name: 'Calvin Daniels', role: 'World Journal reporter and family friend who supports Bendu emotionally and investigates postwar stories.' },
      { name: 'Agnes Jallah', role: 'Practical co-worker at PIP who counsels victims and urges Bendu to weigh personal safety.' },
      { name: 'Siatta, Terrance, Rosetta, Josephine & Tenneh', role: 'Family and trauma-group members illustrating diaspora contrast and collective female endurance.' },
    ],
    themes: [
      'Post-war trauma, survivor guilt, and psychological healing',
      'Impunity versus justice and accountability for war crimes',
      'Female solidarity and community advocacy',
      'The tension between diaspora returnees and war-weary residents',
    ],
    literaryDevices: [
      'Symbolism (the empty casket with Bible and flag; the rusty wheelbarrow)',
      'Flashback (interweaving present-day NGO work with Duluma camp memories)',
      'Contrast (Commander Cobra’s alias Moses Varney vs. his brutal past)',
      'First/Third-Person Emotional Focalization',
    ],
    examTips: [
      'Remember the exact symbolic items buried in Granny May’s empty casket: Bible, photos, white rose, and Liberian flag.',
      'Know the dual identity: Commander Cobra = Moses Varney, and Bendu’s NGO = Peace in Practice (PIP).',
      'Understand the roles of Rosetta, Josephine, Tenneh, Calvin Daniels, and Lieutenant Tarpeh in Bendu’s healing arc.',
    ],
    freeLinks: [
      {
        label: 'Open Library Search & Catalog',
        url: 'https://openlibrary.org/search?q=Redemption+Road+Elma+Shaw',
        accessType: 'Free Library Borrow / Catalog',
        note: 'View Open Library edition details and borrowing options.',
      },
      {
        label: 'Internet Archive Public Search',
        url: 'https://archive.org/search?query=Redemption+Road+Elma+Shaw',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Explore digitized book listings and Liberian literary notes.',
      },
      {
        label: 'Literature PADI Chapter & Character Notes',
        url: 'https://literaturepadi.com.ng/',
        accessType: 'Free Study Guide & Text',
        note: 'Detailed chapter notes, themes, and WAEC/UTME revision cues.',
      },
    ],
  },
  {
    id: 'lit-path-of-lucas',
    title: 'Path of Lucas: The Journey He Endured',
    author: 'Susanne Bellefeuille',
    category: 'Non-African Prose',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 Harmonized JAMB / WAEC Non-African Prose',
    setting: 'Alexandria & Kingston, Rural Ontario, Canada (1956 to Present)',
    overview:
      'Framed around a dying father’s vigil beside his comatose daughter Lucy, Susanne Bellefeuille’s deeply humane novel traces Lucas Clarkson’s decades of quiet endurance in rural Ontario—bridging language barriers to love traumatized Isabelle Bourgeois, labouring endlessly to support his family, enduring illness, and breaking generational cycles of abuse.',
    sections: [
      {
        heading: 'Chapter 1',
        title: 'The Foggy Crash & ICU Vigil',
        summary:
          'Driving from Kingston through thick fog to visit her ageing father Lucas in Alexandria, adult daughter Lucy swerves to dodge an oncoming car and slams into an electrical pole, falling into a deep coma. Desperate to reach her, Lucas sits by her hospital bedside with her husband Mark and begins narrating the full story of his life and romance with her mother.',
      },
      {
        heading: 'Chapters 2–5',
        title: 'Summer 1956, the Red Studebaker & Early Hurdles',
        summary:
          'Flashing back to 1956, gentle 17-year-old farm boy Lucas Clarkson—driving his treasured red 1949 Studebaker—offers a lift to sisters France and shy French-speaking Isabelle Bourgeois. Encouraged by his pilot friend Steve, Lucas courts Isabelle and chases mechanic training despite heavy farm duties under parents John and Elizabeth, even as Isabelle’s abusive impoverished home weighs heavily on her spirit.',
      },
      {
        heading: 'Chapters 6–9',
        title: 'Patience in the Woods & Confession by the Oak Tree',
        summary:
          'During their early outings—including a theatre date bridged across French and English—Isabelle suddenly bolts into the forest in distress. Rather than pressing her angrily, Lucas patiently follows and gives her space until, stopping beneath an oak tree in Chapter 9, Isabelle breaks down and shares the buried trauma of her past, earning Lucas’s lifelong promise of gentleness.',
      },
      {
        heading: 'Chapters 10–12',
        title: 'Mama Jean’s Dinner & the Unexpected Pregnancy',
        summary:
          'Lucas celebrates Isabelle’s birthday at Mama Jean’s restaurant, deepening their commitment. Soon after, Isabelle realizes she is pregnant; guided by her employer’s granddaughter Julia to Dr. Bates at the Alexandria hospital, the pregnancy is confirmed, accelerating Lucas’s shift into early marriage and relentless adult responsibility.',
      },
      {
        heading: 'Middle Chapters',
        title: 'Double Labour, Mental Illness & Silent Sacrifice',
        summary:
          'Juggling gruelling hours on his father’s farm alongside certified mechanic work, Lucas fights to keep his growing household afloat while Isabelle battles severe depression and psychotic breakdowns rooted in childhood abuse. Whenever crisis strikes, Lucas shields the children, breaks cycles of cruelty through unconditional compassion—even supporting Lucy when she later faces teenage pregnancy—and keeps his quiet vows.',
      },
      {
        heading: 'Later Chapters & Ending',
        title: 'Richard’s Cancer, Lucy’s Awakening & Peace',
        summary:
          'Tragedy deepens when Lucas’s son Richard survives an initial thyroid tumour around 1980 only to face an aggressive return of cancer in his lymph nodes, displaying extraordinary courage alongside family grief after grandfather John’s death. Back in the hospital frame, Lucy miraculously wakes from her coma after hearing her father’s devotion; having fulfilled his final witness of love, Lucas passes away peacefully.',
      },
    ],
    characters: [
      { name: 'Lucas Clarkson', role: 'Gentle, steadfast farmer-mechanic whose quiet sacrifices anchor three generations.' },
      { name: 'Isabelle Bourgeois Clarkson', role: 'Lucas’s French-Canadian wife whose resilience and love struggle against severe abuse-induced depression.' },
      { name: 'Lucy', role: 'Lucas’s adult daughter in an ICU coma whose awakening closes the framing narrative.' },
      { name: 'Richard', role: 'Lucas’s brave son who endures recurring thyroid and lymph-node cancer with remarkable grace.' },
      { name: 'Steve, John & Elizabeth Clarkson', role: 'Lucas’s encouraging pilot friend and demanding yet loving farm parents.' },
      { name: 'Mark, Julia, Dr. Bates & Mama Jean', role: 'Supporting figures across hospital vigils and the tight-knit Alexandria community.' },
    ],
    themes: [
      'Silent endurance, duty, and unconditional paternal love',
      'Mental health stigma, childhood trauma, and compassionate caregiving',
      'Breaking generational cycles of domestic abuse',
      'Cultural/linguistic bridging (English and French rural Ontario)',
    ],
    literaryDevices: [
      'Frame Narrative (present-day ICU hospital vigil wrapping decades of flashback)',
      'Motifs (the red 1949 Studebaker, oak tree, butterflies/birds as spiritual hope)',
      'Third-Person Retrospective Storytelling',
      'Foreshadowing & Emotional Contrast',
    ],
    examTips: [
      'Remember why Lucas tells the story in the third person: to speak straight into comatose Lucy’s memory at Kingston/Alexandria hospital.',
      'Keep key locations and vehicles accurate: Alexandria, Kingston, the red 1949 Studebaker, and Mama Jean’s restaurant.',
      'Be clear on Richard’s illness (thyroid cancer returning in lymph nodes) and how Isabelle’s childhood abuse drives her depression.',
    ],
    freeLinks: [
      {
        label: 'Open Library Search & Catalog',
        url: 'https://openlibrary.org/search?q=Path+of+Lucas+Susanne+Bellefeuille',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Browse publication details and borrowable copies on Open Library.',
      },
      {
        label: 'Internet Archive Public Lookup',
        url: 'https://archive.org/search?query=Path+of+Lucas+Susanne+Bellefeuille',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Search Internet Archive holdings and study notes.',
      },
      {
        label: 'Literature PADI Chapter Breakdown',
        url: 'https://literaturepadi.com.ng/',
        accessType: 'Free Study Guide & Text',
        note: 'Read complete chapter summaries, character traits, and themes.',
      },
    ],
  },
  {
    id: 'lit-poetry-once-upon-time',
    title: 'Once Upon a Time',
    author: 'Gabriel Okara',
    category: 'African Poetry',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 Harmonized JAMB / WAEC African Poetry',
    setting: 'Post-colonial Nigeria (cultural transition between traditional warmth & modern hypocrisy)',
    overview:
      'In this poignant free-verse dramatic monologue, a father speaks wistfully to his young son about a lost era when laughter came genuinely from the heart and eyes. Mourning how Westernized modernity taught adults to wear hollow masks ("homeface, officeface, cocktailface"), he pleads with his son to help him unlearn artificial manners.',
    sections: [
      {
        heading: 'Stanzas 1–2',
        title: 'Heartfelt Warmth Lost to Empty Smiles',
        summary:
          'The speaker tells his son that people "once upon a time" laughed with both hearts and eyes, whereas today they laugh only with their teeth while their "ice-block-cold eyes" search behind his shadow. Even handshakes have turned hollow—left hands secretly probing empty pockets rather than offering genuine kinship.',
      },
      {
        heading: 'Stanzas 3–4',
        title: 'Shallow Hospitality & Wearing Many Faces',
        summary:
          'Polite phrases like "Feel at home! Come again" lose sincerity once doors slam shut after a few visits. Forced to conform to modern social duplicity, the speaker confesses he has learned to swap artificial expressions like dresses—putting on "homeface, officeface, streetface, hostface, cocktailface" complete with a mechanical "fixed portrait smile".',
      },
      {
        heading: 'Stanzas 5–7',
        title: 'Unlearning Duplicity & Plea for Innocence',
        summary:
          'Sickened by mechanical greetings ("Goodbye" meaning "Good riddance" and "Glad to meet you" without meaning it), the father turns back to his uncorrupted child. Realizing his mirror reflection now reveals only fangs like a snake’s, he begs his son to show him how to laugh and relearn sincerity as he did when he was young.',
      },
    ],
    characters: [
      { name: 'The Father (Speaker)', role: 'Self-aware parent disgusted by modern artificiality yet complicit in conforming to it.' },
      { name: 'The Son (Silent Listener)', role: 'Symbol of uncorrupted childhood innocence and authentic African warmth.' },
    ],
    themes: [
      'Hypocrisy and deceit in modern, materialistic society',
      'Cultural alienation and loss of traditional African communal warmth',
      'Childhood innocence as a redemptive mirror for corrupt adulthood',
    ],
    literaryDevices: [
      'Metaphor ("ice-block-cold eyes", "wearing faces like dresses", "cocktailface")',
      'Simile ("my laugh... shows only my teeth like a snake’s bare fangs")',
      'Repetition & Nostalgic Opening ("Once upon a time, son")',
      'Dramatic Monologue & Irony ("Feel at home... doors shut on me")',
    ],
    examTips: [
      'Be ready to identify the exact "faces" listed in Stanza 4: homeface, officeface, streetface, hostface, cocktailface.',
      'Understand why the speaker compares his smile to a "snake’s bare fangs" — hidden hostility disguised as politeness.',
    ],
    freeLinks: [
      {
        label: 'Literature PADI — Poem Text & Analysis',
        url: 'https://literaturepadi.com.ng/poem-once-upon-a-time-by-gabriel-okara/',
        accessType: 'Free Study Guide & Text',
        note: 'Read the full poem text and stanza overview on Literature PADI.',
      },
      {
        label: 'Literature PADI — Themes & Poetic Devices',
        url: 'https://literaturepadi.com.ng/themes-in-gabriel-okaras-once-upon-a-time/',
        accessType: 'Free Study Guide & Text',
        note: 'Detailed thematic and stylistic breakdown for JAMB/WAEC revision.',
      },
    ],
  },
  {
    id: 'lit-poetry-night',
    title: 'Night',
    author: 'Wole Soyinka',
    category: 'African Poetry',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 Harmonized JAMB / WAEC African Poetry',
    setting: 'Nocturnal landscape / introspective psychological space',
    overview:
      'Wole Soyinka’s tightly compressed lyric personifies Night not as gentle slumber, but as an overpowering, heavy elemental force with "serrated shadows" and a "jealous eye". Confronted by darkness and unseen "night children", the speaker surrenders humbly like coastal sand beneath a tidal wave.',
    sections: [
      {
        heading: 'Stanza 1',
        title: 'Heavy Weight & Surrender of the Speaker',
        summary:
          'Opening with "Your hand is heavy, Night, upon my brow," the speaker feels utterly weighed down by approaching darkness. Like sands yielding effortlessly to the rushing tide, he bows beneath night’s overwhelming physical and psychological pressure.',
      },
      {
        heading: 'Stanzas 2–3',
        title: 'Serrated Shadows & Mysterious Depths',
        summary:
          'Darkness descends through "serrated shadows through dank leaves" while the speaker stands stripped of ego, "drained" and vulnerable. Night shifts from external atmosphere into an intense inner force watching quietly with a "jealous eye" and eerie hush.',
      },
      {
        heading: 'Stanzas 4–5',
        title: 'Night Children & Plea for Concealment',
        summary:
          'In the closing movement, the speaker appeals to Night—"Hide me now, when night children haunt the earth"—seeking shelter until dawn’s "misty light" breaks. Darkness becomes both an unsettling threat and a protective refuge against evil forces roaming after dark.',
      },
    ],
    characters: [
      { name: 'The Introspective Speaker', role: 'Vulnerable observer kneeling in awe and humility before elemental darkness.' },
      { name: 'Personified Night & "Night Children"', role: 'Mighty, ambiguous natural force juxtaposed with sinister nocturnal forces.' },
    ],
    themes: [
      'Human vulnerability before overwhelming natural and cosmic forces',
      'The duality of darkness (terrifying isolation yet protective cover)',
      'Evil, spiritual peril, and yearning for dawn’s safety',
    ],
    literaryDevices: [
      'Apostrophe & Personification ("Your hand is heavy, Night, upon my brow", "jealous eye")',
      'Simile ("Submitting like the sands... to the tidal wave")',
      'Tactile & Visual Imagery ("serrated shadows", "dank leaves", "misty light")',
      'Alliteration & Enjambment creating a brooding, suspenseful rhythm',
    ],
    examTips: [
      'Memorize the key metaphor/simile in Stanza 1: "Your hand is heavy, Night" (personification) and "like the sands" (simile).',
      'Understand who the "night children" represent: nocturnal dangers, spiritual evil, or wicked human agents lurking in darkness.',
    ],
    freeLinks: [
      {
        label: 'Literature PADI — "Night" Full Poem & Notes',
        url: 'https://literaturepadi.com.ng/poem-night-by-wole-soyinka/',
        accessType: 'Free Study Guide & Text',
        note: 'Read the full lyric text and structural overview free online.',
      },
      {
        label: 'Literature PADI — Detailed Study Guide',
        url: 'https://literaturepadi.com.ng/study-guide-night-by-wole-soyinka/',
        accessType: 'Free Study Guide & Text',
        note: 'Deep dive into Soyinka’s imagery, diction, tone, and exam questions.',
      },
    ],
  },
  {
    id: 'lit-poetry-she-walks',
    title: 'She Walks in Beauty',
    author: 'Lord Byron (George Gordon)',
    category: 'Non-African Poetry',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 Harmonized JAMB / WAEC Non-African Poetry',
    setting: 'Romantic era reflection inspired by a ball in London (1814)',
    overview:
      'One of English Romanticism’s most celebrated lyrics, Byron’s three-stanza poem captures the serene grace of a woman whose outward beauty is inseparable from inward moral purity. Using a balanced ABABAB rhyme scheme, the poem reconciles contrasting forces—dark and bright, shadow and starlight.',
    sections: [
      {
        heading: 'Stanza 1',
        title: 'Harmony of Dark and Bright',
        summary:
          'Opening with the famous simile "She walks in beauty, like the night / Of cloudless climes and starry skies," Byron praises the seamless meeting of "dark and bright" in her eyes and complexion—producing a mellow radiance far softer and richer than harsh "gaudy day".',
      },
      {
        heading: 'Stanza 2',
        title: 'Grace Reflected in Mind and Hair',
        summary:
          'Even the slightest shift—one shade more or less—would spoil the delicate equilibrium playing across her "raven tress" and serene face. Every graceful feature subtly mirrors pure, tranquil thoughts dwelling cleanly within.',
      },
      {
        heading: 'Stanza 3',
        title: 'Outward Calm as Witness to Inner Innocence',
        summary:
          'Zooming in on her cheek and calm brow, the soft, expressive smiles proclaim days spent in goodness, "A mind at peace with all below, / A heart whose love is innocent!" Outward physical beauty is revealed as an index of virtuous character.',
      },
    ],
    characters: [
      { name: 'The Admiring Speaker', role: 'Contemplative Romantic observer revering spiritual and aesthetic perfection without selfish lust.' },
      { name: 'The Silent Muse', role: 'Composed woman embodying serene harmony of darkness, light, beauty, and innocence.' },
    ],
    themes: [
      'Harmony between outward physical beauty and inward moral purity',
      'Balance of opposites (darkness and light, shadow and radiance)',
      'Quiet dignity, innocence, and transcendent admiration',
    ],
    literaryDevices: [
      'Simile & Paradox ("like the night of cloudless climes and starry skies"; harmonious dark and bright)',
      'Antithesis ("gaudy day" vs. "mellow’d to that tender light"; "one shade the more, one ray the less")',
      'Synecdoche & Visual Imagery ("raven tress", "cheek", "brow", "pure, how dear their dwelling-place")',
      'Regular Form (3 sestets, iambic tetrameter, ABABAB rhyme scheme)',
    ],
    examTips: [
      'Know the exact stanza structure: 3 stanzas of 6 lines each (sestets) in iambic tetrameter with ABABAB / CDCDCD / EFEFEF rhyme.',
      'Note the contrast in Stanza 1: Heaven denies "gaudy day" that tender light found in her dark-bright beauty.',
    ],
    freeLinks: [
      {
        label: 'Poetry Foundation — Full Free Poem Text',
        url: 'https://www.poetryfoundation.org/poems/43844/she-walks-in-beauty',
        accessType: 'Full Free Text (Public Domain)',
        note: 'Read the complete verified text of Lord Byron’s poem on Poetry Foundation.',
      },
      {
        label: 'Open Library Romantic Poetry Collections',
        url: 'https://openlibrary.org/search?q=Lord+Byron+She+Walks+in+Beauty',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Explore annotated anthologies of Lord Byron’s works.',
      },
    ],
  },
  {
    id: 'lit-poetry-nuns-priest',
    title: "The Nun's Priest's Tale (Shortened)",
    author: 'Geoffrey Chaucer',
    category: 'Non-African Poetry',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 Harmonized JAMB / WAEC Non-African Poetry',
    setting: 'A poor widow’s modest English cottage yard (Medieval England)',
    overview:
      'From Geoffrey Chaucer’s classic *The Canterbury Tales*, this sparkling mock-heroic beast fable elevates humble barnyard chickens into grand epic heroes. Proud rooster Chanticleer ignores his prophetic dream, falls prey to flattering fox Daun Russell, and ultimately saves himself through quick wit—delivering sharp satire on vanity and sweet-tongued flattery.',
    sections: [
      {
        heading: 'Section 1',
        title: 'The Poor Widow & Majestic Chanticleer',
        summary:
          'A frugal elderly widow lives peacefully with her two daughters and modest livestock in a soot-stained cottage. Her prize possession is Chanticleer, a dazzling, coral-combed rooster unmatched in crowing accuracy, who rules over seven devoted hens—chief among them graceful Lady Pertelote.',
      },
      {
        heading: 'Section 2',
        title: 'The Terrifying Dream & Debate on Nightmares',
        summary:
          'Chanticleer wakes groaning from a nightmare of a reddish-yellow hound-like beast trying to seize him. Pragmatic Pertelote scolds his cowardice, blaming indigestion ("red choler") and prescribing garden laxatives, while Chanticleer counters with scholarly classical authorities proving dreams truly foretell doom—yet forgets his own warning once charmed by Pertelote’s beauty.',
      },
      {
        heading: 'Section 3',
        title: 'Daun Russell’s Flattery & the Seizure',
        summary:
          'Sly fox Daun Russell ("col-fox") lurks among the cabbages and traps Chanticleer using shameless flattery—praising his late father’s miraculous singing while standing on tiptoe with shut eyes. Eager to prove himself superior, Chanticleer closes his eyes and stretches his neck to crow, allowing the fox to clamp his jaws around his throat and bolt toward the woods amid chaotic barnyard pursuit.',
      },
      {
        heading: 'Section 4',
        title: 'Chanticleer’s Clever Escape & Moral Lesson',
        summary:
          'Pinned in the fox’s mouth with the widow, dogs, geese, and bees chasing behind, quick-witted Chanticleer urges Daun Russell to taunt their pursuers aloud. Momentarily driven by pride, the fox opens his jaws to shout back—instantly freeing Chanticleer to fly safely up a high tree. Both characters extract Chaucer’s famous warning: never shut your eyes to smooth flattery, and never speak recklessly when silence keeps you safe.',
      },
    ],
    characters: [
      { name: 'Chanticleer', role: 'Vain, learned, regal rooster undone by flattery yet rescued by fast thinking.' },
      { name: 'Lady Pertelote', role: 'Practical, sharp-tongued hen who dismisses prophetic dreams as physical indigestion.' },
      { name: 'Daun Russell (The Fox)', role: 'Cunning deceiver whose own momentary pride costs him his dinner.' },
      { name: 'The Poor Widow & Nun’s Priest', role: 'Humble cottage owner contrasting with the Priest’s mock-epic narrative voice.' },
    ],
    themes: [
      'Danger of vanity and gullibility to smooth flattery',
      'Dreams, fate versus free will, and ignoring inner warnings',
      'Satire of medieval courtly chivalry and scholastic arrogance',
      'Quick wit triumphing over brute entrapment',
    ],
    literaryDevices: [
      'Mock-Heroic / Beast Fable (treating barnyard animals with epic classical dignity)',
      'Satire & Irony (Pertelote prescribing herbs for a true prophetic dream)',
      'Rhyming Couplets (iambic pentameter heroic couplets in Middle/Modernized versions)',
      'Allusion (references to Cato, Macrobius, Troy, and Nero)',
    ],
    examTips: [
      'Know the double moral at the end: "He who shuts his eyes when he should see" (Chanticleer) vs. "He who chatters when he should hold his peace" (Fox).',
      'Identify why the style is "mock-heroic": grand tragic allusions applied humorously to chickens in a farmyard.',
    ],
    freeLinks: [
      {
        label: 'Wikisource — Full Free Text of The Nun’s Priest’s Tale',
        url: 'https://en.wikisource.org/wiki/The_Canterbury_Tales_of_Geoffrey_Chaucer/Nun%27s_Priest%27s_Tale',
        accessType: 'Full Free Text (Public Domain)',
        note: 'Read the complete verse tale online free via Wikisource.',
      },
      {
        label: 'Harvard Chaucer Portal — Text & Modern Glosses',
        url: 'https://chaucer.fas.harvard.edu/content/77-prologue-tale-and-epilogue-nuns-priest',
        accessType: 'Full Free Text (Public Domain)',
        note: 'Harvard University academic edition with line-by-line modern English glosses.',
      },
      {
        label: 'Project Gutenberg Canterbury Tales',
        url: 'https://www.gutenberg.org/',
        accessType: 'Full Free Text (Public Domain)',
        note: 'Download complete modernized and classic Canterbury Tales editions free.',
      },
    ],
  },
  {
    id: 'lit-poetry-companions',
    title: 'Syllabus Companion Poems (African & Non-African)',
    author: 'Osundare, Kamara, Afriyie-Vidza, Cheney-Coker, Adcock & Gibson',
    category: 'African Poetry',
    department: 'Art',
    subject: 'Literature in English',
    jambStatus: '2026–2030 JAMB / WAEC Additional Prescribed Poems',
    setting: 'Post-colonial Africa & Modern Urban/Rural Britain',
    overview:
      'Alongside Gabriel Okara, Wole Soyinka, Lord Byron, and Geoffrey Chaucer, the current harmonized West African Literature syllabus prescribes six essential companion poems testing political apathy, linguistic resilience, beauty of elders, maritime exile, bureaucratic absurdity, and grief.',
    sections: [
      {
        heading: 'African Poem 1',
        title: 'Not My Business — Niyi Osundare',
        summary:
          'Through stark refrains ("What business of mine is it / So long they don’t take the yam / From my savouring mouth?"), Osundare indicts selfish civic apathy as neighbours Akanni, Danladi, and Chinwe are abducted by oppressive thugs—until a knock finally lands on the silent narrator’s own door.',
      },
      {
        heading: 'African Poem 2',
        title: 'New Tongue — Elizabeth L.A. Kamara',
        summary:
          'Kamara celebrates reclaiming authentic African identity and post-war voice—rejecting borrowed silence to forge a resilient "new tongue" rooted in cultural memory, dignity, and collective endurance.',
      },
      {
        heading: 'African Poem 3',
        title: 'Hearty Garlands — S.O.H. Afriyie-Vidza',
        summary:
          'A celebratory tribute honouring quiet, unsung everyday heroes—mothers, labourers, and elders—weaving "hearty garlands" of gratitude for humble perseverance often ignored by official history.',
      },
      {
        heading: 'African Poem 4',
        title: 'The Breast of the Sea — Syl Cheney-Coker',
        summary:
          'Drawing on Sierra Leone’s Atlantic coastline and histories of exile and sorrow, Cheney-Coker uses rich maritime imagery to explore longing, ancestral memory, and spiritual nourishment amidst upheaval.',
      },
      {
        heading: 'Non-African Poem 1',
        title: 'The Telephone Call — Fleur Adcock',
        summary:
          'In dark comic satire, a caller notifies the speaker he has won a massive lottery—only to insist the prize exists purely as a "feeling" without money. Adcock mocks hollow modern illusions, psychological manipulation, and commercialized hope.',
      },
      {
        heading: 'Non-African Poem 2',
        title: 'The Stone — Wilfrid Wilson Gibson',
        summary:
          'Narrated by a stonecutter asked by a grieving woman to carve a headstone for her dead quarry-worker lover ("Cut me a stone... Three nights since he died"), the ballad turns on haunting silence and sudden tragic stillness—ending as the woman quietly joins her beloved in death.',
      },
    ],
    characters: [
      { name: 'Akanni, Danladi & Chinwe', role: 'Abducted citizens in "Not My Business" whose fates expose the narrator’s fatal complacency.' },
      { name: 'The Quarryman’s Bereaved Bride & Stonecutter', role: 'Silent tragic figures in Wilfrid Wilson Gibson’s "The Stone".' },
    ],
    themes: [
      'Civic responsibility versus fatal selfishness ("Not My Business")',
      'Cultural reclamation and voice ("New Tongue", "The Breast of the Sea")',
      'Modern material illusion ("The Telephone Call") and silent grief ("The Stone")',
    ],
    literaryDevices: [
      'Refrain & Irony ("What business of mine is it..." in Osundare)',
      'Dramatic Dialogue & Ballad Repetition (Gibson’s "The Stone")',
      'Satirical Dialogue & Anti-climax (Adcock’s "The Telephone Call")',
    ],
    examTips: [
      'For "Not My Business", memorize the exact sequence of victims: Akanni (beat up & bundled into a jeep), Danladi (dragged to prison), Chinwe (sacked without query), and finally the narrator.',
      'For "The Telephone Call", remember the ironic twist: the company sells "a state of mind" instead of cash.',
    ],
    freeLinks: [
      {
        label: 'Literature PADI — Full Harmonized Poetry Index',
        url: 'https://literaturepadi.com.ng/',
        accessType: 'Free Study Guide & Text',
        note: 'Find individual line-by-line analyses for all 2026–2030 WAEC/JAMB poems.',
      },
      {
        label: 'Open Library Poetry Anthologies',
        url: 'https://openlibrary.org/subjects/poetry',
        accessType: 'Free Library Borrow / Catalog',
        note: 'Browse public poetry collections by African and British poets.',
      },
    ],
  },
];
