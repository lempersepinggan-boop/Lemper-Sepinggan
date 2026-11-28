import { useState } from 'react';
import { Check, Copy, ExternalLink, Share2 } from 'lucide-react';
import { trackSocialFollowClick } from '../utils/analytics';
import { BRAND_CONTACT } from '../utils/format';

interface SocialGrowthSectionProps {
  appliedPromoCode: string | null;
  onApplyFollowerPromo: (code: string) => void;
}

const FOLLOWER_CODE = 'FOLLOWLS10';
const WEBSITE_SHARE_URL = 'https://www.lempersepinggan.com/';

export function SocialGrowthSection({
  appliedPromoCode,
  onApplyFollowerPromo,
}: SocialGrowthSectionProps) {
  const [followedChannels, setFollowedChannels] = useState<string[]>([]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const isVoucherApplied = appliedPromoCode === FOLLOWER_CODE;

  const handleChannelClick = (platform: 'instagram' | 'tiktok' | 'facebook') => {
    trackSocialFollowClick(platform);
    setFollowedChannels((prev) => (prev.includes(platform) ? prev : [...prev, platform]));
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(FOLLOWER_CODE);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2400);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleShareSite = async () => {
    trackSocialFollowClick('share');
    const shareData = {
      title: 'Lemper Sepinggan Official — Oleh-Oleh Khas & Kuliner Balikpapan',
      text: 'Rekomendasi Lemper Bakar, Oleh-Oleh Khas Balikpapan, Donat Ganal & Onigiri Sugoi dari @lempersepinggan:',
      url: WEBSITE_SHARE_URL,
    };

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard copy if user dismissed native share
      }
    }

    try {
      await navigator.clipboard.writeText(WEBSITE_SHARE_URL);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Rekomendasi oleh-oleh khas & kuliner Balikpapan dari Lemper Sepinggan (Lemper Bakar, Donat Ganal, Bapao, Onigiri Sugoi): ${WEBSITE_SHARE_URL}`
  )}`;

  return (
    <section
      id="komunitas"
      aria-labelledby="komunitas-heading"
      className="py-14 lg:py-20 bg-[#F3F3EF] border-t border-[#E4E4DD]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white border border-[#DFDFD7] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Follow @lempersepinggan Value & Official Channels */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#575B53]">
              Komunitas Resmi · Instagram, TikTok &amp; Facebook
            </p>
            <h2
              id="komunitas-heading"
              className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#1A1C19] tracking-tight leading-tight"
            >
              Ikuti {BRAND_CONTACT.instagramHandle} &amp; Klaim Voucher Khusus Follower
            </h2>
            <p className="mt-3 text-sm text-[#4A4E47] leading-relaxed max-w-2xl">
              Dapatkan update produksi harian, menu baru 2027, promo kilat, serta video dapur
              Lemper Sepinggan langsung dari Balikpapan. Ikuti akun resmi kami lalu aktifkan
              potongan khusus follower di keranjang belanja Anda.
            </p>

            {/* Official Follow Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={BRAND_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleChannelClick('instagram')}
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span>Follow Instagram</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" />
              </a>

              <a
                href={BRAND_CONTACT.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleChannelClick('tiktok')}
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-lg bg-[#1A1C19] hover:bg-[#32362F] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
                </svg>
                <span>Follow TikTok</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" />
              </a>

              <a
                href={BRAND_CONTACT.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleChannelClick('facebook')}
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-lg border border-[#DFDFD7] bg-[#FAFAF8] hover:border-[#1B4332] hover:text-[#1B4332] text-[#1A1C19] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                >
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
                <span>Facebook</span>
              </a>
            </div>

            {/* Organic Share Row */}
            <div className="mt-5 pt-5 border-t border-[#EFEFE9] flex flex-wrap items-center gap-4 text-xs text-[#575B53]">
              <span>Bagikan katalog ke teman &amp; keluarga:</span>
              <div className="flex items-center gap-3">
                <a
                  href={whatsappShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackSocialFollowClick('share')}
                  className="font-semibold text-[#1B4332] underline underline-offset-4 hover:text-[#143326]"
                >
                  Bagikan ke WhatsApp
                </a>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleShareSite}
                  className="inline-flex items-center gap-1 font-semibold text-[#1A1C19] hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{copiedLink ? 'Link Tersalin' : 'Salin Link Website'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Exclusive Follower Voucher Card */}
          <div className="lg:col-span-5">
            <div className="p-6 rounded-xl bg-[#FAFAF8] border border-[#E4E4DD]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#A16207]">Voucher Khusus Follower</span>
                <span className="text-[#575B53] tabular-nums">Min. Rp 75.000</span>
              </div>

              <h3 className="mt-2 font-display text-2xl font-semibold text-[#1A1C19]">
                Diskon 10% s.d. Rp 25.000
              </h3>
              <p className="mt-1.5 text-xs text-[#575B53] leading-relaxed">
                Berlaku untuk semua menu Lemper Bakar, Donat Ganal, Bapao, Mantau, dan Onigiri
                Sugoi khusus pengikut{' '}
                <span className="font-semibold text-[#1A1C19]">
                  {BRAND_CONTACT.instagramHandle}
                </span>
                .
              </p>

              {/* Voucher Code Box */}
              <div className="mt-4 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-white border border-dashed border-[#1B4332]/45">
                <span className="font-mono text-sm sm:text-base font-bold tracking-wider text-[#1B4332]">
                  {FOLLOWER_CODE}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A4E47] hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1B4332]" />
                      <span className="text-[#1B4332]">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>

              {followedChannels.length > 0 && (
                <p className="mt-2.5 text-[11px] font-medium text-[#1B4332]">
                  Terima kasih sudah mengikuti @lempersepinggan — voucher siap digunakan!
                </p>
              )}

              <button
                type="button"
                onClick={() => onApplyFollowerPromo(FOLLOWER_CODE)}
                className={`mt-4 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  isVoucherApplied
                    ? 'bg-[#1B4332] text-white'
                    : 'bg-[#1B4332] hover:bg-[#143326] text-white'
                }`}
              >
                {isVoucherApplied ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Kode {FOLLOWER_CODE} Aktif di Keranjang</span>
                  </>
                ) : (
                  <span>Terapkan Kode {FOLLOWER_CODE}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
