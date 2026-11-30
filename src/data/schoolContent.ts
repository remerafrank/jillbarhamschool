import type { Announcement, CampusEvent, LeadershipMember, Program } from '../types';

export type StaffMember = LeadershipMember;

export const SCHOOL_INFO = {
  name: 'Jill Barham TSS',
  fullName: 'Jill Barham Technical Secondary School',
  dioceseEn: 'Anglican Church of Rwanda · Diocese of Cyangugu',
  dioceseKin: 'Itorero Angilikani mu Rwanda · Diyosezi ya Cyangugu',
  phone: '+250 784 931 009',
  email: 'jillbarhamtss@gmail.com',
  instagram: 'jillbarhamtss',
  youtube: 'Jill Barham Tss',
  locationEn: 'Cyangugu, Rusizi District, Western Province, Rwanda',
  locationKin: 'Cyangugu, Akarere ka Rusizi, Intara y’Iburengerazuba, Rwanda',
  babyeyiPdfUrl: '/assets/babyeyi.pdf',
  stats: [
    { value: '500', labelEn: 'Total Students', labelKin: 'Abanyeshuri Bose' },
    { value: '250', labelEn: 'Boys Enrolled', labelKin: 'Abahungu' },
    { value: '250', labelEn: 'Girls Enrolled', labelKin: 'Abakobwa' },
    { value: '18', labelEn: 'Faculty & Staff', labelKin: 'Abakozi n’Abayobozi' },
  ],
  partners: [
    {
      name: 'Anglican Church of Rwanda — Diocese of Cyangugu',
      nameKin: 'Itorero Angilikani mu Rwanda — Diyosezi ya Cyangugu',
      logoUrl: '/assets/partner-anglican.png',
    },
    {
      name: 'Rwanda TVET Board (RTB)',
      nameKin: 'Ikigo cy’Igihugu Gishinzwe Imyuga n’Ubumenyingiro (RTB)',
      logoUrl: '/assets/partner-rtb.jpg',
    },
  ],
};

export const LEADERSHIP_STAFF: LeadershipMember[] = [
  {
    id: 'chance',
    name: 'Chance Kyokwijuka',
    roleEn: 'Head Mistress',
    roleKin: 'Umuyobozi w’Ikigo',
    email: 'kyokwijukachance@gmail.com',
    imageUrl: '/assets/staff-chance.jpg',
    bioEn: 'Leads school strategy, community partnerships with the Diocese of Cyangugu, and academic quality across all TVET levels.',
    bioKin: 'Ayobora iterambere ry’ikigo, ubufatanye na Diyosezi ya Cyangugu, n’ireme ry’uburezi mu mashami yose.',
    displayOrder: 1,
  },
  {
    id: 'oscar',
    name: 'Oscar Uzayisenga',
    roleEn: 'Dean of Studies',
    roleKin: 'Ushinzwe Amasomo (DOS)',
    email: 'uzayisengaoscar@gmail.com',
    imageUrl: '/assets/staff-oscar.jpg',
    bioEn: 'Oversees RTB curriculum delivery, laboratory practicums, student industrial attachments, and national assessment readiness.',
    bioKin: 'Akurikirana integanyanyigisho za RTB, amasomo ngiro, imenyerezamwuga, n’imyiteguro y’ibizamini bya Leta.',
    displayOrder: 2,
  },
  {
    id: 'apouline',
    name: 'Apouline',
    roleEn: 'School Bursar',
    roleKin: 'Ushinzwe Umutungo',
    email: 'apouline29948@gmail.com',
    imageUrl: '/assets/staff-apouline.jpg',
    bioEn: 'Manages school tuition accounts, parent circular communications, and student financial transparency.',
    bioKin: 'Acunga umutungo w’ikigo, imisanzu y’abanyeshuri, n’itumanaho ku bijyanye n’ubwishyu.',
    displayOrder: 3,
  },
  {
    id: 'phenias',
    name: 'Phenias',
    roleEn: 'Dean of Discipline',
    roleKin: 'Ushinzwe Imyitwarire',
    email: 'phenias@gmail.com',
    imageUrl: '/assets/staff-phenias.jpg',
    bioEn: 'Supports student wellbeing, campus safety, boarding life, and inclusive community conduct.',
    bioKin: 'Atera inkunga imibereho myiza y’abanyeshuri, umutekano ku kigo, n’imyitwarire iboneye.',
    displayOrder: 4,
  },
];

export const DEFAULT_PROGRAMS: Program[] = [
  {
    id: 'prog-nit',
    code: 'NIT',
    name: 'Networking & Internet Technology',
    nameKin: 'Ikoranabuhanga rya Mudasobwa (NIT)',
    division: 'TVET Trades',
    levels: 'Level 3 · Level 4 · Level 5 · S4–S6',
    summary:
      'Equips students with practical skills in network architecture, routing and switching, cybersecurity fundamentals, IoT sensors, and cloud systems administration.',
    summaryKin:
      'Kwiga Networking and Internet Technology muri Jill Barham TSS biguha ubumenyi mubyerekeye ikoranabuhanga, imiyoboro ya interineti, n’umutekano w’amakuru.',
    outcomes: 'IT Support Technician, Network Administrator, Systems Analyst',
    facultyLead: 'Oscar Uzayisenga',
    ratioLabel: '1:18 Lab Ratio',
    imageUrl: '/assets/trade-nit.jpg',
  },
  {
    id: 'prog-tor',
    code: 'TOR',
    name: 'Tourism & Sustainable Hospitality',
    nameKin: 'Ubukerarugendo Burambye (TOR)',
    division: 'TVET Trades',
    levels: 'Level 3 · Level 4 · Level 5 · S4–S6',
    summary:
      'Prepares students for Rwanda’s growing eco-tourism sector through tour guiding, sustainable travel operations, customer relations, and cultural heritage management.',
    summaryKin:
      'Kwiga Tourism muri Jill Barham TSS biguha amahirwe yo kumenya ibijyanye n’ubukerarugendo, umuco, n’uburyo bwo kwakira abashyitsi.',
    outcomes: 'Eco-Tourism Guide, Travel Operations Coordinator, Hospitality Officer',
    facultyLead: 'Academic Tourism Faculty',
    ratioLabel: '1:22 Studio Ratio',
    imageUrl: '/assets/trade-tor.jpg',
  },
  {
    id: 'prog-fbo',
    code: 'FBO',
    name: 'Food & Beverage Operations',
    nameKin: 'Ubuhanga mu Guteka no Kwakira Abashyitsi (FBO)',
    division: 'TVET Trades',
    levels: 'Level 3 · Level 4 · Level 5 · Short Course',
    summary:
      'Hands-on training in culinary arts, menu planning, food safety standards, banquet service, and hospitality floor management in our campus training kitchen.',
    summaryKin:
      'Kwiga Food and Beverages muri Jill Barham TSS bigufasha kumenya byinshi mu guteka, gutegura amafunguro, no kwakira neza abashyitsi.',
    outcomes: 'Culinary Supervisor, Hospitality Manager, Catering Specialist',
    facultyLead: 'Hospitality & Culinary Unit',
    ratioLabel: '1:15 Kitchen Ratio',
    imageUrl: '/assets/trade-fbo.jpg',
  },
  {
    id: 'prog-acc',
    code: 'ACC',
    name: 'Accounting & Financial Management',
    nameKin: 'Icungamutungo n’Ibaruramari (ACC)',
    division: 'TVET Trades',
    levels: 'Level 3 · Level 4 · Level 5 · S4–S6',
    summary:
      'Builds rigorous competencies in financial reporting, double-entry bookkeeping, auditing, tax compliance, and organizational budget planning.',
    summaryKin:
      'Kwiga Accounting muri Jill Barham TSS biguha ubumenyi mu bijyanye no kubara no gucunga umutungo mu bigo bya Leta n’ibyigenga.',
    outcomes: 'Junior Accountant, Audit Assistant, Financial Administrator',
    facultyLead: 'Commerce & Finance Department',
    ratioLabel: '1:24 Class Ratio',
    imageUrl: '/assets/trade-acc.jpg',
  },
];

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-admissions-2026',
    title: 'Admissions Open for Academic Term — Apply Online or Download Babyeyi Circular',
    titleKin: 'Kwiyandikisha Birafunguye — Iyandikishe Kuri Murandasi Cyangwa Umanure Babyeyi',
    summary:
      'Prospective students for NIT, Tourism, Food & Beverage Operations, and Accounting (Levels 3–5 & Short Courses) can now submit their application online through our accessible admissions portal.',
    summaryKin:
      'Abanyeshuri bifuza kwiga mu mashami ya NIT, Tourism, FBO na Accounting barashobora kwiyandikisha baciye kuri uru rubuga.',
    priority: 'urgent',
    category: 'Admissions',
    active: true,
    authorUid: 'system-seed',
  },
  {
    id: 'ann-nyungwe-lab',
    title: 'NIT & Tourism Field Research Trip to Nyungwe Nziza Ecolodge',
    titleKin: 'Urugendo Shuri muri Pariki ya Nyungwe (Kitabi)',
    summary:
      'Students conducted hands-on ultrasonic sensor experiments alongside conservation workshops with local lodge staff in Kitabi.',
    summaryKin:
      'Abanyeshuri bakoze ubushakashatsi bukoresha ibikoresho by’ikoranabuhanga n’inyigisho ku kubungabunga ibidukikije.',
    priority: 'news',
    category: 'Academics',
    active: true,
    authorUid: 'system-seed',
  },
  {
    id: 'ann-babyeyi-circular',
    title: 'Updated Parent Circular (Babyeyi) Available for Download',
    titleKin: 'Itangazo Rigenewe Ababyeyi (Babyeyi) Rirahari',
    summary:
      'Families can download the official Babyeyi fee schedule and boarding checklist PDF directly from the Admissions or About pages.',
    summaryKin:
      'Ababyeyi barashobora kumanura inyandiko ya Babyeyi irimo amabwiriza n’ibikenewe ku kigo.',
    priority: 'notice',
    category: 'Administration',
    active: true,
    authorUid: 'system-seed',
  },
];

export const DEFAULT_EVENTS: CampusEvent[] = [
  {
    id: 'evt-open-day',
    title: 'Prospective Families Campus Tour & Trade Showcase',
    titleKin: 'Umunsi wo Gusura Ikigo no Kureba Amashami',
    category: 'community',
    eventDate: '2026-12-12',
    timeLabel: '09:00 – 13:00 CAT',
    location: 'Jill Barham TSS Main Campus, Cyangugu',
    accessibilityNotes: 'Step-free courtyard access; English & Kinyarwanda guides available.',
    description:
      'Meet Head Mistress Chance Kyokwijuka and faculty leads, tour the Networking lab and Culinary training kitchen, and receive on-site admissions guidance.',
    featured: true,
    authorUid: 'system-seed',
  },
  {
    id: 'evt-sensors-lab',
    title: 'Practical IoT & Ultrasonic Sensors Workshop (NIT)',
    titleKin: 'Amahugurwa ku Ikoranabuhanga rya Sensors (NIT)',
    category: 'academic',
    eventDate: '2026-12-18',
    timeLabel: '14:00 – 16:30 CAT',
    location: 'Computer & Networking Lab',
    accessibilityNotes: 'Seated lab benches with large-print circuit schematics.',
    description:
      'Level 4 and Level 5 Networking students demonstrate embedded distance sensing projects inspired by our Kitabi field practicum.',
    featured: true,
    authorUid: 'system-seed',
  },
  {
    id: 'evt-talent-show',
    title: 'Annual Student Talent Show & Cultural Showcase',
    titleKin: 'Igitaramo cy’Impano z’Abanyeshuri',
    category: 'arts',
    eventDate: '2027-01-27',
    timeLabel: '15:00 – 18:00 CAT',
    location: 'School Assembly Hall',
    accessibilityNotes: 'Ground-floor seating reserved for elders and mobility-assisted guests.',
    description:
      'Celebrating student music, traditional dance, spoken word, and culinary hospitality hosted by our FBO & Tourism clubs.',
    featured: true,
    authorUid: 'system-seed',
  },
  {
    id: 'evt-interhouse-sports',
    title: 'Diocese Inter-School Athletics & Football Friendly',
    titleKin: 'Imikino Ihuje Ibigo bya Diyosezi',
    category: 'athletics',
    eventDate: '2027-02-06',
    timeLabel: '10:00 – 16:00 CAT',
    location: 'Cyangugu Sports Grounds',
    accessibilityNotes: 'Shaded spectator seating and first-aid station on site.',
    description:
      'Students from Jill Barham TSS compete in football, volleyball, and track events promoting teamwork and campus spirit.',
    featured: false,
    authorUid: 'system-seed',
  },
];

export interface GalleryPhoto {
  id: string;
  imageUrl: string;
  category: 'campus' | 'nit' | 'tor' | 'fbo' | 'student_life';
  captionEn: string;
  captionKin: string;
}

export const GALLERY_ITEMS: GalleryPhoto[] = [
  {
    id: 'gal-1',
    imageUrl: '/assets/news-academic.jpg',
    category: 'nit',
    captionEn: 'NIT students building practical sensor circuits',
    captionKin: 'Abanyeshuri ba NIT mu masomo ngiro',
  },
  {
    id: 'gal-2',
    imageUrl: '/assets/gallery-tour-1.jpg',
    category: 'tor',
    captionEn: 'Tourism field study & heritage exploration',
    captionKin: 'Abanyeshuri ba Tourism mu rugendo shuri',
  },
  {
    id: 'gal-3',
    imageUrl: '/assets/gallery-fbo-1.jpg',
    category: 'fbo',
    captionEn: 'Food & Beverage Operations culinary service training',
    captionKin: 'Imyitozo yo gutegura amafunguro muri FBO',
  },
  {
    id: 'gal-4',
    imageUrl: '/assets/news-talent.jpg',
    category: 'student_life',
    captionEn: 'Student Talent Show celebration on campus',
    captionKin: 'Igitaramo cy’impano z’abanyeshuri ku kigo',
  },
  {
    id: 'gal-5',
    imageUrl: '/assets/gallery-tour-2.jpg',
    category: 'tor',
    captionEn: 'Nyungwe & Kitabi eco-tourism excursion',
    captionKin: 'Urugendo shuri muri Kitabi na Nyungwe',
  },
  {
    id: 'gal-6',
    imageUrl: '/assets/trade-nit-lab.jpg',
    category: 'nit',
    captionEn: 'Networking & systems administration lab practice',
    captionKin: 'Ikoranabuhanga mu cyumba cya mudasobwa',
  },
  {
    id: 'gal-7',
    imageUrl: '/assets/campus-1.jpg',
    category: 'campus',
    captionEn: 'Jill Barham TSS main academic block in Cyangugu',
    captionKin: 'Inyubako y’amasomo ya Jill Barham TSS',
  },
  {
    id: 'gal-8',
    imageUrl: '/assets/campus-2.jpg',
    category: 'campus',
    captionEn: 'Campus courtyard & student gathering grounds',
    captionKin: 'Ikibuga n’inyubako z’ikigo',
  },
];

export const UI_COPY = {
  en: {
    skipToMain: 'Skip to main content',
    nav: {
      home: 'Home',
      academics: 'Academics',
      events: 'News & Events',
      gallery: 'Gallery',
      about: 'About Us',
      contact: 'Contact Us',
      applyNow: 'Admission Open',
      staffPortal: 'Staff Login',
    },
    hero: {
      eyebrow: 'Anglican Church of Rwanda · Diocese of Cyangugu · RTB Accredited',
      titlePrefix: 'Raising Competent Minds,',
      titleLineTwoStart: 'Grounded in',
      titleHighlight: 'Christian Faith.',
      subtitle:
        'Since 1994, Jill Barham Technical Secondary School has nurtured young minds in Cyangugu with strong moral values, modern RTB technical training, and practical career pathways.',
      primaryCta: 'Admission Open',
      secondaryCta: 'Explore Campus',
      downloadBabyeyi: 'Download Babyeyi Circular (PDF)',
    },
    sections: {
      tradesTitle: 'RTB-Accredited Academic Trades',
      tradesSubtitle:
        'Hands-on vocational and secondary programs combining national competency standards with real campus workshops.',
      eventsTitle: 'Campus Bulletins & Upcoming Events',
      eventsSubtitle: 'Stay connected with school notices, academic trips, and open days.',
      ctaTitle: 'Admissions Open for Academic Year 2026–27',
      ctaSubtitle:
        'Give your student practical RTB skills, strong character, and a supportive learning community in Cyangugu.',
    },
  },
  kin: {
    skipToMain: 'Simbukira ku nyandiko nyamukuru',
    nav: {
      home: 'Ahabanza',
      academics: 'Amashami',
      events: 'Amakuru n’Ibikorwa',
      gallery: 'Amafoto',
      about: 'Ibyerekeye',
      contact: 'Twandikire',
      applyNow: 'Iyandikishe',
      staffPortal: 'Abayobozi',
    },
    hero: {
      eyebrow: 'Itorero Angilikani mu Rwanda · Diyosezi ya Cyangugu · Yemewe na RTB',
      titlePrefix: 'Kurera Ubwenge Bufite Ubushobozi,',
      titleLineTwoStart: 'Bwubakiye ku',
      titleHighlight: 'Kwizera kwa Gikristo.',
      subtitle:
        'Kuva mu 1994, Jill Barham TSS itegura urubyiruko mu karere ka Rusizi mu mashami ya Networking, Ubukerarugendo, Amahoteli, n’Icungamutungo.',
      primaryCta: 'Iyandikishe Ubu',
      secondaryCta: 'Sura Ikigo',
      downloadBabyeyi: 'Manura Inyandiko ya Babyeyi (PDF)',
    },
    sections: {
      tradesTitle: 'Amashami Yigishwa ku Kigo',
      tradesSubtitle:
        'Amasomo y’imyuga n’ubumenyingiro ahuza ubumenyi bwo mu ishuri n’ibikorwa ngiro.',
      eventsTitle: 'Amakuru n’Ibikorwa Biteganyijwe ku Kigo',
      eventsSubtitle: 'Komeza umenye amatangazo y’ikigo, ingendo shuri, n’ibitaramo.',
      ctaTitle: 'Kwiyandikisha Birafunguye mu Mwaka wa 2026–27',
      ctaSubtitle:
        'Ha umwana wawe ubumenyingiro bwemewe na RTB n’uburere bwiza muri Jill Barham TSS.',
    },
  },
} as const;
