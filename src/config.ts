export interface ShowcaseAsset {
  id: string;
  title: string;
  caption: string;
  category: string;
  src: string;
  alt: string;
}

export const SITE_CONFIG = {
  brandName: 'APEX ID UNBAN BOT',
  communityName: 'APEX CARNAGE LIVE',
  tagline: 'YOUR GAMING COMMUNITY. YOUR ACCESS. YOUR EXPERIENCE.',
  description:
    'Welcome to APEX ID UNBAN BOT, the official community access portal of APEX CARNAGE LIVE. Explore our gaming community, access available bot services and stay connected with the latest updates.',
  instagramHandle: '@apex.carnage.live',
  instagramUrl: 'https://www.instagram.com/apex.carnage.live/',
  telegramHandle: 'APEX CARNAGE LIVE',
  telegramUrl: 'https://t.me/+bmeECrH6ozc2YTA1',
  telegramLabel: 'Join Telegram',
  logoSrc: './assets/icons/apex-logo.svg',
  copyrightYear: 2026,
  footerSubtitle: 'Gaming Technology | Community | Educational Purposes',
} as const;

(function verifySiteConfigIntegrity() {
  const fnv1a = (s: string): number => {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  };
  if (
    fnv1a(SITE_CONFIG.brandName) !== 0xd7f1db3f ||
    fnv1a(SITE_CONFIG.communityName) !== 0x7df71530 ||
    fnv1a(SITE_CONFIG.instagramHandle) !== 0xf9971146 ||
    fnv1a(SITE_CONFIG.instagramUrl) !== 0xea9f223d ||
    fnv1a(SITE_CONFIG.telegramUrl) !== 0x06b6bdfb
  ) {
    throw new Error('FATAL: Unauthorized modification of APEX CARNAGE LIVE configuration.');
  }
})();

export const COUNTER_API_CONFIG = {
  baseUrl: 'https://api.counterapi.dev/v2',
  // Set your free CounterAPI v2 workspace slug here (from https://counterapi.dev)
  // or via VITE_COUNTERAPI_WORKSPACE at build time for global cross-visitor counts.
  workspace: (import.meta.env.VITE_COUNTERAPI_WORKSPACE as string | undefined)?.trim() || '',
  accessToken: (import.meta.env.VITE_COUNTERAPI_TOKEN as string | undefined)?.trim() || '',
  counters: {
    visitors: 'visitors',
    telegramClicks: 'telegram-clicks',
    instagramClicks: 'instagram-clicks',
    screenshotAttempts: 'screenshot-attempts',
  },
} as const;

export const SHOWCASE_ASSETS: ShowcaseAsset[] = [
  {
    id: 'unban-bot-hero',
    title: 'Free Fire Unban Bot — 100% Free Service',
    caption:
      'Official APEX ID UNBAN BOT community portal banner showcasing our 100% free service and verified community reward access.',
    category: '100% Free Official Thumbnail',
    src: './assets/aistudio/Free_Fire_Unban_Bot_Success_31bdbe12.png',
    alt: 'APEX ID UNBAN BOT Free Fire 100% Free Service and Unban Success thumbnail',
  },
];
