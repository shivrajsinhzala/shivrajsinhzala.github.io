export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  stack: string;
  summary: string;
  image: string;
  accent: string;
  featured?: boolean;
  links: { label: string; url: string; bg: string; text: string }[];
}

export interface SkillItem {
  id: string;
  num: string;
  name: string;
  level: number;
  tagline: string;
  details: string;
  color: string;
}

export const BRAND_COLORS = {
  paper: '#f8f7f4',
  black: '#0a0a0a',
  yellow: '#ffe900',
  cyan: '#00f5ff',
  pink: '#e00062',
  orange: '#ff5e00',
  purple: '#9d00ff',
  green: '#00ff88',
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'st-tracker',
    index: '01',
    title: 'ST Tracker',
    stack: 'Node.js / SQLite / Web Push / PWA',
    summary: 'Live Gujarat ST (GSRTC) bus tracking progressive web app with real-time alerts and offline-ready routing.',
    image: '/assets/projects-3d/st-tracker.webp?v=2',
    accent: '#3D5AFE',
    featured: true,
    links: [{ label: 'Visit Live', url: 'https://tracker.shivrajsinh.in', bg: '#3D5AFE', text: '#ffffff' }],
  },
  {
    id: 'sharemybizcard',
    index: '02',
    title: 'ShareMyBizCard',
    stack: 'Digital Business Cards / QR & Link Share / Active Build',
    summary: 'Simple, shareable digital business cards you can update anytime and share via link or QR code — no app required.',
    image: '/assets/projects-3d/sharemybizcard.webp?v=1',
    accent: '#006AF6',
    featured: true,
    links: [{ label: 'Visit Live', url: 'https://sharemybizcard.com', bg: '#006AF6', text: '#ffffff' }],
  },
  {
    id: 'stopwatch',
    index: '03',
    title: 'Stopwatch Timetables',
    stack: 'Astro / GTFS / Nginx / Offline PWA',
    summary: 'Readable bus, tram, and train timetables for 123+ transit systems engineered from open GTFS feeds.',
    image: '/assets/projects-3d/stopwatch.webp',
    accent: '#F5A623',
    links: [
      { label: 'Transit', url: 'https://transit.shivrajsinh.in', bg: '#F5A623', text: '#0a0a0a' },
      { label: 'Headway', url: 'https://headway.shivrajsinh.in', bg: '#ffffff', text: '#0a0a0a' },
    ],
  },
  {
    id: 'chargepulse',
    index: '04',
    title: 'ChargePulse EV',
    stack: 'Astro / AFDC Data / Tailwind / Nginx',
    summary: 'High-speed EV charging stations and Tesla Superchargers directory spanning the US and Canada.',
    image: '/assets/projects-3d/chargepulse.webp',
    accent: '#C8F031',
    links: [{ label: 'Visit Live', url: 'https://ev.shivrajsinh.in/', bg: '#C8F031', text: '#0a0a0a' }],
  },
  {
    id: 'loanflow',
    index: '05',
    title: 'LoanFlow',
    stack: 'Next.js / Prisma / Razorpay',
    summary: 'Full-stack loan management platform with automated repayment tracking and Razorpay billing.',
    image: '/assets/projects-3d/loanflow.webp',
    accent: '#00E676',
    links: [{ label: 'Visit Live', url: 'https://loanflow.shivrajsinh.in', bg: '#9D00FF', text: '#ffffff' }],
  },
  {
    id: 'webcraft',
    index: '06',
    title: 'WebCraft Builder',
    stack: 'React / Vite / Tailwind / Node.js',
    summary: 'Visual full-stack website builder platform for rapid landing page composition and publishing.',
    image: '/assets/projects-3d/webcraft.webp',
    accent: '#00F5FF',
    links: [{ label: 'Visit Live', url: 'https://app.shivrajsinh.in', bg: '#FFE900', text: '#0a0a0a' }],
  },
  {
    id: 'venus-pumps',
    index: '07',
    title: 'Venus Pumps & Motors',
    stack: 'WordPress / Custom Theme / SEO',
    summary: 'Industrial pump & motor manufacturer digital catalog built for fast global B2B inquiries.',
    image: '/assets/projects-3d/venus-pumps.webp?v=5',
    accent: '#FF5E00',
    links: [{ label: 'Visit Live', url: 'https://venuspumpsandmotors.com', bg: '#FF5E00', text: '#0a0a0a' }],
  },
  {
    id: 'solar-quartz',
    index: '08',
    title: 'Solar Quartz',
    stack: 'Shopify / Amazon / Digital Marketing',
    summary: 'Premium decorative wall clocks commerce storefront paired with Amazon marketplace growth.',
    image: '/assets/projects-3d/solar-quartz.webp?v=5',
    accent: '#ffe900',
    links: [{ label: 'Visit Live', url: 'https://thedecorartisan.com', bg: '#0a0a0a', text: '#ffffff' }],
  },
  {
    id: 'craft-design',
    index: '09',
    title: 'Craft Design Studio',
    stack: 'Astro / React / GSAP / Tailwind',
    summary: 'Architectural studio showcase featuring fluid editorial choreography and smooth scroll motion.',
    image: '/assets/projects-3d/craft-design.webp?v=5',
    accent: '#FFB800',
    links: [{ label: 'Visit Live', url: 'https://craftdesignstudio.in', bg: '#FFE900', text: '#0a0a0a' }],
  },
  {
    id: 'shivam-ro',
    index: '10',
    title: 'Shivam RO Water',
    stack: 'Next.js / Tailwind / Cloudflare D1',
    summary: 'Local service storefront backed by Cloudflare D1 for fast booking and product discovery.',
    image: '/assets/projects-3d/shivam-ro.webp?v=5',
    accent: '#0091FF',
    links: [{ label: 'Visit Live', url: 'https://shivamwatersolution.in', bg: '#00F5FF', text: '#0a0a0a' }],
  },
  {
    id: 'sahil-enterprise',
    index: '11',
    title: 'Sahil Enterprise',
    stack: 'Courier & Logistics / Custom UI / SEO',
    summary: 'International courier & cargo logistics website serving 220+ countries across 12+ branches in India since 1993.',
    image: '/assets/projects-3d/sahil-enterprise.webp?v=5',
    accent: '#003D7C',
    links: [{ label: 'Visit Live', url: 'https://sahilenterprise.in', bg: '#003D7C', text: '#ffffff' }],
  },
  {
    id: 'gardi-chat',
    index: '12',
    title: 'Gardi Chat App',
    stack: 'React / Tailwind / Firebase',
    summary: 'Real-time campus messaging platform built for instant student & faculty communication.',
    image: '/assets/projects-3d/gardi-chat.webp?v=5',
    accent: '#00F5FF',
    links: [{ label: 'Source Code', url: 'https://github.com/shivrajsinhzala/gardichatapp', bg: '#00F5FF', text: '#0a0a0a' }],
  },
  {
    id: 'todesktop',
    index: '13',
    title: 'ToDesktop Clone',
    stack: 'React / Tailwind CSS',
    summary: 'Pixel-accurate interactive product landing page crafted to study modern SaaS micro-interactions.',
    image: '/assets/projects-3d/todesktop.webp?v=5',
    accent: '#FFE900',
    links: [{ label: 'Source Code', url: 'https://github.com/shivrajsinhzala/ToDesktop_react', bg: '#e00062', text: '#ffffff' }],
  },
  {
    id: 'quotegen',
    index: '14',
    title: 'Quote Generator',
    stack: 'React / Tailwind CSS',
    summary: 'Structured quotation builder tool automating line-item estimates and PDF exports.',
    image: '/assets/projects-3d/quotegen.webp?v=2',
    accent: '#00FF88',
    links: [{ label: 'GitHub', url: 'https://github.com/shivrajsinhzala', bg: '#FF5E00', text: '#0a0a0a' }],
  },
  {
    id: 'price-compare',
    index: '15',
    title: 'AI Price Comparator',
    stack: 'Chrome Extension / Gemini AI',
    summary: 'Browser extension powered by Gemini AI to compare live product pricing across online stores.',
    image: '/assets/projects-3d/price-compare.webp?v=2',
    accent: '#e00062',
    links: [{ label: 'Private Build', url: '#contact', bg: '#00F5FF', text: '#0a0a0a' }],
  },
  {
    id: 'somnath-khata',
    index: '16',
    title: 'Somnath Khata',
    stack: 'React / Web App / Tailwind',
    summary: 'Dairy ledger and customer billing app tracking daily deliveries, balances, and monthly reports.',
    image: '/assets/projects-3d/somnath-khata.webp?v=5',
    accent: '#9D00FF',
    links: [{ label: 'Source Code', url: 'https://github.com/shivrajsinhzala/somnath-khata', bg: '#9D00FF', text: '#ffffff' }],
  },
];

export const SKILLS: SkillItem[] = [
  {
    id: 'wordpress',
    num: '01',
    name: 'WordPress',
    level: 95,
    tagline: 'I build, fix, and optimize WP sites',
    details: 'Custom themes, ACF architectures, WooCommerce stores, Core Web Vitals tuning, and zero-bloat builds.',
    color: '#ffe900',
  },
  {
    id: 'squarespace',
    num: '02',
    name: 'Squarespace',
    level: 90,
    tagline: 'Template? Custom? Both.',
    details: 'Breaking out of rigid templates with custom CSS, JS interactions, commerce setups, and DNS migrations.',
    color: '#00f5ff',
  },
  {
    id: 'webflow',
    num: '03',
    name: 'Webflow',
    level: 85,
    tagline: 'CMS & kinetic interactions',
    details: 'Designer-grade responsive systems, clean CMS collections, and smooth client handoff without WP overhead.',
    color: '#e00062',
  },
  {
    id: 'shopify',
    num: '04',
    name: 'Shopify',
    level: 80,
    tagline: 'E-commerce that actually sells',
    details: 'Storefront engineering, Liquid customization, conversion-focused product pages, and payment flows.',
    color: '#ff5e00',
  },
  {
    id: 'marketing',
    num: '05',
    name: 'Digital Marketing',
    level: 78,
    tagline: 'Listings that rank & convert',
    details: 'Technical SEO, Amazon marketplace optimization, product photography direction, and brand positioning.',
    color: '#9d00ff',
  },
  {
    id: 'ai-tools',
    num: '06',
    name: 'AI Workflow',
    level: 92,
    tagline: 'Human brain first, 2x shipping speed',
    details: 'ChatGPT, Claude, Copilot, and Gemini integrated into engineering pipelines for rapid prototyping and QA.',
    color: '#00ff88',
  },
];

export const CONTACTS = [
  {
    label: 'Email',
    value: 'hello@shivrajsinh.in',
    action: 'Send Email',
    href: 'mailto:hello@shivrajsinh.in',
    accent: '#ff5e00',
    text: '#0a0a0a',
  },
  {
    label: 'Direct Inquiry',
    value: 'Project & Freelance Form',
    action: 'Open Form',
    href: 'https://shivrajsinh.in/contact',
    accent: '#ffe900',
    text: '#0a0a0a',
  },
  {
    label: 'Telegram',
    value: '@ShivrajsinhZala',
    action: 'Message',
    href: 'https://t.me/ShivrajsinhZala',
    accent: '#00f5ff',
    text: '#0a0a0a',
  },
  {
    label: 'GitHub',
    value: 'shivrajsinhzala',
    action: 'Follow',
    href: 'https://github.com/shivrajsinhzala',
    accent: '#00ff88',
    text: '#0a0a0a',
  },
  {
    label: 'LinkedIn',
    value: 'Shivrajsinh Zala',
    action: 'Connect',
    href: 'https://www.linkedin.com/in/shivrajsinh-zala/',
    accent: '#0077B5',
    text: '#ffffff',
  },
  {
    label: 'Instagram',
    value: '@shivrajsinh.sh',
    action: 'Follow',
    href: 'https://www.instagram.com/shivrajsinh.sh',
    accent: '#e00062',
    text: '#ffffff',
  },
];
