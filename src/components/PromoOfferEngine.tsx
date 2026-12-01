import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gift,
  MessageCircle,
  Pause,
  Play,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {
  OfferDisplayMode,
  OfferMotionStyle,
  PageColors,
  PromoOfferItem,
} from '../types/studio';
import { submitOfferLead, trackAnalyticsEvent } from '../utils/analytics';

interface PromoOfferEngineProps {
  mode: OfferDisplayMode;
  motion: OfferMotionStyle;
  autoPlay: boolean;
  intervalSec: number;
  sectionTitle: string;
  offers: PromoOfferItem[];
  colors: PageColors;
  language: 'ar' | 'en';
  headingFont: string;
  cardCorner: string;
  whatsappNumber: string;
  storeName?: string;
  insidePreviewFrame?: boolean;
  renderSlot: 'top' | 'inline' | 'bottom' | 'modal';
}

export const PromoOfferEngine: React.FC<PromoOfferEngineProps> = ({
  mode,
  motion,
  autoPlay,
  intervalSec,
  sectionTitle,
  offers,
  colors,
  language,
  headingFont,
  cardCorner,
  whatsappNumber,
  storeName,
  insidePreviewFrame = false,
  renderSlot,
}) => {
  const isAr = language === 'ar';
  const activeOffers = useMemo(() => offers.filter((o) => o.published), [offers]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [popupOpen, setPopupOpen] = useState(mode === 'popup-onload');
  const [bottomDismissed, setBottomDismissed] = useState(false);
  const [claimOffer, setClaimOffer] = useState<PromoOfferItem | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [claimSuccess, setClaimSuccess] = useState(false);

  useEffect(() => {
    setPopupOpen(mode === 'popup-onload');
    setBottomDismissed(false);
  }, [mode]);

  useEffect(() => {
    if (currentIdx >= activeOffers.length) {
      setCurrentIdx(0);
    }
  }, [activeOffers.length, currentIdx]);

  useEffect(() => {
    if (!autoPlay || paused || activeOffers.length <= 1) return;
    const ms = Math.max(2, intervalSec || 5) * 1000;
    const timer = window.setInterval(() => {
      setCurrentIdx((prev) =>
        motion === 'slide-ltr'
          ? (prev - 1 + activeOffers.length) % activeOffers.length
          : (prev + 1) % activeOffers.length
      );
    }, ms);
    return () => window.clearInterval(timer);
  }, [autoPlay, paused, intervalSec, activeOffers.length, motion]);

  if (activeOffers.length === 0) return null;

  const currentOffer = activeOffers[currentIdx % activeOffers.length];
  const motionClass =
    motion === 'slide-ltr'
      ? 'rouh-motion-slide-ltr'
      : motion === 'fade'
      ? 'rouh-motion-fade'
      : motion === 'spotlight-pulse'
      ? 'rouh-motion-pulse'
      : 'rouh-motion-slide-rtl';

  const handlePrev = () => {
    setCurrentIdx((prev) => (prev - 1 + activeOffers.length) % activeOffers.length);
  };

  const handleNext = () => {
    setCurrentIdx((prev) => (prev + 1) % activeOffers.length);
  };

  const handleOfferCta = (offer: PromoOfferItem) => {
    if (offer.ctaActionType === 'whatsapp') {
      const num = whatsappNumber.replace(/[^\d]/g, '');
      const text = encodeURIComponent(
        isAr
          ? `مرحباً، أود الاستفادة من العرض: ${offer.headline} (كود: ${offer.couponCode})`
          : `Hi, I would like to claim the offer: ${offer.headline} (Code: ${offer.couponCode})`
      );
      if (num) {
        trackAnalyticsEvent('whatsapp_click', offer.headline, offer.couponCode);
        window.open(`https://wa.me/${num}?text=${text}`, '_blank', 'noopener,noreferrer');
        return;
      }
    }
    if (offer.ctaActionType === 'scroll' && offer.ctaHref) {
      const target = document.querySelector(offer.ctaHref);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    setClaimSuccess(false);
    setCopiedCode(false);
    setClaimOffer(offer);
  };

  const handleCopyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      trackAnalyticsEvent('coupon_copy', code);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const renderClaimModal = () => {
    if (!claimOffer) return null;
    const waNum = whatsappNumber.replace(/[^\d]/g, '');
    const waLink = waNum
      ? `https://wa.me/${waNum}?text=${encodeURIComponent(
          isAr
            ? `انضممت للعرض: ${claimOffer.headline}\nالاسم: ${visitorName || 'زائر'}\nالهاتف: ${visitorPhone || '-'}\nالكود: ${claimOffer.couponCode}`
            : `Claimed offer: ${claimOffer.headline}\nName: ${visitorName || 'Guest'}\nPhone: ${visitorPhone || '-'}\nCode: ${claimOffer.couponCode}`
        )}`
      : '';

    return (
      <div
        className={`${insidePreviewFrame ? 'absolute' : 'fixed'} inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs`}
        style={{ overscrollBehavior: 'contain', touchAction: 'pan-y' }}
        onClick={() => setClaimOffer(null)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md overflow-hidden border p-6 shadow-2xl"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            color: colors.text,
            borderRadius: cardCorner,
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: colors.accent, color: colors.accentText }}
              >
                <Gift className="h-4 w-4" />
              </span>
              <div>
                <span className="text-[11px] font-bold" style={{ color: colors.accent }}>
                  {claimOffer.badge}
                </span>
                <h4
                  className="tiraz-heading text-base font-bold"
                  style={{ fontFamily: `'${headingFont}', sans-serif` }}
                >
                  {claimOffer.headline}
                </h4>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setClaimOffer(null)}
              className="cursor-pointer rounded-lg p-1 opacity-70 hover:opacity-100"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {claimSuccess ? (
            <div className="mt-5 space-y-4">
              <div
                className="rounded-xl border p-4 text-center"
                style={{ borderColor: colors.accent, backgroundColor: colors.background }}
              >
                <div
                  className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full"
                  style={{ backgroundColor: colors.accent, color: colors.accentText }}
                >
                  <Check className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold">
                  {isAr ? 'تم تفعيل مكافأتك بنجاح!' : 'Your Reward Is Unlocked!'}
                </p>
                <p className="mt-1 text-xs" style={{ color: colors.mutedText }}>
                  {claimOffer.rewardHighlight}
                </p>
                {claimOffer.couponCode && (
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(claimOffer.couponCode)}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-bold"
                    style={{ borderColor: colors.border }}
                  >
                    <span>{claimOffer.couponCode}</span>
                    {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                )}
              </div>
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 py-2.5 text-xs font-bold"
                  style={{
                    backgroundColor: '#25D366',
                    color: '#FFFFFF',
                    borderRadius: '10px',
                  }}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{isAr ? 'أكمل الحجز عبر واتساب الآن' : 'Confirm via WhatsApp Now'}</span>
                </a>
              )}
            </div>
          ) : (
            <form
              className="mt-5 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setClaimSuccess(true);
                void submitOfferLead({
                  storeName: storeName || 'Tiraz Studio',
                  offerId: claimOffer.id,
                  offerHeadline: claimOffer.headline,
                  couponCode: claimOffer.couponCode,
                  name: visitorName.trim(),
                  phone: visitorPhone.trim(),
                });
              }}
            >
              <p className="text-xs leading-relaxed" style={{ color: colors.mutedText }}>
                {claimOffer.description}
              </p>

              {claimOffer.couponCode && (
                <div
                  className="flex items-center justify-between rounded-xl border px-3 py-2 text-xs"
                  style={{ borderColor: colors.border, backgroundColor: colors.background }}
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Tag className="h-3.5 w-3.5" style={{ color: colors.accent }} />
                    <span>{isAr ? 'كود الخصم:' : 'Offer Code:'}</span>
                    <strong className="font-mono">{claimOffer.couponCode}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(claimOffer.couponCode)}
                    className="cursor-pointer font-semibold underline"
                    style={{ color: colors.accent }}
                  >
                    {copiedCode ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}
                  </button>
                </div>
              )}

              <input
                type="text"
                required
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder={isAr ? 'الاسم الكامل' : 'Full Name'}
                className="w-full rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  color: colors.text,
                }}
              />
              <input
                type="tel"
                required
                dir="ltr"
                value={visitorPhone}
                onChange={(e) => setVisitorPhone(e.target.value)}
                placeholder={isAr ? 'رقم الواتساب أو الجوال' : 'Phone / WhatsApp Number'}
                className="w-full rounded-lg border px-3 py-2 text-xs outline-none"
                style={{
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  color: colors.text,
                }}
              />
              <button
                type="submit"
                className="w-full cursor-pointer py-2.5 text-xs font-bold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: colors.accent,
                  color: colors.accentText,
                  borderRadius: '10px',
                }}
              >
                {claimOffer.ctaLabel}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  };

  // SLOT 1: TOP SCREEN CAROUSEL BAR
  if (renderSlot === 'top') {
    if (mode !== 'top-carousel') return null;
    return (
      <>
        <div
          className="border-b px-4 py-2.5"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            color: colors.text,
          }}
        >
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous offer"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-opacity hover:opacity-80"
              style={{ borderColor: colors.border }}
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
            </button>

            <div
              key={currentOffer.id}
              className={`flex min-w-0 flex-1 flex-wrap items-center justify-center gap-2 text-center text-xs ${motionClass}`}
            >
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{ backgroundColor: colors.accent, color: colors.accentText }}
              >
                <Sparkles className="h-3 w-3" />
                <span>{currentOffer.rewardHighlight}</span>
              </span>
              <span className="truncate font-bold">{currentOffer.headline}</span>
              <button
                type="button"
                onClick={() => handleOfferCta(currentOffer)}
                className="cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-bold underline underline-offset-4"
                style={{ color: colors.accent }}
              >
                {currentOffer.ctaLabel}
              </button>
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next offer"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-opacity hover:opacity-80"
              style={{ borderColor: colors.border }}
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
            </button>
          </div>
        </div>
        {renderClaimModal()}
      </>
    );
  }

  // SLOT 2: BOTTOM SCREEN FLOATING CAROUSEL
  if (renderSlot === 'bottom') {
    if (mode !== 'bottom-carousel' || bottomDismissed) return null;
    return (
      <>
        <div
          className={`${insidePreviewFrame ? 'sticky bottom-3' : 'fixed bottom-4 inset-x-4'} z-40 mx-auto max-w-2xl`}
        >
          <div
            key={currentOffer.id}
            className={`flex items-center justify-between gap-3 border px-4 py-3 shadow-2xl backdrop-blur-md ${motionClass}`}
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.accent,
              color: colors.text,
              borderRadius: cardCorner,
            }}
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border"
                style={{ borderColor: colors.border }}
                aria-label="Previous offer"
              >
                <ChevronRight className="h-3.5 w-3.5 rtl:rotate-0 ltr:rotate-180" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border"
                style={{ borderColor: colors.border }}
                aria-label="Next offer"
              >
                <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-0 ltr:rotate-180" />
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold" style={{ color: colors.accent }}>
                {currentOffer.badge} · {currentOffer.rewardHighlight}
              </p>
              <p className="truncate text-xs font-bold">{currentOffer.headline}</p>
            </div>

            <button
              type="button"
              onClick={() => handleOfferCta(currentOffer)}
              className="shrink-0 cursor-pointer px-3.5 py-2 text-[11px] font-bold"
              style={{
                backgroundColor: colors.accent,
                color: colors.accentText,
                borderRadius: '8px',
              }}
            >
              {currentOffer.ctaLabel}
            </button>

            <button
              type="button"
              onClick={() => setBottomDismissed(true)}
              className="cursor-pointer rounded-md p-1 opacity-65 hover:opacity-100"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        {renderClaimModal()}
      </>
    );
  }

  // SLOT 3: ON-LOAD POPUP OFFER MODAL
  if (renderSlot === 'modal') {
    if (mode !== 'popup-onload') return null;
    return (
      <>
        {popupOpen && (
          <div
            className={`${insidePreviewFrame ? 'absolute' : 'fixed'} inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs`}
            style={{ overscrollBehavior: 'contain', touchAction: 'pan-y' }}
            onClick={() => setPopupOpen(false)}
          >
            <div
              key={currentOffer.id}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-lg overflow-hidden border shadow-2xl ${motionClass}`}
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
                borderRadius: cardCorner,
              }}
            >
              {currentOffer.imageUrl && (
                <div className="relative h-44 w-full overflow-hidden">
                  <img
                    src={currentOffer.imageUrl}
                    alt={currentOffer.headline}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <span
                    className="absolute bottom-3 right-4 left-4 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                    style={{ backgroundColor: colors.accent, color: colors.accentText }}
                  >
                    <Gift className="h-3.5 w-3.5" />
                    <span>{currentOffer.rewardHighlight}</span>
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPopupOpen(false)}
                aria-label="Close offer"
                className="absolute top-3 left-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="p-6">
                <p className="text-xs font-bold" style={{ color: colors.accent }}>
                  {currentOffer.badge}
                </p>
                <h3
                  className="tiraz-heading mt-1.5 text-xl font-extrabold lg:text-2xl"
                  style={{ fontFamily: `'${headingFont}', sans-serif` }}
                >
                  {currentOffer.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: colors.mutedText }}>
                  {currentOffer.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPopupOpen(false);
                      handleOfferCta(currentOffer);
                    }}
                    className="flex-1 cursor-pointer px-5 py-3 text-xs font-bold transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: colors.accent,
                      color: colors.accentText,
                      borderRadius: '10px',
                    }}
                  >
                    {currentOffer.ctaLabel}
                  </button>

                  {activeOffers.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handlePrev}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border"
                        style={{ borderColor: colors.border }}
                        aria-label="Previous offer"
                      >
                        <ChevronRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border"
                        style={{ borderColor: colors.border }}
                        aria-label="Next offer"
                      >
                        <ChevronLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        {renderClaimModal()}
      </>
    );
  }

  // SLOT 4: INLINE INTERACTIVE OFFERS CAROUSEL SECTION
  return (
    <>
      <section
        id="offers"
        className="border-b py-14 lg:py-16"
        style={{ borderColor: colors.border }}
      >
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: colors.accent, color: colors.accentText }}
              >
                <Gift className="h-4 w-4" />
              </span>
              <h2
                className="tiraz-heading text-2xl font-bold lg:text-3xl"
                style={{ fontFamily: `'${headingFont}', sans-serif` }}
              >
                {sectionTitle}
              </h2>
            </div>

            {activeOffers.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border"
                  style={{ borderColor: colors.border }}
                  aria-label={paused ? 'Play rotation' : 'Pause rotation'}
                >
                  {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border"
                  style={{ borderColor: colors.border }}
                  aria-label="Previous offer"
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border"
                  style={{ borderColor: colors.border }}
                  aria-label="Next offer"
                >
                  <ChevronLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
                </button>
              </div>
            )}
          </div>

          <div
            key={currentOffer.id}
            className={`grid grid-cols-1 items-center gap-6 overflow-hidden border p-6 md:grid-cols-12 ${motionClass}`}
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: cardCorner,
            }}
          >
            <div className="space-y-4 md:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                  style={{ backgroundColor: colors.accent, color: colors.accentText }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{currentOffer.rewardHighlight}</span>
                </span>
                <span className="text-xs font-semibold" style={{ color: colors.mutedText }}>
                  {currentOffer.badge}
                </span>
              </div>

              <h3
                className="tiraz-heading text-xl font-extrabold leading-snug lg:text-3xl"
                style={{ fontFamily: `'${headingFont}', sans-serif` }}
              >
                {currentOffer.headline}
              </h3>

              <p className="text-sm leading-relaxed" style={{ color: colors.mutedText }}>
                {currentOffer.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleOfferCta(currentOffer)}
                  className="cursor-pointer px-6 py-3 text-xs font-bold transition-transform hover:scale-[1.02]"
                  style={{
                    backgroundColor: colors.accent,
                    color: colors.accentText,
                    borderRadius: '10px',
                  }}
                >
                  {currentOffer.ctaLabel}
                </button>
                {currentOffer.couponCode && (
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(currentOffer.couponCode)}
                    className="inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2.5 font-mono text-xs font-bold"
                    style={{ borderColor: colors.border, borderRadius: '10px' }}
                  >
                    <span>{currentOffer.couponCode}</span>
                    {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                )}
              </div>
            </div>

            {currentOffer.imageUrl && (
              <div
                className="aspect-[16/10] overflow-hidden md:col-span-5"
                style={{ borderRadius: cardCorner }}
              >
                <img
                  src={currentOffer.imageUrl}
                  alt={currentOffer.headline}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>

          {activeOffers.length > 1 && (
            <div className="mt-4 flex items-center justify-center gap-2">
              {activeOffers.map((off, idx) => (
                <button
                  key={off.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`Offer ${idx + 1}`}
                  className="h-2 cursor-pointer rounded-full transition-all"
                  style={{
                    width: idx === currentIdx ? '24px' : '8px',
                    backgroundColor: idx === currentIdx ? colors.accent : colors.border,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>
      {renderClaimModal()}
    </>
  );
};
