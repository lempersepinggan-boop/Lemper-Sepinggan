// Analytics & Ad Pixel Integration (Google Analytics 4, Meta Pixel, TikTok Pixel)
// Configure IDs via Cloudflare Pages Environment Variables:
// - VITE_GA4_MEASUREMENT_ID (e.g. G-XXXXXXXXXX)
// - VITE_META_PIXEL_ID      (e.g. 123456789012345)
// - VITE_TIKTOK_PIXEL_ID    (e.g. CXXXXXXXXXXXXXXXXXXX)

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: unknown;
    ttq?: {
      load?: (id: string) => void;
      page?: () => void;
      track?: (event: string, params?: Record<string, unknown>) => void;
      [key: string]: unknown;
    };
    TiktokAnalyticsObject?: string;
  }
}

const GA4_ID = (import.meta.env.VITE_GA4_MEASUREMENT_ID || '').trim();
const META_PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID || '').trim();
const TIKTOK_PIXEL_ID = (import.meta.env.VITE_TIKTOK_PIXEL_ID || '').trim();

let initialized = false;

function injectScript(src: string, id: string) {
  if (typeof document === 'undefined' || document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

export function initAnalytics(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  // 1. Google Analytics 4 (GA4)
  if (GA4_ID && /^G-[A-Z0-9]+$/i.test(GA4_ID)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, {
      page_path: window.location.pathname,
      send_page_view: true,
    });
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`, 'ls-ga4-script');
  }

  // 2. Meta Pixel (Instagram & Facebook Ads)
  if (META_PIXEL_ID && /^\d+$/.test(META_PIXEL_ID)) {
    if (!window.fbq) {
      const fbqFn = function (...args: unknown[]) {
        if (fbqFn.callMethod) {
          fbqFn.callMethod(...args);
        } else {
          fbqFn.queue?.push(args);
        }
      } as NonNullable<Window['fbq']>;
      fbqFn.push = fbqFn;
      fbqFn.loaded = true;
      fbqFn.version = '2.0';
      fbqFn.queue = [];
      window.fbq = fbqFn;
      window._fbq = fbqFn;
    }
    injectScript('https://connect.facebook.net/en_US/fbevents.js', 'ls-meta-pixel-script');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  // 3. TikTok Pixel
  if (TIKTOK_PIXEL_ID && /^[A-Z0-9]+$/i.test(TIKTOK_PIXEL_ID)) {
    window.TiktokAnalyticsObject = 'ttq';
    const ttqQueue: unknown[] = [];
    const methods = [
      'page',
      'track',
      'identify',
      'instances',
      'debug',
      'on',
      'off',
      'once',
      'ready',
      'alias',
      'group',
      'enableCookie',
      'disableCookie',
    ];
    const ttqStub: Record<string, unknown> = ttqQueue as unknown as Record<string, unknown>;
    methods.forEach((method) => {
      ttqStub[method] = (...args: unknown[]) => {
        ttqQueue.push([method, ...args]);
      };
    });
    window.ttq = ttqStub as Window['ttq'];
    injectScript(
      `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(TIKTOK_PIXEL_ID)}&lib=ttq`,
      'ls-tiktok-pixel-script'
    );
    window.ttq?.page?.();
  }
}

export function trackViewProduct(productName: string, category: string, price: number): void {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', 'view_item', {
    currency: 'IDR',
    value: price,
    items: [{ item_name: productName, item_category: category, price }],
  });
  window.fbq?.('track', 'ViewContent', {
    content_name: productName,
    content_category: category,
    value: price,
    currency: 'IDR',
  });
  window.ttq?.track?.('ViewContent', {
    content_name: productName,
    content_category: category,
    value: price,
    currency: 'IDR',
  });
}

export function trackAddToCart(
  productName: string,
  category: string,
  unitPrice: number,
  quantity: number
): void {
  if (typeof window === 'undefined') return;
  const totalValue = unitPrice * quantity;
  window.gtag?.('event', 'add_to_cart', {
    currency: 'IDR',
    value: totalValue,
    items: [{ item_name: productName, item_category: category, price: unitPrice, quantity }],
  });
  window.fbq?.('track', 'AddToCart', {
    content_name: productName,
    content_category: category,
    value: totalValue,
    currency: 'IDR',
  });
  window.ttq?.track?.('AddToCart', {
    content_name: productName,
    content_category: category,
    value: totalValue,
    currency: 'IDR',
    quantity,
  });
}

export function trackCheckoutCreated(orderNumber: string, totalValue: number, itemCount: number): void {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', 'begin_checkout', {
    currency: 'IDR',
    value: totalValue,
    transaction_id: orderNumber,
    items_count: itemCount,
  });
  window.fbq?.('track', 'InitiateCheckout', {
    value: totalValue,
    currency: 'IDR',
    num_items: itemCount,
  });
  window.ttq?.track?.('InitiateCheckout', {
    value: totalValue,
    currency: 'IDR',
    quantity: itemCount,
  });
}

export function trackWhatsAppOrderClick(source: string, totalValue?: number): void {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', 'generate_lead', {
    event_category: 'whatsapp',
    event_label: source,
    currency: 'IDR',
    ...(totalValue ? { value: totalValue } : {}),
  });
  window.fbq?.('track', 'Contact', {
    content_name: source,
    ...(totalValue ? { value: totalValue, currency: 'IDR' } : {}),
  });
  window.ttq?.track?.('Contact', {
    content_name: source,
    ...(totalValue ? { value: totalValue, currency: 'IDR' } : {}),
  });
}

export function trackSocialFollowClick(platform: 'instagram' | 'tiktok' | 'facebook' | 'share'): void {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', 'social_follow_click', {
    social_network: platform,
    account: '@lempersepinggan',
  });
  window.fbq?.('trackCustom', 'SocialFollowClick', {
    platform,
    account: '@lempersepinggan',
  });
  window.ttq?.track?.('ClickButton', {
    content_name: `follow_${platform}`,
  });
}

export function trackPromoApplied(code: string): void {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', 'select_promotion', {
    promotion_id: code,
    promotion_name: code,
  });
}
