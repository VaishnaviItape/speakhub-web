export interface SpeakHubCourseCatalogItem {
  slug: string;
  courseName: string;
  shortTitle: string;
  tagline: string;
  description: string;
  duration: string;
  mode: 'online' | 'offline';
  modeLabel: string;
  monthlyFee: number;
  offlineOneTimeFee: number;
  hasInstallments: boolean;
  offlineInstallmentFee: number;
  installmentsCount: number;
  installmentAmount: number;
  demoVideoUrl: string;
  ageGroup: string;
  accentColor: string;
  cardGradient: string;
  badgeBg: string;
  highlights: string[];
  iconKey: 'foundation' | 'abacus' | 'phonics' | 'junior' | 'advance' | 'vocabulary';
}

export const ACADEMY_INFO = {
  name: 'Speak Hub Academy',
  subtitle: 'Offline & Online Spoken English Classes',
  founderName: 'Mr. Santosh Vitthal Nalawade',
  founderCredentials: 'B.A., M.A., LL.B., CTE',
  founderQuote:
    '“English is easier to learn and speak than it sounds difficult. Our fear makes it more difficult. This is the time to overcome your fear and Speak Hub Academy will teach you and makes it easier for you to learn and speak English.”',
  phone: '+91-99709-64742',
  phoneRaw: '919970964742',
  email: 'speakhubgallery@gmail.com',
  youtubeUrl: 'https://youtube.com/@speakhubacademy?si=ZSnvnh5MzSqXPrpM',
  youtubeHandle: 'Youtube.Com.Speakhubacademy',
  googleReviewsUrl: 'https://share.google/H2p8HlAzaLOoTH49N',
  location: 'Warje-Malwadi, Pune, Maharashtra',
  facultyTeam: [
    'Santosh Sir (Founder)',
    'Abhishek Sir',
    'Shweta Ma’am',
    'Gayatri Ma’am',
    'Vaishnavi Ma’am',
    'Pramila Ma’am',
  ],
  youtubeVideos: [
    {
      id: 'yt-1',
      title: 'Speak Hub Spoken English & Fluency Masterclass',
      category: 'New Batch Demo',
      duration: '15 min',
      url: 'https://youtu.be/Uhg80b2TJVs?si=38ohmD_0kXfjgDhl',
    },
    {
      id: 'yt-2',
      title: 'English Speaking Practice & Pronunciation Guide',
      category: 'Spoken English',
      duration: '20 min',
      url: 'https://youtu.be/nFfnnaJFV_U?si=ckhBwk4sW1mYbZQw',
    },
    {
      id: 'yt-3',
      title: 'Public Speaking, Confidence & Grammar Essentials',
      category: 'Masterclass',
      duration: '18 min',
      url: 'https://youtu.be/Rax0DFWQ5qc?si=a6MQlguJSlIIbWol',
    },
    {
      id: 'yt-4',
      title: 'Grocer & Customer Conversation',
      category: 'Daily Conversation',
      duration: '18 min',
      url: 'https://youtu.be/dA5qExik1Q4?si=IPRSxQibhLvupI1Q',
    },
  ],
};

export const OFFICIAL_SPEAKHUB_COURSES: SpeakHubCourseCatalogItem[] = [
  {
    slug: 'foundation',
    courseName: 'Foundation - Spoken English',
    shortTitle: 'Foundation',
    tagline: 'Overcome hesitation & build daily English fluency from Day 1',
    description:
      'Designed for beginners, school/college students, and homemakers. Master Present To Be forms, all 12 Tenses, bilingual Marathi-to-English sentence construction, daily vocabulary, and practical speaking sessions.',
    duration: '3 Months',
    mode: 'online',
    modeLabel: 'Online & Offline',
    monthlyFee: 1000,
    offlineOneTimeFee: 4000,
    hasInstallments: true,
    offlineInstallmentFee: 4000,
    installmentsCount: 2,
    installmentAmount: 2000,
    demoVideoUrl: 'https://youtu.be/Uhg80b2TJVs?si=38ohmD_0kXfjgDhl',
    ageGroup: 'Beginners & All Ages',
    accentColor: '#2E86DE',
    cardGradient: 'linear-gradient(145deg, #2E86DE 0%, #1B4F9C 100%)',
    badgeBg: '#E0F2FE',
    highlights: [
      'Bilingual Marathi + English daily notes (Day-by-Day curriculum)',
      'Present To Be, Tenses & Negative Sentence mastery',
      'Daily 20-min live conversation practice & Saturday games',
      'Personal attention for every beginner learner',
    ],
    iconKey: 'foundation',
  },
  {
    slug: 'abacus',
    courseName: 'Abacus Mental Arithmetic',
    shortTitle: 'Abacus',
    tagline: 'Supercharge mental math speed, memory & concentration',
    description:
      'Structured Abacus training in Warje, Pune & Online that turns mathematics into a fun visual game. Builds rapid mental calculation, photographic memory, sharp focus, and academic confidence.',
    duration: 'Level-wise (3 Months / Level)',
    mode: 'offline',
    modeLabel: 'Offline & Online',
    monthlyFee: 800,
    offlineOneTimeFee: 4000,
    hasInstallments: true,
    offlineInstallmentFee: 4000,
    installmentsCount: 2,
    installmentAmount: 2000,
    demoVideoUrl: 'https://youtube.com/@speakhubacademy?si=ZSnvnh5MzSqXPrpM',
    ageGroup: 'Kids (5 – 14 Years)',
    accentColor: '#48A942',
    cardGradient: 'linear-gradient(145deg, #57B847 0%, #2E7D32 100%)',
    badgeBg: '#DCFCE7',
    highlights: [
      'Lightning-fast mental addition, subtraction & multiplication',
      'Visual brain activation & focus-building exercises',
      'Weekly speed quizzes & creative math games',
      '100% child-friendly pedagogy & regular assessments',
    ],
    iconKey: 'abacus',
  },
  {
    slug: 'phonics',
    courseName: 'Phonics (3 Levels)',
    shortTitle: 'Phonics',
    tagline: 'Read, spell & pronounce English words independently with joy',
    description:
      'Pune’s loved 3-level Phonics program helping young kids decode 42 letter sounds, blend vowels & consonants, read full English story sentences smoothly, and spell tricky words confidently.',
    duration: '3 Levels (6 Months)',
    mode: 'offline',
    modeLabel: 'Offline & Online',
    monthlyFee: 900,
    offlineOneTimeFee: 4500,
    hasInstallments: true,
    offlineInstallmentFee: 4500,
    installmentsCount: 2,
    installmentAmount: 2250,
    demoVideoUrl: 'https://youtu.be/nFfnnaJFV_U?si=ckhBwk4sW1mYbZQw',
    ageGroup: 'Kids (4 – 10 Years)',
    accentColor: '#E11D48',
    cardGradient: 'linear-gradient(145deg, #E11D48 0%, #9F1239 100%)',
    badgeBg: '#FFE4E6',
    highlights: [
      'Structured 3-Level Jolly Phonics sound & blending system',
      'Independent English reading & pronunciation clarity',
      'Interactive flashcards, storytelling & writing drills',
      'Loved by Warje parents & taught with warm care',
    ],
    iconKey: 'phonics',
  },
  {
    slug: 'junior-spoken',
    courseName: 'Junior Spoken English',
    shortTitle: 'Junior Spoken',
    tagline: 'Confident English speaking & stage courage for school students',
    description:
      'Tailored for young learners and school students to speak English naturally with friends, teachers, and parents. Combines grammar foundations with Saturday games, storytelling, and creative debates.',
    duration: '3 Months',
    mode: 'offline',
    modeLabel: 'Offline & Online',
    monthlyFee: 900,
    offlineOneTimeFee: 4000,
    hasInstallments: true,
    offlineInstallmentFee: 4000,
    installmentsCount: 2,
    installmentAmount: 2000,
    demoVideoUrl: 'https://youtu.be/dA5qExik1Q4?si=IPRSxQibhLvupI1Q',
    ageGroup: 'Students (7 – 15 Years)',
    accentColor: '#F5B82E',
    cardGradient: 'linear-gradient(145deg, #F5B82E 0%, #D97706 100%)',
    badgeBg: '#FEF3C7',
    highlights: [
      'Every Saturday fun games, quizzes & activity clubs',
      'Everyday school & home English conversations',
      'Stage confidence, reading aloud & vocabulary building',
      'Supportive small batches with individual attention',
    ],
    iconKey: 'junior',
  },
  {
    slug: 'advance-english',
    courseName: 'Advance English & Interview Prep',
    shortTitle: 'Advance English',
    tagline: 'Corporate communication, American vocabulary, GD & interviews',
    description:
      'Built for college graduates, job seekers, and working professionals aiming for corporate excellence. Covers 20+ minute fluent debates, Group Discussions, American phrases & tone, and mock interviews.',
    duration: '3 Months',
    mode: 'online',
    modeLabel: 'Online & Offline',
    monthlyFee: 1500,
    offlineOneTimeFee: 5000,
    hasInstallments: true,
    offlineInstallmentFee: 5000,
    installmentsCount: 2,
    installmentAmount: 2500,
    demoVideoUrl: 'https://youtu.be/Rax0DFWQ5qc?si=a6MQlguJSlIIbWol',
    ageGroup: 'Youth & Professionals',
    accentColor: '#4F46E5',
    cardGradient: 'linear-gradient(145deg, #4F46E5 0%, #312E81 100%)',
    badgeBg: '#E0E7FF',
    highlights: [
      'Group Discussions (GD), Debates & Presentation skills',
      'American vocabulary, idioms & natural fluency tone',
      'HR & Technical Interview preparation with mock drills',
      'Grammar polishing & real-world corporate roleplays',
    ],
    iconKey: 'advance',
  },
  {
    slug: 'vocabulary-building',
    courseName: 'Vocabulary Building & Word Power',
    shortTitle: 'Vocabulary Building',
    tagline: 'Master daily English & American vocabulary, idioms & expressions',
    description:
      'Boost your spoken and written expression with structured daily word banks, Marathi-to-English meanings, idioms, phrasal verbs, synonyms, pronunciation practice, and weekly vocabulary quizzes.',
    duration: '2 Months',
    mode: 'online',
    modeLabel: 'Online & Offline',
    monthlyFee: 800,
    offlineOneTimeFee: 3500,
    hasInstallments: true,
    offlineInstallmentFee: 3500,
    installmentsCount: 2,
    installmentAmount: 1750,
    demoVideoUrl: 'https://youtube.com/@speakhubacademy?si=ZSnvnh5MzSqXPrpM',
    ageGroup: 'Students & Adults',
    accentColor: '#0D9488',
    cardGradient: 'linear-gradient(145deg, #0D9488 0%, #0F766E 100%)',
    badgeBg: '#CCFBF1',
    highlights: [
      'Daily themed vocabulary & Marathi-to-English word power',
      'American phrases, idioms, synonyms & phrasal verbs',
      'Accurate pronunciation & spelling confidence drills',
      'Weekly word quizzes & Saturday speaking games',
    ],
    iconKey: 'vocabulary',
  },
];

// Authentic curriculum excerpt from Speak Hub Academy Day-32 PDF
export const PDF_SAMPLE_LESSON = {
  dayBadge: 'Day - 32',
  topicTitle: 'I - मी',
  definitionTitle: 'Definition - व्याख्या',
  definitionEn: 'I - “Am” is a helping verb used with “I” in the Present To Be Form.',
  definitionMr: 'I - Present To Be Form मध्ये “I” सोबत “am” हे Helping Verb वापरतात.',
  sectionTitle: 'I - Negative Sentences',
  sentences: [
    {
      id: 1,
      role: 'Boy',
      emoji: '👦',
      affirmativeEn: '1. I am a boy.',
      affirmativeMr: 'मी मुलगा आहे.',
      negativeEn: 'I am not a boy.',
      negativeMr: 'मी मुलगा नाही.',
      accent: '#2E86DE',
    },
    {
      id: 2,
      role: 'Girl',
      emoji: '👧',
      affirmativeEn: '2. I am a girl.',
      affirmativeMr: 'मी मुलगी आहे.',
      negativeEn: 'I am not a girl.',
      negativeMr: 'मी मुलगी नाही.',
      accent: '#E11D48',
    },
    {
      id: 3,
      role: 'Doctor',
      emoji: '🩺',
      affirmativeEn: '3. I am a doctor.',
      affirmativeMr: 'मी डॉक्टर आहे.',
      negativeEn: 'I am not a doctor.',
      negativeMr: 'मी डॉक्टर नाही.',
      accent: '#48A942',
    },
    {
      id: 4,
      role: 'Teacher',
      emoji: '👩‍🏫',
      affirmativeEn: '4. I am a teacher.',
      affirmativeMr: 'मी शिक्षिका आहे.',
      negativeEn: 'I am not a teacher.',
      negativeMr: 'मी शिक्षिका नाही.',
      accent: '#F59E0B',
    },
  ],
  professionsTitle: 'Profession - व्यवसाय',
  professions: [
    { num: 1, en: 'Farmer', mr: 'शेतकरी', icon: '🌾' },
    { num: 2, en: 'Driver', mr: 'चालक', icon: '🚗' },
    { num: 3, en: 'Lawyer', mr: 'वकील', icon: '⚖️' },
    { num: 4, en: 'Chef', mr: 'स्वयंपाकी', icon: '👨‍🍳' },
    { num: 5, en: 'Plumber', mr: 'प्लंबर', icon: '🔧' },
    { num: 6, en: 'Scientist', mr: 'शास्त्रज्ञ', icon: '🔬' },
    { num: 7, en: 'Pilot', mr: 'वैमानिक', icon: '✈️' },
    { num: 8, en: 'Businessman', mr: 'व्यावसायिक', icon: '💼' },
    { num: 9, en: 'Singer', mr: 'गायक / गायिका', icon: '🎤' },
    { num: 10, en: 'Shopkeeper', mr: 'दुकानदार', icon: '🏪' },
  ],
};
