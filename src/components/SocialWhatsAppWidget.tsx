import React, { useState } from 'react';
import {
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  MessageCircle,
  Music2,
  Share2,
  Twitter,
  X,
  Youtube,
} from 'lucide-react';
import { PageColors, SocialDisplayStyle, SocialLinkItem, SocialPlatform } from '../types/studio';
import { trackAnalyticsEvent } from '../utils/analytics';

interface SocialWhatsAppWidgetProps {
  displayStyle: SocialDisplayStyle;
  whatsappNumber: string;
  whatsappWelcome: string;
  socialLinks: SocialLinkItem[];
  colors: PageColors;
  insidePreviewFrame?: boolean;
}

export function getPlatformIcon(platform: SocialPlatform) {
  switch (platform) {
    case 'whatsapp':
      return MessageCircle;
    case 'instagram':
      return Instagram;
    case 'tiktok':
      return Music2;
    case 'youtube':
      return Youtube;
    case 'facebook':
      return Facebook;
    case 'x':
      return Twitter;
    case 'linkedin':
      return Linkedin;
    default:
      return Globe;
  }
}

export function resolveSocialHref(
  item: SocialLinkItem,
  whatsappNumber: string,
  whatsappWelcome: string
) {
  if (item.platform === 'whatsapp') {
    const cleanNum = whatsappNumber.replace(/[^\d]/g, '');
    if (!cleanNum) return '#';
    return `https://wa.me/${cleanNum}?text=${encodeURIComponent(whatsappWelcome || '')}`;
  }
  return item.url || '#';
}

export const SocialWhatsAppWidget: React.FC<SocialWhatsAppWidgetProps> = ({
  displayStyle,
  whatsappNumber,
  whatsappWelcome,
  socialLinks,
  colors,
  insidePreviewFrame = false,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const activeLinks = socialLinks.filter((s) => s.enabled);

  if (activeLinks.length === 0) return null;

  // 1. Expandable Floating Drawer ("أيقونة بتتداس عليها تطلع بره وتدخل جوه")
  if (displayStyle === 'floating-drawer') {
    const posClass = insidePreviewFrame ? 'sticky bottom-5 mr-auto ml-5 w-fit z-30' : 'fixed bottom-6 left-6 z-40';

    return (
      <div className={posClass}>
        <div className="flex flex-col items-start gap-2.5">
          {drawerOpen && (
            <div
              className="flex flex-col gap-1.5 rounded-xl border p-2 shadow-xl transition-all duration-200"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              {activeLinks.map((item) => {
                const Icon = getPlatformIcon(item.platform);
                const href = resolveSocialHref(item, whatsappNumber, whatsappWelcome);
                const isWa = item.platform === 'whatsapp';
                return (
                  <a
                    key={item.id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (isWa) trackAnalyticsEvent('whatsapp_click', item.label);
                    }}
                    className="flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition-colors"
                    style={{
                      color: isWa ? '#16A34A' : colors.text,
                      backgroundColor: isWa ? 'rgba(22, 163, 74, 0.08)' : 'transparent',
                    }}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold shadow-lg transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: whatsappNumber ? '#16A34A' : colors.accent,
              color: '#FFFFFF',
            }}
          >
            {drawerOpen ? (
              <>
                <X className="h-4 w-4" />
                <span>إغلاق القائمة</span>
              </>
            ) : (
              <>
                {whatsappNumber ? (
                  <MessageCircle className="h-4 w-4" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )}
                <span>تواصل معنا</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // 2. Side Dock (Pinned edge bar)
  if (displayStyle === 'side-dock') {
    const dockClass = insidePreviewFrame
      ? 'sticky bottom-6 mr-5 w-fit z-30'
      : 'fixed bottom-6 right-6 z-40';
    return (
      <div
        className={`${dockClass} flex items-center gap-1.5 rounded-xl border p-1.5 shadow-lg backdrop-blur-md`}
        style={{
          backgroundColor: `${colors.surface}E6`,
          borderColor: colors.border,
        }}
      >
        {activeLinks.map((item) => {
          const Icon = getPlatformIcon(item.platform);
          const href = resolveSocialHref(item, whatsappNumber, whatsappWelcome);
          const isWa = item.platform === 'whatsapp';
          return (
            <a
              key={item.id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (isWa) trackAnalyticsEvent('whatsapp_click', item.label);
              }}
              title={item.label}
              aria-label={item.label}
              className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:opacity-85"
              style={{
                backgroundColor: isWa ? '#16A34A' : 'transparent',
                color: isWa ? '#FFFFFF' : colors.text,
              }}
            >
              <Icon className="h-4 w-4" />
            </a>
          );
        })}
      </div>
    );
  }

  // 3. Inline Hero / Footer Bar (rendered inline where placed)
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {activeLinks.map((item) => {
        const Icon = getPlatformIcon(item.platform);
        const href = resolveSocialHref(item, whatsappNumber, whatsappWelcome);
        const isWa = item.platform === 'whatsapp';
        return (
          <a
            key={item.id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (isWa) trackAnalyticsEvent('whatsapp_click', item.label);
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors duration-150 hover:opacity-85"
            style={{
              borderColor: isWa ? '#16A34A' : colors.border,
              backgroundColor: isWa ? '#16A34A' : colors.surface,
              color: isWa ? '#FFFFFF' : colors.text,
            }}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{item.label}</span>
          </a>
        );
      })}
    </div>
  );
};
