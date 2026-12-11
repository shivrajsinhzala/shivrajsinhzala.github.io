export interface ToolTile {
  id: string;
  name: string;
  bg: string;
  fg: string;
  invertIcon?: boolean;
  iconSrc?: string;
  inlineSvg?: string;
  note: string;
}

export const TOOLS: ToolTile[] = [
  {
    id: 'claude',
    name: 'Claude',
    bg: '#D97757',
    fg: '#FFFFFF',
    invertIcon: true,
    iconSrc: '/assets/icons/claude.svg',
    note: 'My daily partner for clean layouts & writing!',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    bg: '#10A37F',
    fg: '#FFFFFF',
    invertIcon: true,
    iconSrc: '/assets/icons/openai.svg',
    note: 'Fast brainstorming & fresh ideas in seconds!',
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    bg: '#141414',
    fg: '#FFFFFF',
    invertIcon: false,
    iconSrc: '/assets/icons/antigravity.webp',
    note: 'My agentic AI studio — built this site here!',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    bg: '#1A73E8',
    fg: '#FFFFFF',
    invertIcon: true,
    iconSrc: '/assets/icons/googlegemini.svg',
    note: 'Custom 3D visuals, research & smart web features!',
  },
  {
    id: 'wordpress',
    name: 'WordPress',
    bg: '#21759B',
    fg: '#FFFFFF',
    invertIcon: true,
    iconSrc: '/assets/icons/wordpress.svg',
    note: '50+ custom, fast, easy-to-edit client sites!',
  },
  {
    id: 'squarespace',
    name: 'Squarespace',
    bg: '#141414',
    fg: '#FFFFFF',
    invertIcon: true,
    iconSrc: '/assets/icons/squarespace.svg',
    note: 'Turning templates into 100% custom brands!',
  },
  {
    id: 'webflow',
    name: 'Webflow',
    bg: '#146EF5',
    fg: '#FFFFFF',
    invertIcon: true,
    iconSrc: '/assets/icons/webflow.svg',
    note: 'Designer-grade sites with zero maintenance!',
  },
  {
    id: 'shopify',
    name: 'Shopify',
    bg: '#5E8E3E',
    fg: '#FFFFFF',
    invertIcon: true,
    iconSrc: '/assets/icons/shopify.svg',
    note: 'Online stores built for real mobile sales!',
  },
  {
    id: 'react',
    name: 'React',
    bg: '#20232A',
    fg: '#61DAFB',
    invertIcon: false,
    iconSrc: '/assets/icons/react.svg',
    note: 'Powers my interactive web apps & trackers!',
  },
  {
    id: 'astro',
    name: 'Astro',
    bg: '#17191E',
    fg: '#FFFFFF',
    invertIcon: false,
    iconSrc: '/assets/icons/astro.svg',
    note: '99/100 Google PageSpeed websites!',
  },
  {
    id: 'tailwind',
    name: 'Tailwind',
    bg: '#0F172A',
    fg: '#38BDF8',
    invertIcon: false,
    iconSrc: '/assets/icons/tailwindcss.svg',
    note: 'Pixel-perfect design from 320px to 4K!',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    bg: '#F38020',
    fg: '#FFFFFF',
    invertIcon: true,
    iconSrc: '/assets/icons/cloudflare.svg',
    note: 'Instant global hosting in 300+ cities!',
  },
];
