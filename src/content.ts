/**
 * All page copy lives here, in one object, so an Arabic version can be added
 * later as a second locale without touching the layout.
 *
 * Font pairing note: the Latin display face is Aime (high-contrast serif) with
 * KMR Melange Grotesk for text. For the Arabic version the matching companions
 * are a Naskh serif for display (Amiri or Noto Naskh Arabic) and a neutral
 * Arabic grotesk for text (IBM Plex Sans Arabic or Noto Sans Arabic), both OFL.
 * Arabic must not inherit the uppercase letter-spacing used on Latin labels.
 */

export type Locale = 'en' | 'ar';

export const locale: Locale = 'en';

export type Job = {
    period: string;
    role: string;
    org: string;
    place: string;
    /** Optional supporting lines shown under the org, e.g. what the role covered. */
    details?: string[];
};

export type Content = {
    lang: string;
    dir: 'ltr' | 'rtl';
    hero: {
        place: string;
        title: string;
        name: string;
        lede: string;
        actions: { label: string; href: string }[];
        photoAlt: string;
        scroll: string;
    };
    about: { num: string; heading: string; body: string; facts: { label: string; value: string }[] };
    experience: { num: string; heading: string; jobs: Job[] };
    education: {
        num: string;
        heading: string;
        items: { kind: string; period: string; title: string; org: string }[];
    };
    skills: { num: string; heading: string; groups: { label: string; items: string[] }[] };
    contact: {
        num: string;
        heading: string;
        lede: string;
        rows: { label: string; value: string; href?: string; kind: 'email' | 'phone' | 'location' | 'link' }[];
    };
    close: { name: string; role: string; place: string };
    footer: string;
};

const en: Content = {
    lang: 'en',
    dir: 'ltr',
    hero: {
        place: 'Damietta, Egypt',
        title: 'Clinical Pharmacist',
        name: 'Dr. Maged Sadeq',
        lede: 'Community pharmacist. Dispensing, patient education and chronic disease management.',
        actions: [
            { label: 'Experience', href: '#experience' },
            { label: 'Contact', href: '#contact' },
        ],
        photoAlt: 'Maged Sadeq in a dark suit with a white boutonnière',
        scroll: 'Scroll',
    },
    about: {
        num: '01',
        heading: 'Profile',
        body: 'Compassionate and customer-focused clinical pharmacist with experience in dispensing prescriptions, providing health advice and managing over-the-counter medications. Proficient in patient education and chronic disease management.',
        facts: [
            { label: 'Based in', value: 'Damietta, Egypt' },
            { label: 'Role', value: 'Clinical pharmacist' },
            { label: 'Since', value: '2020' },
        ],
    },
    experience: {
        num: '02',
        heading: 'Experience',
        jobs: [
            {
                period: 'Nov 2025 to Present',
                role: 'Shift manager pharmacist',
                org: 'Dr. Waleed Eltarshoubi Pharmacies',
                place: 'Damietta',
                details: [
                    'Handles medical approvals and insurance contracts with insurers, and serves insured patients from approval through to dispensing.',
                    'Works directly with major insurers and TPAs: Nextcare, GlobeMed, AXA, MetLife, Inaya, United.',
                ],
            },
            {
                period: 'Jun 2021 to Nov 2025',
                role: 'Shift manager pharmacist',
                org: 'Darwesh Pharmacy',
                place: 'Ras El Bar',
            },
            {
                period: 'Sep 2020 to Apr 2021',
                role: 'Shift manager pharmacist',
                org: 'Wessam Pharmacy',
                place: '',
            },
            {
                period: 'Feb 2020 to Sep 2020',
                role: 'Pharmacist',
                org: 'Sharaf Pharmacy',
                place: '',
            },
        ],
    },
    education: {
        num: '03',
        heading: 'Education and certificates',
        items: [
            {
                kind: 'Degree',
                period: 'Sep 2018 to Sep 2024',
                title: 'Bachelor of Pharmacy',
                org: 'Port Said University',
            },
            {
                kind: 'Diploma',
                period: '2026',
                title: 'Clinical Pharmacy Diploma',
                org: 'Mansoura University',
            },
            {
                kind: 'Course',
                period: 'Jan 2026 to Feb 2026',
                title: 'Pharmacy basics',
                org: 'El-Tarshoubi Training Academy, Damietta',
            },
            {
                kind: 'Certificate',
                period: 'Feb 2026',
                title: 'Fundamentals of Digital Transformation Certificate (FDTC)',
                org: 'Mansoura University',
            },
        ],
    },
    skills: {
        num: '04',
        heading: 'Skills',
        groups: [
            {
                label: 'Pharmacy practice',
                items: [
                    'Pharmaceutical product knowledge',
                    'Prescription dispensing and medication management',
                    'Drug interaction analysis and adverse effect monitoring',
                    'Pharmacovigilance and patient safety',
                ],
            },
            {
                label: 'Working with people',
                items: [
                    'Communication and interpersonal skills',
                    'Problem solving and customer service',
                    'Time management and organisation',
                ],
            },
            {
                label: 'Systems and data',
                items: [
                    'Microsoft Office (Word, PowerPoint, Excel)',
                    'Detail-oriented data entry',
                    'Accuracy with large volumes and database integrity',
                    'Working to tight deadlines',
                ],
            },
        ],
    },
    contact: {
        num: '05',
        heading: 'Get in touch',
        lede: 'Email or phone.',
        // A row with href: '' is a ready slot that stays hidden until its link arrives.
        rows: [
            { label: 'Email', value: 'magedsadeq1411@gmail.com', href: 'mailto:magedsadeq1411@gmail.com', kind: 'email' },
            { label: 'Phone', value: '01029590323', href: 'tel:+201029590323', kind: 'phone' },
            { label: 'WhatsApp', value: 'Message on WhatsApp', href: 'https://wa.me/magedsadeq10?s=p', kind: 'link' },
            { label: 'Facebook', value: 'maged.sadeq.3', href: 'https://www.facebook.com/maged.sadeq.3', kind: 'link' },
            { label: 'Instagram', value: 'magedsadeq10', href: 'https://www.instagram.com/magedsadeq10', kind: 'link' },
            { label: 'LinkedIn', value: 'maged-sadeq', href: 'https://www.linkedin.com/in/maged-sadeq', kind: 'link' },
            { label: 'Location', value: 'Damietta, Egypt', kind: 'location' },
        ],
    },
    close: {
        name: 'Dr. Maged Sadeq',
        role: 'Clinical Pharmacist',
        place: 'Damietta, Egypt',
    },
    footer: 'Maged Sadeq · pharmacist · Damietta',
};

const ar: Content = {
    lang: 'ar',
    dir: 'rtl',
    hero: {
        place: 'دمياط، مصر',
        title: 'صيدلي إكلينيكي',
        name: 'د. ماجد صادق',
        lede: 'صيدلي مجتمعي. صرف الروشتات، والتثقيف الصحي، وإدارة الأمراض المزمنة.',
        actions: [
            { label: 'الخبرة', href: '#experience' },
            { label: 'تواصل', href: '#contact' },
        ],
        photoAlt: 'ماجد صادق ببدلة داكنة ووردة بيضاء على صدره',
        scroll: 'انزل',
    },
    about: {
        num: '01',
        heading: 'نبذة',
        body: 'صيدلي إكلينيكي أتعامل مع المرضى بتعاطف واهتمام، ولدي خبرة في صرف الروشتات وتقديم المشورة الصحية وإدارة الأدوية التي تُصرف بدون وصفة. متمكن من تثقيف المرضى ومتابعة الأمراض المزمنة.',
        facts: [
            { label: 'مقيم في', value: 'دمياط، مصر' },
            { label: 'الدور', value: 'صيدلي إكلينيكي' },
            { label: 'منذ', value: '2020' },
        ],
    },
    experience: {
        num: '02',
        heading: 'الخبرة',
        jobs: [
            {
                period: 'نوفمبر 2025 إلى الآن',
                role: 'صيدلي مدير وردية',
                org: 'صيدليات د. وليد الطرشوبي',
                place: 'دمياط',
                details: [
                    'إدارة الموافقات الطبية والتعاقدات مع شركات التأمين، وخدمة المرضى المؤمن عليهم، من التعاقد لحد صرف الدواء.',
                    'تعامل مباشر مع شركات التأمين وإدارة المطالبات: نكست كير، جلوب ميد، أكسا، ميتلايف، عناية، يونايتد.',
                ],
            },
            {
                period: 'يونيو 2021 إلى نوفمبر 2025',
                role: 'صيدلي مدير وردية',
                org: 'صيدلية درويش',
                place: 'رأس البر',
            },
            {
                period: 'سبتمبر 2020 إلى أبريل 2021',
                role: 'صيدلي مدير وردية',
                org: 'صيدلية وسام',
                place: '',
            },
            {
                period: 'فبراير 2020 إلى سبتمبر 2020',
                role: 'صيدلي',
                org: 'صيدلية شرف',
                place: '',
            },
        ],
    },
    education: {
        num: '03',
        heading: 'التعليم والشهادات',
        items: [
            {
                kind: 'درجة جامعية',
                period: 'سبتمبر 2018 إلى سبتمبر 2024',
                title: 'بكالوريوس الصيدلة',
                org: 'جامعة بورسعيد',
            },
            {
                kind: 'دبلوم',
                period: '2026',
                title: 'دبلوم الصيدلة الإكلينيكية',
                org: 'جامعة المنصورة',
            },
            {
                kind: 'دورة',
                period: 'يناير 2026 إلى فبراير 2026',
                title: 'أساسيات الصيدلة',
                org: 'أكاديمية الطرشوبي للتدريب، دمياط',
            },
            {
                kind: 'شهادة',
                period: 'فبراير 2026',
                title: 'شهادة أساسيات التحول الرقمي (FDTC)',
                org: 'جامعة المنصورة',
            },
        ],
    },
    skills: {
        num: '04',
        heading: 'المهارات',
        groups: [
            {
                label: 'ممارسة الصيدلة',
                items: [
                    'المعرفة بالأدوية ومنتجاتها',
                    'صرف الروشتات وإدارة الأدوية',
                    'تحليل التداخلات الدوائية ومتابعة الأعراض الجانبية',
                    'اليقظة الدوائية وسلامة المريض',
                ],
            },
            {
                label: 'التعامل مع الناس',
                items: [
                    'مهارات التواصل والتعامل',
                    'حل المشكلات وخدمة العملاء',
                    'إدارة الوقت والتنظيم',
                ],
            },
            {
                label: 'الأنظمة والبيانات',
                items: [
                    'مايكروسوفت أوفيس (Word وPowerPoint وExcel)',
                    'إدخال بيانات بدقة واهتمام بالتفاصيل',
                    'الدقة مع الكميات الكبيرة وسلامة قواعد البيانات',
                    'العمل تحت مواعيد تسليم ضيقة',
                ],
            },
        ],
    },
    contact: {
        num: '05',
        heading: 'تواصل معي',
        lede: 'إيميل أو تليفون.',
        rows: [
            { label: 'الإيميل', value: 'magedsadeq1411@gmail.com', href: 'mailto:magedsadeq1411@gmail.com', kind: 'email' },
            { label: 'التليفون', value: '01029590323', href: 'tel:+201029590323', kind: 'phone' },
            { label: 'واتساب', value: 'راسلني على واتساب', href: 'https://wa.me/magedsadeq10?s=p', kind: 'link' },
            { label: 'فيسبوك', value: 'maged.sadeq.3', href: 'https://www.facebook.com/maged.sadeq.3', kind: 'link' },
            { label: 'إنستجرام', value: 'magedsadeq10', href: 'https://www.instagram.com/magedsadeq10', kind: 'link' },
            { label: 'لينكدإن', value: 'maged-sadeq', href: 'https://www.linkedin.com/in/maged-sadeq', kind: 'link' },
            { label: 'المكان', value: 'دمياط، مصر', kind: 'location' },
        ],
    },
    close: {
        name: 'د. ماجد صادق',
        role: 'صيدلي إكلينيكي',
        place: 'دمياط، مصر',
    },
    footer: 'ماجد صادق · صيدلي · دمياط',
};

export const dict: Record<Locale, Content> = { en, ar };

export const content: Content = en;
