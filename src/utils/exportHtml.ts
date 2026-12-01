import { PageConfig } from '../types/studio';
import { deriveDownloadFilename } from './pdfDownload';
import { buildQrSvgString } from './qrSvg';
import { parseSmartVideoUrl } from './videoParser';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function generateStandaloneHtml(config: PageConfig): string {
  const { colors, visibility, heroMedia, video } = config;
  const parsedVideo = parseSmartVideoUrl(
    video.rawUrl,
    video.aspectOverride,
    video.triggerMode,
    true
  );

  const activeHeading =
    config.direction === 'rtl' ? config.arHeadingFont : config.enHeadingFont;
  const activeHeadingStack =
    config.direction === 'rtl'
      ? `'${config.arHeadingFont}', '${config.enHeadingFont}', serif`
      : `'${config.enHeadingFont}', '${config.arHeadingFont}', serif`;
  const activeBodyStack =
    config.direction === 'rtl'
      ? `'${config.arBodyFont}', '${config.enBodyFont}', sans-serif`
      : `'${config.enBodyFont}', '${config.arBodyFont}', sans-serif`;
  const storeLayout = config.storeLayout || 'grid';
  const cardRadius = config.layoutEngine === 'swiss-grid' ? 0 : config.cardRadius ?? 14;
  const gridGap = config.gridGap ?? 24;
  const rouhThemeId = config.rouhThemeId || 'default';
  const headingScale = (config.headingScale ?? 100) / 100;
  const bodyScale = (config.bodyScale ?? 100) / 100;
  const headingWeight = config.headingWeight ?? 700;
  const bodyWeight = config.bodyWeight ?? 400;
  const motionStyle = config.motionStyle || 'none';
  const tilt3D = Boolean(config.tilt3D);
  const shineEffect = Boolean(config.shineEffect);
  const smoothScroll = config.smoothScroll !== false;
  const marqueeEnabled = Boolean(config.marqueeEnabled && config.marqueeText?.trim());
  const isNaturally3D =
    config.layoutEngine === 'lusion-3d' ||
    config.layoutEngine === 'aceternity-3d' ||
    config.layoutEngine === 'apple-scroll' ||
    config.layoutEngine === 'cult-avant';
  const hero3DMode = config.hero3DMode || 'auto';
  const is3DEngine =
    hero3DMode === '3d' ? true : hero3DMode === 'static' ? false : isNaturally3D;

  const publishedOffers = (config.offers || []).filter((o) => o.published);
  const publishedDownloads = (config.downloads || []).filter((d) => d.published);
  const publishedExtraMedia = (config.extraMedia || []).filter((e) => e.published);

  const aspectClass =
    parsedVideo.effectiveAspect === '9:16'
      ? 'max-width: 380px; aspect-ratio: 9 / 16; margin: 0 auto;'
      : parsedVideo.effectiveAspect === '1:1'
      ? 'max-width: 520px; aspect-ratio: 1 / 1; margin: 0 auto;'
      : 'width: 100%; aspect-ratio: 16 / 9;';

  const whatsappHref = config.whatsappNumber
    ? `https://wa.me/${config.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
        config.whatsappWelcome || ''
      )}`
    : '#';

  const hasSidebar = config.sidebarMode !== 'hidden';
  const sidebarWidth =
    config.sidebarStyle === 'compact-icons' ? 92 : Math.max(220, config.sidebarWidth || 260);
  const isContrastSidebar = config.sidebarStyle === 'contrast-panel';
  const sidebarBg = isContrastSidebar ? colors.text : colors.surface;
  const sidebarFg = isContrastSidebar ? colors.background : colors.text;
  const sidebarMuted = isContrastSidebar ? colors.background : colors.mutedText;

  const renderSidebarInner = (isDrawer: boolean) =>
    `<div style="display: flex; flex-direction: column; height: 100%; justify-content: space-between; gap: 16px;">
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid ${colors.border}; margin-bottom: 12px;">
          <span style="font-size: 0.78rem; font-weight: 700; opacity: 0.85;">${escapeHtml(
            config.sidebarTitle || (config.language === 'ar' ? 'أقسام المتجر' : 'Directory')
          )}</span>
          ${
            isDrawer
              ? `<button type="button" onclick="rouhToggleSidebar(false)" style="border: 0; background: transparent; color: ${sidebarFg}; font-size: 1.1rem; cursor: pointer; padding: 2px 6px;">✕</button>`
              : ''
          }
        </div>
        ${
          visibility.sidebarSearch && config.sidebarStyle !== 'compact-icons'
            ? `<input type="search" oninput="rouhFilterSidebar(this.value)" placeholder="${
                config.language === 'ar' ? 'ابحث في القائمة...' : 'Filter menu...'
              }" style="width: 100%; margin-bottom: 10px; padding: 7px 10px; border-radius: 8px; border: 1px solid ${
                colors.border
              }; background: ${colors.background}; color: ${colors.text}; font-size: 0.78rem;" />`
            : ''
        }
        <nav style="display: flex; flex-direction: column; gap: 4px;">
          ${(config.sidebarItems || [])
            .map((item) => {
              const isExternal = /^https?:\/\//i.test(item.href);
              const searchKey = `${item.label} ${item.caption || ''}`.toLowerCase();
              return `<a class="rouh-sidebar-link" data-search="${escapeHtml(
                searchKey
              )}" href="${escapeHtml(item.href)}" ${
                isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''
              } onclick="${
                isDrawer && !isExternal ? 'rouhToggleSidebar(false)' : ''
              }" style="display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border-radius: 10px; text-decoration: none; color: ${sidebarFg}; font-size: 0.85rem; font-weight: 600;">
                <span>${escapeHtml(item.label)}</span>
                ${
                  item.caption && config.sidebarStyle !== 'compact-icons'
                    ? `<span style="font-size: 0.72rem; opacity: 0.65; color: ${sidebarMuted}; font-weight: 400;">${escapeHtml(
                        item.caption
                      )}</span>`
                    : ''
                }
              </a>`;
            })
            .join('')}
        </nav>
      </div>
      ${
        visibility.sidebarFooterCard && config.sidebarCtaLabel
          ? `<a href="${escapeHtml(
              config.topNavCtaHref || '#downloads'
            )}" style="display: block; text-align: center; padding: 10px 12px; border-radius: 10px; background: ${
              colors.accent
            }; color: ${colors.accentText}; text-decoration: none; font-size: 0.8rem; font-weight: 700;">${escapeHtml(
              config.sidebarCtaLabel
            )}</a>`
          : ''
      }
    </div>`;

  const sidebarFixedHtml =
    config.sidebarMode === 'fixed'
      ? `<aside class="rouh-fixed-sidebar" style="width: ${sidebarWidth}px; flex-shrink: 0; background: ${sidebarBg}; color: ${sidebarFg}; border-${
          config.sidebarSide === 'left' ? 'right' : 'left'
        }: 1px solid ${colors.border}; padding: 20px 16px; position: sticky; top: 65px; align-self: flex-start; max-height: calc(100vh - 65px); overflow-y: auto;">
          ${renderSidebarInner(false)}
        </aside>`
      : '';

  const sidebarDrawerHtml = hasSidebar
    ? `<div id="rouh-sidebar-backdrop" onclick="rouhToggleSidebar(false)" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.42); z-index: 60;"></div>
       <aside id="rouh-sidebar-drawer" style="display: none; position: fixed; top: 0; bottom: 0; ${
         config.sidebarSide === 'left' ? 'left: 0;' : 'right: 0;'
       } width: min(${sidebarWidth}px, 86vw); background: ${sidebarBg}; color: ${sidebarFg}; z-index: 65; padding: 20px 16px; overflow-y: auto; box-shadow: 0 20px 50px rgba(0,0,0,0.28);">
         ${renderSidebarInner(true)}
       </aside>`
    : '';

  const storeBannerHtml =
    visibility.profileBanner &&
    (config.bannerImageUrl || config.bannerTitle || config.bannerSubtitle)
      ? `<section id="store-banner" style="border-bottom: 1px solid ${colors.border}; padding: 20px 24px;">
          <div style="max-width: 1200px; margin: 0 auto; position: relative; overflow: hidden; border: 1px solid ${
            colors.border
          }; border-radius: ${cardRadius}px; background: ${colors.surface}; padding: 24px 28px;">
            ${
              config.bannerImageUrl
                ? `<img src="${escapeHtml(config.bannerImageUrl)}" alt="${escapeHtml(
                    config.bannerTitle || config.brandName
                  )}" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;" />
                   <div style="position: absolute; inset: 0; background: linear-gradient(90deg, ${
                     colors.background
                   }EA 0%, ${colors.background}B8 55%, ${colors.background}66 100%);"></div>`
                : ''
            }
            <div style="position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;">
              <div>
                ${
                  config.bannerTitle
                    ? `<h2 style="margin: 0; font-family: '${activeHeading}', serif; font-size: 1.25rem;">${escapeHtml(
                        config.bannerTitle
                      )}</h2>`
                    : ''
                }
                ${
                  config.bannerSubtitle
                    ? `<p style="margin: 4px 0 0 0; font-size: 0.88rem; color: ${colors.mutedText};">${escapeHtml(
                        config.bannerSubtitle
                      )}</p>`
                    : ''
                }
              </div>
              ${
                config.artistAvatarUrl
                  ? `<img src="${escapeHtml(config.artistAvatarUrl)}" alt="${escapeHtml(
                      config.artistDisplayName || config.brandName
                    )}" style="width: 56px; height: 56px; border-radius: 999px; object-fit: cover; border: 2px solid ${
                      colors.accent
                    };" />`
                  : ''
              }
            </div>
          </div>
        </section>`
      : '';

  const navHtml = visibility.topNav
    ? `<header style="border-bottom: 1px solid ${colors.border}; background: ${colors.background}; position: ${
        config.topNavSticky ? 'sticky' : 'relative'
      }; top: 0; z-index: 40;">
        <div style="max-width: 1200px; margin: 0 auto; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            ${
              hasSidebar
                ? `<button type="button" onclick="rouhToggleSidebar(true)" class="${
                    config.sidebarMode === 'fixed' ? 'rouh-mobile-only-btn' : ''
                  }" style="border: 1px solid ${colors.border}; background: ${colors.surface}; color: ${colors.text}; border-radius: 8px; padding: 6px 10px; cursor: pointer; font-weight: 700;">☰</button>`
                : ''
            }
            <a href="#top" style="display: flex; align-items: center; gap: 10px; text-decoration: none; color: ${colors.text}; font-weight: 700; font-size: 1.15rem; font-family: '${activeHeading}', serif;">
              ${
                config.logoUrl
                  ? `<img src="${escapeHtml(config.logoUrl)}" alt="${escapeHtml(config.brandName)}" style="height: ${config.logoSize}px; width: auto; object-fit: contain;" />`
                  : ''
              }
              ${config.showBrandText ? `<span>${escapeHtml(config.brandName)}</span>` : ''}
            </a>
          </div>
          <nav style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap;">
            ${config.topNavLinks
              .map(
                (l) =>
                  `<a href="${escapeHtml(l.href)}" style="color: ${colors.mutedText}; text-decoration: none; font-size: 0.9rem; font-weight: 500;">${escapeHtml(
                    l.label
                  )}</a>`
              )
              .join('')}
          </nav>
          ${
            visibility.topNavCta
              ? `<a href="${escapeHtml(config.topNavCtaHref)}" style="background: ${colors.accent}; color: ${colors.accentText}; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-size: 0.9rem; font-weight: 600;">${escapeHtml(
                  config.topNavCtaLabel
                )}</a>`
              : ''
          }
        </div>
      </header>`
    : '';

  const offersCarouselHtml =
    visibility.offersSection && publishedOffers.length > 0
      ? `<section id="offers" style="max-width: 1200px; margin: 0 auto; padding: 48px 24px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; flex-wrap: wrap;">
            <h2 style="font-family: '${activeHeading}', serif; font-size: calc(1.75rem * ${headingScale}); font-weight: 700; margin: 0;">${escapeHtml(
              config.offersSectionTitle || (config.language === 'ar' ? 'عروض حصرية' : 'Exclusive Offers')
            )}</h2>
            ${
              publishedOffers.length > 1
                ? `<div style="display: flex; gap: 8px;">
                    <button type="button" onclick="rouhShiftOffer(-1)" style="width: 36px; height: 36px; border-radius: 999px; border: 1px solid ${colors.border}; background: ${colors.surface}; color: ${colors.text}; cursor: pointer; font-weight: 700;">‹</button>
                    <button type="button" onclick="rouhShiftOffer(1)" style="width: 36px; height: 36px; border-radius: 999px; border: 1px solid ${colors.border}; background: ${colors.surface}; color: ${colors.text}; cursor: pointer; font-weight: 700;">›</button>
                  </div>`
                : ''
            }
          </div>
          <div id="rouh-offers-track">
            ${publishedOffers
              .map(
                (offer, idx) => `<div class="rouh-offer-slide" data-idx="${idx}" style="display: ${
                  idx === 0 ? 'flex' : 'none'
                }; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 24px; background: ${
                  colors.surface
                }; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; padding: 28px;">
                  <div style="max-width: 680px;">
                    <span style="display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; background: ${
                      colors.accent
                    }; color: ${colors.accentText}; margin-bottom: 10px;">${escapeHtml(
                  offer.badge
                )} · ${escapeHtml(offer.rewardHighlight)}</span>
                    <h3 style="margin: 0 0 8px 0; font-family: '${activeHeading}', serif; font-size: calc(1.45rem * ${headingScale});">${escapeHtml(
                  offer.headline
                )}</h3>
                    <p style="margin: 0; color: ${colors.mutedText};">${escapeHtml(
                  offer.description
                )}</p>
                  </div>
                  <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                    ${
                      offer.couponCode
                        ? `<code style="padding: 8px 14px; border-radius: 8px; border: 1px dashed ${colors.accent}; font-weight: 700; font-size: 0.9rem;">${escapeHtml(
                            offer.couponCode
                          )}</code>`
                        : ''
                    }
                    <button type="button" onclick="rouhOpenClaimModal(${idx})" style="background: ${
                  colors.accent
                }; color: ${colors.accentText}; border: 0; padding: 12px 24px; border-radius: 10px; font-weight: 700; cursor: pointer;">${escapeHtml(
                  offer.ctaLabel
                )}</button>
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const videoHtml =
    visibility.videoSection && video.enabled
      ? `<section id="video" style="max-width: 1200px; margin: 0 auto; padding: 64px 24px;">
          <div style="margin-bottom: 28px;">
            <h2 style="font-family: '${activeHeading}', serif; font-size: calc(2rem * ${headingScale}); font-weight: 700; margin: 0 0 8px 0;">${escapeHtml(
              video.sectionTitle
            )}</h2>
            <p style="color: ${colors.mutedText}; margin: 0;">${escapeHtml(video.sectionSubtitle)}</p>
          </div>
          <div style="${aspectClass} border-radius: ${cardRadius}px; overflow: hidden; border: 1px solid ${colors.border}; background: #09090b; position: relative;">
            ${
              parsedVideo.embedUrl
                ? parsedVideo.platform === 'direct-file'
                  ? `<video src="${escapeHtml(parsedVideo.embedUrl)}" controls playsinline style="width: 100%; height: 100%; object-fit: cover;"></video>`
                  : `<iframe src="${escapeHtml(
                      parsedVideo.embedUrl
                    )}" style="width: 100%; height: 100%; border: 0;" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
                : `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #fff; padding: 24px; text-align: center;">Embedded Showcase Player</div>`
            }
          </div>
        </section>`
      : '';

  const featuresHtml =
    visibility.featuresSection
      ? `<section id="features" style="max-width: 1200px; margin: 0 auto; padding: 64px 24px;">
          <h2 style="font-family: '${activeHeading}', serif; font-size: calc(2rem * ${headingScale}); font-weight: 700; margin: 0 0 32px 0;">${escapeHtml(
            config.featuresTitle
          )}</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;">
            ${config.features
              .map(
                (f) => `<div class="rouh-reveal" style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; padding: 24px;">
                  <div style="font-size: 0.85rem; color: ${colors.accent}; font-weight: 700; margin-bottom: 8px;">${escapeHtml(
                  f.index
                )}</div>
                  <h3 style="margin: 0 0 8px 0; font-size: 1.15rem; font-family: '${activeHeading}', serif;">${escapeHtml(f.title)}</h3>
                  <p style="margin: 0; color: ${colors.mutedText}; font-size: 0.95rem;">${escapeHtml(
                  f.description
                )}</p>
                </div>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const extraMediaHtml =
    publishedExtraMedia.length > 0
      ? `<div style="margin-top: 32px; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: ${gridGap}px;">
          ${publishedExtraMedia
            .map((em) => {
              if (em.type === 'video') {
                const p = parseSmartVideoUrl(em.url, 'auto', 'click', true);
                return `<div style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; overflow: hidden;">
                  <div style="aspect-ratio: 16/9; background: #09090b;">
                    ${
                      p.embedUrl
                        ? p.platform === 'direct-file'
                          ? `<video src="${escapeHtml(p.embedUrl)}" controls playsinline style="width:100%;height:100%;object-fit:cover;"></video>`
                          : `<iframe src="${escapeHtml(p.embedUrl)}" style="width:100%;height:100%;border:0;" allowfullscreen></iframe>`
                        : ''
                    }
                  </div>
                  <div style="padding: 14px; font-weight: 600;">${escapeHtml(em.title)}</div>
                </div>`;
              }
              return `<div style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; overflow: hidden;">
                <img src="${escapeHtml(em.url)}" alt="${escapeHtml(em.title)}" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block;" />
                <div style="padding: 14px; font-weight: 600;">${escapeHtml(em.title)}</div>
              </div>`;
            })
            .join('')}
        </div>`
      : '';

  const galleryHtml =
    visibility.gallerySection && (config.gallery.length > 0 || publishedExtraMedia.length > 0)
      ? `<section id="gallery" style="max-width: 1200px; margin: 0 auto; padding: 64px 24px;">
          <h2 style="font-family: '${activeHeading}', serif; font-size: calc(2rem * ${headingScale}); font-weight: 700; margin: 0 0 24px 0;">${escapeHtml(
            config.galleryTitle
          )}</h2>
          ${
            visibility.artistStory &&
            (config.artistStoryTitle ||
              config.artistStoryText ||
              config.artistDisplayName ||
              config.artistAvatarUrl ||
              (config.artistCustomLinks && config.artistCustomLinks.some((l) => l.enabled && l.url)))
              ? `<div id="artist-story" style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; padding: 24px; margin-bottom: 32px; display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
                  ${
                    config.artistAvatarUrl
                      ? `<img src="${escapeHtml(config.artistAvatarUrl)}" alt="${escapeHtml(
                          config.artistDisplayName || config.brandName
                        )}" style="width: 80px; height: 80px; border-radius: 16px; object-fit: cover; border: 1px solid ${
                          colors.border
                        }; flex-shrink: 0;" />`
                      : ''
                  }
                  <div style="flex: 1; min-width: 240px;">
                    <div style="font-size: 0.75rem; font-weight: 700; color: ${colors.accent}; margin-bottom: 6px;">${
                  config.language === 'ar' ? 'نبذة الفنان والاستوديو' : 'ARTIST PROFILE & STORY'
                }${
                  config.artistDisplayName
                    ? ` · <span style="color: ${colors.text};">${escapeHtml(config.artistDisplayName)}${
                        config.artistRole ? ` (${escapeHtml(config.artistRole)})` : ''
                      }</span>`
                    : ''
                }</div>
                    ${
                      config.artistStoryTitle
                        ? `<h3 style="margin: 0 0 8px 0; font-family: '${activeHeading}', serif; font-size: 1.35rem;">${escapeHtml(
                            config.artistStoryTitle
                          )}</h3>`
                        : ''
                    }
                    ${
                      config.artistStoryText
                        ? `<p style="margin: 0; color: ${colors.mutedText}; max-width: 72ch; font-size: 0.95rem;">${escapeHtml(
                            config.artistStoryText
                          )}</p>`
                        : ''
                    }
                    ${
                      config.artistCustomLinks &&
                      config.artistCustomLinks.some((l) => l.enabled && l.url.trim())
                        ? `<div style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 8px;">
                            ${config.artistCustomLinks
                              .filter((l) => l.enabled && l.url.trim())
                              .map(
                                (link) =>
                                  `<a href="${escapeHtml(
                                    link.url
                                  )}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 8px; border: 1px solid ${
                                    colors.border
                                  }; background: ${colors.background}; color: ${
                                    colors.text
                                  }; text-decoration: none; font-size: 0.8rem; font-weight: 600;">${escapeHtml(
                                    link.label
                                  )}${
                                    link.badge
                                      ? ` <span style="background: ${colors.accent}; color: ${colors.accentText}; border-radius: 4px; padding: 1px 6px; font-size: 0.7rem;">${escapeHtml(
                                          link.badge
                                        )}</span>`
                                      : ''
                                  }</a>`
                              )
                              .join('')}
                          </div>`
                        : ''
                    }
                  </div>
                </div>`
              : ''
          }
          <div class="rouh-gallery-container">
            ${config.gallery
              .map((item, idx) => {
                if (storeLayout === 'editorial') {
                  const reverse = idx % 2 === 1;
                  return `<article class="rouh-reveal rouh-gallery-card rouh-editorial-card${reverse ? ' is-reverse' : ''}" style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px;">
                    <div class="rouh-editorial-media" style="border-radius: ${Math.max(0, cardRadius - 4)}px; overflow: hidden;">
                      <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
                    </div>
                    <div class="rouh-editorial-body">
                      <div style="font-size: 0.8rem; color: ${colors.accent}; margin-bottom: 8px;">0${idx + 1}. · ${escapeHtml(item.category)}</div>
                      <h3 style="margin: 0 0 8px 0; font-family: '${activeHeading}', serif; font-size: 1.4rem;">${escapeHtml(item.title)}</h3>
                      <p style="margin: 0; color: ${colors.mutedText}; font-size: 0.92rem;">${escapeHtml(item.priceOrMeta)}</p>
                    </div>
                  </article>`;
                }
                if (storeLayout === 'bento') {
                  return `<article class="rouh-reveal rouh-gallery-card rouh-bento-card" style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px;">
                    <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" style="width: 100%; height: 100%; min-height: 240px; object-fit: cover; display: block;" />
                    <div class="rouh-bento-overlay">
                      <div style="font-size: 0.78rem; color: rgba(255,255,255,0.78); margin-bottom: 4px;">${escapeHtml(item.category)} · ${escapeHtml(item.priceOrMeta)}</div>
                      <h3 style="margin: 0; font-family: '${activeHeading}', serif; font-size: 1.15rem; color: #ffffff;">${escapeHtml(item.title)}</h3>
                    </div>
                  </article>`;
                }
                const ratio =
                  storeLayout === 'masonry'
                    ? idx % 3 === 0
                      ? '3 / 4'
                      : idx % 3 === 1
                      ? '4 / 3'
                      : '1 / 1'
                    : '4 / 3';
                return `<article class="rouh-reveal rouh-gallery-card" style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; overflow: hidden;">
                  <div style="aspect-ratio: ${ratio}; overflow: hidden;">
                    <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
                  </div>
                  <div style="padding: 18px;">
                    <div style="font-size: 0.78rem; color: ${colors.mutedText}; margin-bottom: 6px;">${escapeHtml(item.category)} · ${escapeHtml(item.priceOrMeta)}</div>
                    <h3 style="margin: 0; font-family: '${activeHeading}', serif; font-size: 1.05rem;">${escapeHtml(item.title)}</h3>
                  </div>
                </article>`;
              })
              .join('')}
          </div>
          ${extraMediaHtml}
        </section>`
      : '';

  const downloadsHtml =
    visibility.downloadsSection && publishedDownloads.length > 0
      ? `<section id="downloads" style="max-width: 1200px; margin: 0 auto; padding: 64px 24px;">
          <h2 style="font-family: '${activeHeading}', serif; font-size: calc(2rem * ${headingScale}); font-weight: 700; margin: 0 0 28px 0;">${escapeHtml(
            config.downloadsTitle
          )}</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
            ${publishedDownloads
              .map((doc) => {
                const fileExtLabel = escapeHtml((doc.fileExt || 'FILE').toUpperCase());
                const fileName = escapeHtml(deriveDownloadFilename(doc, doc.fileUrl || ''));
                const btnText = escapeHtml(
                  doc.buttonLabel || (config.language === 'ar' ? 'تحميل الملف' : 'Download File')
                );
                return `<div class="rouh-reveal" style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; padding: 22px; display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">
                  <div>
                    <div style="font-size: 0.75rem; font-weight: 700; color: ${colors.accent}; margin-bottom: 6px;">${fileExtLabel} · ${escapeHtml(doc.fileSize)}</div>
                    <h3 style="margin: 0 0 6px 0; font-family: '${activeHeading}', serif; font-size: 1.15rem;">${escapeHtml(doc.title)}</h3>
                    <p style="margin: 0; color: ${colors.mutedText}; font-size: 0.9rem;">${escapeHtml(doc.description)}</p>
                  </div>
                  <a href="${
                    doc.fileUrl.startsWith('sample://') ? '#' : escapeHtml(doc.fileUrl)
                  }" download="${fileName}" style="display: inline-block; text-align: center; background: ${colors.accent}; color: ${colors.accentText}; padding: 10px 18px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 0.9rem;">${btnText}</a>
                </div>`;
              })
              .join('')}
          </div>
        </section>`
      : '';

  const pricingHtml =
    visibility.pricingSection && config.pricing.length > 0
      ? `<section id="pricing" style="max-width: 1200px; margin: 0 auto; padding: 64px 24px;">
          <h2 style="font-family: '${activeHeading}', serif; font-size: calc(2rem * ${headingScale}); font-weight: 700; margin: 0 0 32px 0;">${escapeHtml(
            config.pricingTitle
          )}</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;">
            ${config.pricing
              .map(
                (plan) => `<div class="rouh-reveal" style="background: ${colors.surface}; border: 1px solid ${
                  plan.highlighted ? colors.accent : colors.border
                }; border-radius: ${cardRadius}px; padding: 24px; display: flex; flex-direction: column; justify-content: space-between;">
                  <div>
                    <div style="font-size: 0.78rem; color: ${colors.mutedText};">${escapeHtml(plan.audience)}</div>
                    <h3 style="margin: 6px 0 0 0; font-family: '${activeHeading}', serif; font-size: 1.25rem;">${escapeHtml(plan.name)}</h3>
                    <div style="margin: 14px 0; font-size: 1.85rem; font-weight: 800;">${escapeHtml(plan.price)} <span style="font-size: 0.8rem; font-weight: 400; color: ${colors.mutedText};">/ ${escapeHtml(plan.cadence)}</span></div>
                    <ul style="margin: 0; padding: 16px 0 0 0; list-style: none; border-top: 1px solid ${colors.border}; font-size: 0.9rem; color: ${colors.mutedText};">
                      ${plan.features.map((f) => `<li style="margin-bottom: 8px;">• ${escapeHtml(f)}</li>`).join('')}
                    </ul>
                  </div>
                  <a href="#top" style="margin-top: 20px; display: block; text-align: center; padding: 10px 16px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 0.9rem; background: ${
                    plan.highlighted ? colors.accent : 'transparent'
                  }; color: ${plan.highlighted ? colors.accentText : colors.text}; border: ${
                  plan.highlighted ? 'none' : `1px solid ${colors.border}`
                };">${escapeHtml(plan.ctaLabel)}</a>
                </div>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const testimonialsHtml =
    visibility.testimonialsSection && config.testimonials.length > 0
      ? `<section id="testimonials" style="max-width: 1200px; margin: 0 auto; padding: 64px 24px;">
          <h2 style="font-family: '${activeHeading}', serif; font-size: calc(2rem * ${headingScale}); font-weight: 700; margin: 0 0 32px 0;">${escapeHtml(
            config.testimonialsTitle
          )}</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
            ${config.testimonials
              .map(
                (t) => `<blockquote class="rouh-reveal" style="margin: 0; background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; padding: 24px;">
                  <p style="margin: 0 0 16px 0; font-size: 1rem;">«${escapeHtml(t.quote)}»</p>
                  <footer style="border-top: 1px solid ${colors.border}; padding-top: 12px; font-size: 0.8rem; color: ${colors.mutedText};">
                    <strong style="color: ${colors.text};">${escapeHtml(t.author)}</strong> · ${escapeHtml(t.role)} — ${escapeHtml(t.organization)}
                  </footer>
                </blockquote>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const comm = config.commission;
  const commMaterials = comm?.materials?.length ? comm.materials : ['خزف', 'نحاس', 'خشب'];
  const commDimensions = comm?.dimensions?.length ? comm.dimensions : ['25 cm', '45 cm', '80+ cm'];
  const commBudgets = comm?.budgetRanges?.length ? comm.budgetRanges : ['Standard', 'Collectors', 'Bespoke'];

  const commissionHtml = visibility.commissionSection
    ? `<section id="commission" style="max-width: 1200px; margin: 0 auto; padding: 64px 24px;">
        <h2 style="font-family: '${activeHeading}', serif; font-size: calc(2rem * ${headingScale}); font-weight: 700; margin: 0 0 8px 0;">${escapeHtml(
          comm?.sectionTitle || (config.language === 'ar' ? 'اطلب تنفيذ قطعة مخصصة' : 'Custom Commission')
        )}</h2>
        <p style="color: ${colors.mutedText}; margin: 0 0 24px 0;">${escapeHtml(
          comm?.sectionSubtitle || ''
        )}</p>
        <form onsubmit="return rouhSubmitCommission(event)" style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; padding: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 700; margin-bottom: 6px;">${config.language === 'ar' ? 'الخامة' : 'Material'}</label>
            <select id="comm-material" style="width: 100%; padding: 9px; border-radius: 8px; border: 1px solid ${colors.border}; background: ${colors.background}; color: ${colors.text};">
              ${commMaterials.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 700; margin-bottom: 6px;">${config.language === 'ar' ? 'المقاس' : 'Dimensions'}</label>
            <select id="comm-dim" style="width: 100%; padding: 9px; border-radius: 8px; border: 1px solid ${colors.border}; background: ${colors.background}; color: ${colors.text};">
              ${commDimensions.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 700; margin-bottom: 6px;">${config.language === 'ar' ? 'الميزانية' : 'Budget'}</label>
            <select id="comm-budget" style="width: 100%; padding: 9px; border-radius: 8px; border: 1px solid ${colors.border}; background: ${colors.background}; color: ${colors.text};">
              ${commBudgets.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 700; margin-bottom: 6px;">${config.language === 'ar' ? 'الاسم' : 'Name'}</label>
            <input id="comm-name" required style="width: 100%; padding: 9px; border-radius: 8px; border: 1px solid ${colors.border}; background: ${colors.background}; color: ${colors.text};" />
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 700; margin-bottom: 6px;">${config.language === 'ar' ? 'الهاتف' : 'Phone'}</label>
            <input id="comm-phone" required style="width: 100%; padding: 9px; border-radius: 8px; border: 1px solid ${colors.border}; background: ${colors.background}; color: ${colors.text};" />
          </div>
          <div style="display: flex; align-items: flex-end;">
            <button type="submit" style="width: 100%; background: ${colors.accent}; color: ${colors.accentText}; border: 0; padding: 10px 18px; border-radius: 10px; font-weight: 700; cursor: pointer;">${escapeHtml(
              comm?.submitLabel || (config.language === 'ar' ? 'إرسال عبر واتساب' : 'Send via WhatsApp')
            )}</button>
          </div>
        </form>
      </section>`
    : '';

  const qrCfg = config.qrCard;
  const qrUrl = (qrCfg?.targetUrl || '').trim() || 'https://tiraz-studio.local/';
  const qrInlineSvg = buildQrSvgString(qrUrl, '#141414', '#FFFFFF', 180);
  const qrHtml = visibility.qrSection
    ? `<section id="qr-card" style="max-width: 1200px; margin: 0 auto; padding: 64px 24px;">
        <div style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: ${cardRadius}px; padding: 28px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 24px;">
          <div style="max-width: 560px;">
            <div style="font-size: 0.78rem; font-weight: 700; color: ${colors.accent}; margin-bottom: 8px;">${escapeHtml(
              qrCfg?.printTagLabel || 'STUDIO QR'
            )}</div>
            <h2 style="font-family: '${activeHeading}', serif; font-size: calc(1.75rem * ${headingScale}); font-weight: 700; margin: 0 0 8px 0;">${escapeHtml(
              qrCfg?.sectionTitle || (config.language === 'ar' ? 'كارت QR الرقمي' : 'Studio QR Card')
            )}</h2>
            <p style="margin: 0; color: ${colors.mutedText};">${escapeHtml(qrCfg?.cardSubtitle || '')}</p>
          </div>
          <div style="background: #FAF8F4; color: #1C1917; border: 1px solid #D8CFC0; border-radius: 14px; padding: 18px; text-align: center; min-width: 220px;">
            <div style="font-weight: 800; font-size: 0.95rem; margin-bottom: 10px;">${escapeHtml(config.brandName)}</div>
            <div style="display: inline-block; background: #fff; padding: 8px; border-radius: 10px;">${qrInlineSvg}</div>
            <div style="font-size: 0.75rem; margin-top: 8px; color: #57534E;">${escapeHtml(qrCfg?.careNote || '')}</div>
          </div>
        </div>
      </section>`
    : '';

  const sectionHtmlMap: Record<string, string> = {
    offers: offersCarouselHtml,
    video: videoHtml,
    features: featuresHtml,
    gallery: galleryHtml,
    commission: commissionHtml,
    downloads: downloadsHtml,
    qr: qrHtml,
    pricing: pricingHtml,
    testimonials: testimonialsHtml,
  };

  const orderedSectionsHtml = (
    config.sectionOrder && config.sectionOrder.length > 0
      ? config.sectionOrder
      : ['offers', 'video', 'features', 'gallery', 'commission', 'downloads', 'qr', 'pricing', 'testimonials']
  )
    .map((key) => sectionHtmlMap[key] || '')
    .join('\n');

  const marqueeHtml = marqueeEnabled
    ? `<div class="rouh-marquee-wrapper" style="background: ${colors.accent}; color: ${colors.accentText};">
        <div class="rouh-marquee-content">
          <span>${escapeHtml(config.marqueeText || '')}</span>
          <span>✦</span>
          <span>${escapeHtml(config.marqueeText || '')}</span>
          <span>✦</span>
          <span>${escapeHtml(config.marqueeText || '')}</span>
        </div>
      </div>`
    : '';

  return `<!doctype html>
<html lang="${config.language}" dir="${config.direction}" data-theme="${escapeHtml(rouhThemeId)}" data-typography="${config.typographyPersona}" data-layout="${escapeHtml(storeLayout)}" data-motion="${escapeHtml(motionStyle)}" data-tilt="${tilt3D ? 'on' : 'off'}" data-shine="${shineEffect ? 'on' : 'off'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(config.brandName)} — ${escapeHtml(config.heroTitle)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700;800&family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@300;400;500;600;700;800&family=Caveat:wght@400;500;600;700&family=Changa:wght@300;400;500;600;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=IBM+Plex+Sans:wght@300;400;500;600;700&family=Lemonada:wght@300;400;500;600;700&family=Noto+Kufi+Arabic:wght@300;400;500;600;700;800&family=Noto+Naskh+Arabic:wght@400;500;600;700&family=Outfit:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Readex+Pro:wght@300;400;500;600;700&family=Syne:wght@400;500;600;700;800&family=Tajawal:wght@300;400;500;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --font-ar-heading: '${config.arHeadingFont}', '${config.enHeadingFont}', serif;
      --font-ar-body: '${config.arBodyFont}', '${config.enBodyFont}', sans-serif;
      --font-en-heading: '${config.enHeadingFont}', '${config.arHeadingFont}', serif;
      --font-en-body: '${config.enBodyFont}', '${config.arBodyFont}', sans-serif;
      --bg-main: ${colors.background};
      --bg-card: ${colors.surface};
      --text-primary: ${colors.text};
      --text-secondary: ${colors.mutedText};
      --accent-primary: ${colors.accent};
      --border-color: ${colors.border};
      --card-radius: ${cardRadius}px;
      --grid-gap: ${gridGap}px;
      --heading-scale: ${headingScale};
      --body-scale: ${bodyScale};
      --heading-weight: ${headingWeight};
      --body-weight: ${bodyWeight};
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: ${smoothScroll ? 'smooth' : 'auto'}; }
    html, body {
      overscroll-behavior-x: none;
      overscroll-behavior-y: contain;
      touch-action: pan-y;
      overflow-x: clip;
    }
    body {
      margin: 0;
      background: var(--bg-main);
      color: var(--text-primary);
      font-family: ${activeBodyStack};
      font-weight: var(--body-weight, 400);
      font-size: calc(1rem * var(--body-scale, 1));
      line-height: 1.65;
    }
    h1, h2, h3, h4, .tiraz-heading {
      font-family: ${activeHeadingStack} !important;
      font-weight: var(--heading-weight, 700) !important;
    }
    .rouh-marquee-wrapper {
      overflow: hidden;
      white-space: nowrap;
      display: flex;
      align-items: center;
      padding: 10px 0;
      position: relative;
      z-index: 45;
    }
    .rouh-marquee-content {
      display: inline-flex;
      align-items: center;
      gap: 32px;
      min-width: 200%;
      font-size: 0.85rem;
      font-weight: 700;
      animation: rouhMarqueeRtl 22s linear infinite;
    }
    .rouh-marquee-wrapper:hover .rouh-marquee-content { animation-play-state: paused; }
    @keyframes rouhMarqueeRtl { 0% { transform: translateX(0%); } 100% { transform: translateX(50%); } }
    [dir="ltr"] .rouh-marquee-content { animation-name: rouhMarqueeLtr; }
    @keyframes rouhMarqueeLtr { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
    .rouh-gallery-card {
      position: relative;
      overflow: hidden;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.5s ease;
    }
    [data-shine="on"] .rouh-gallery-card img { transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1); }
    [data-shine="on"] .rouh-gallery-card:hover img { transform: scale(1.07); }
    [data-shine="on"] .rouh-gallery-card::after {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 50%;
      height: 100%;
      background: linear-gradient(to right, transparent, rgba(255,255,255,0.25), transparent);
      transform: skewX(-25deg);
      transition: left 0.7s ease;
      pointer-events: none;
    }
    [data-shine="on"] .rouh-gallery-card:hover::after { left: 150%; }
    [data-motion="smooth-up"] .rouh-reveal,
    [data-motion="slide-sides"] .rouh-reveal,
    [data-motion="zoom-in"] .rouh-reveal,
    [data-motion="flip-3d"] .rouh-reveal {
      opacity: 0;
      transition: opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1), transform 0.85s cubic-bezier(0.16, 1, 0.3, 1);
    }
    [data-motion="smooth-up"] .rouh-reveal { transform: translateY(40px); }
    [data-motion="smooth-up"] .rouh-reveal.is-visible { opacity: 1; transform: translateY(0); }
    [data-motion="slide-sides"] .rouh-reveal:nth-child(odd) { transform: translateX(44px); }
    [data-motion="slide-sides"] .rouh-reveal:nth-child(even) { transform: translateX(-44px); }
    [data-motion="slide-sides"] .rouh-reveal.is-visible { opacity: 1; transform: translateX(0); }
    [data-motion="zoom-in"] .rouh-reveal { transform: scale(0.9); }
    [data-motion="zoom-in"] .rouh-reveal.is-visible { opacity: 1; transform: scale(1); }
    [data-motion="flip-3d"] .rouh-reveal { transform: perspective(800px) rotateX(12deg) translateY(24px); }
    [data-motion="flip-3d"] .rouh-reveal.is-visible { opacity: 1; transform: perspective(800px) rotateX(0deg) translateY(0); }
    [data-layout="grid"] .rouh-gallery-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: var(--grid-gap, 24px);
    }
    [data-layout="masonry"] .rouh-gallery-container {
      column-count: 1;
      column-gap: var(--grid-gap, 24px);
    }
    @media (min-width: 768px) {
      [data-layout="masonry"] .rouh-gallery-container { column-count: 3; }
    }
    [data-layout="masonry"] .rouh-gallery-card {
      break-inside: avoid;
      margin-bottom: var(--grid-gap, 24px);
    }
    [data-layout="editorial"] .rouh-gallery-container {
      display: flex;
      flex-direction: column;
      gap: calc(var(--grid-gap, 24px) * 1.25);
    }
    .rouh-editorial-card {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
      padding: 20px;
      align-items: center;
    }
    .rouh-editorial-media { aspect-ratio: 16 / 10; }
    @media (min-width: 768px) {
      .rouh-editorial-card { grid-template-columns: 7fr 5fr; }
      .rouh-editorial-card.is-reverse .rouh-editorial-media { order: 2; }
      .rouh-editorial-card.is-reverse .rouh-editorial-body { order: 1; }
    }
    [data-layout="bento"] .rouh-gallery-container {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--grid-gap, 24px);
    }
    .rouh-bento-card {
      position: relative;
      overflow: hidden;
    }
    .rouh-bento-overlay {
      position: absolute;
      inset: auto 0 0 0;
      padding: 20px;
      background: linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.25), transparent);
    }
    @media (min-width: 768px) {
      [data-layout="bento"] .rouh-gallery-container {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        grid-auto-rows: 260px;
      }
      [data-layout="bento"] .rouh-gallery-card:first-child {
        grid-column: span 2;
        grid-row: span 2;
      }
      [data-layout="bento"] .rouh-gallery-card:nth-child(2),
      [data-layout="bento"] .rouh-gallery-card:nth-child(3) {
        grid-column: span 2;
      }
    }
    .rouh-shell { display: flex; align-items: stretch; }
    .rouh-shell-main { flex: 1; min-width: 0; }
    .rouh-fixed-sidebar { display: none; }
    .rouh-mobile-only-btn { display: inline-flex; }
    @media (min-width: 1024px) {
      .rouh-fixed-sidebar { display: block; }
      .rouh-mobile-only-btn { display: none !important; }
    }
  </style>
</head>
<body id="top">
  ${marqueeHtml}
  ${navHtml}
  ${sidebarDrawerHtml}
  <div class="rouh-shell">
    ${config.sidebarMode === 'fixed' && config.sidebarSide === 'right' && config.direction === 'rtl' ? sidebarFixedHtml : ''}
    ${config.sidebarMode === 'fixed' && config.sidebarSide === 'left' && config.direction === 'ltr' ? sidebarFixedHtml : ''}
    <div class="rouh-shell-main">
      ${storeBannerHtml}
      <main>
    <section style="position: relative; overflow: hidden; min-height: 520px; display: flex; align-items: center; border-bottom: 1px solid ${colors.border};">
      ${
        heroMedia.placement === 'behind' && heroMedia.imageUrl
          ? `<img src="${escapeHtml(heroMedia.imageUrl)}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: ${
              heroMedia.opacity / 100
            }; filter: blur(${heroMedia.blurAmount}px);" />
             <div style="position: absolute; inset: 0; background: ${colors.background}; opacity: ${
              heroMedia.scrimOpacity / 100
            };"></div>`
          : ''
      }
      <div style="position: relative; z-index: 2; max-width: 1200px; margin: 0 auto; padding: 72px 24px; width: 100%;">
        ${
          visibility.heroKicker
            ? `<p style="color: ${colors.accent}; font-weight: 600; font-size: 0.9rem; margin: 0 0 12px 0;">${escapeHtml(
                config.heroKicker
              )}</p>`
            : ''
        }
        <h1 style="font-family: '${activeHeading}', serif; font-size: calc(clamp(2rem, 4vw, 3.5rem) * ${headingScale}); font-weight: 800; line-height: 1.2; max-width: 780px; margin: 0 0 18px 0;">${escapeHtml(
          config.heroTitle
        )}</h1>
        ${
          visibility.heroSubtitle
            ? `<p style="color: ${colors.mutedText}; font-size: 1.1rem; max-width: 640px; margin: 0 0 28px 0;">${escapeHtml(
                config.heroSubtitle
              )}</p>`
            : ''
        }
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          ${
            visibility.heroPrimaryCta
              ? `<a href="#video" style="background: ${colors.accent}; color: ${colors.accentText}; padding: 12px 26px; border-radius: 8px; text-decoration: none; font-weight: 600;">${escapeHtml(
                  config.heroPrimaryCta
                )}</a>`
              : ''
          }
          ${
            visibility.heroSecondaryCta
              ? `<a href="#features" style="border: 1px solid ${colors.border}; color: ${colors.text}; padding: 12px 26px; border-radius: 8px; text-decoration: none; font-weight: 600;">${escapeHtml(
                  config.heroSecondaryCta
                )}</a>`
              : ''
          }
        </div>
      </div>
    </section>

      ${orderedSectionsHtml}
      </main>
    </div>
    ${config.sidebarMode === 'fixed' && ((config.sidebarSide === 'left' && config.direction === 'rtl') || (config.sidebarSide === 'right' && config.direction === 'ltr')) ? sidebarFixedHtml : ''}
  </div>

  ${
    visibility.footer
      ? `<footer style="border-top: 1px solid ${colors.border}; padding: 36px 24px; margin-top: 48px;">
          <div style="max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;">
            <span style="color: ${colors.mutedText}; font-size: 0.9rem;">${escapeHtml(
          config.footerNote
        )}</span>
            <div style="display: flex; gap: 16px; flex-wrap: wrap;">
              ${config.socialLinks
                .filter((s) => s.enabled)
                .map(
                  (s) =>
                    `<a href="${
                      s.platform === 'whatsapp' ? whatsappHref : escapeHtml(s.url)
                    }" target="_blank" rel="noopener noreferrer" style="color: ${colors.text}; text-decoration: none; font-size: 0.9rem;">${escapeHtml(
                      s.label
                    )}</a>`
                )
                .join('')}
            </div>
          </div>
        </footer>`
      : ''
  }

  ${
    config.whatsappNumber
      ? `<a href="${whatsappHref}" target="_blank" rel="noopener noreferrer" style="position: fixed; bottom: 24px; left: 24px; background: #16a34a; color: #ffffff; padding: 12px 20px; border-radius: 12px; text-decoration: none; font-weight: 600; box-shadow: 0 10px 25px rgba(0,0,0,0.18);">${
          config.language === 'ar' ? 'تواصل واتساب' : 'WhatsApp'
        }</a>`
      : ''
  }

  <script>
    (function () {
      window.rouhToggleSidebar = function (open) {
        var d = document.getElementById('rouh-sidebar-drawer');
        var b = document.getElementById('rouh-sidebar-backdrop');
        if (!d || !b) return;
        d.style.display = open ? 'block' : 'none';
        b.style.display = open ? 'block' : 'none';
      };
      window.rouhFilterSidebar = function (query) {
        var q = (query || '').toLowerCase().trim();
        document.querySelectorAll('.rouh-sidebar-link').forEach(function (el) {
          var hay = (el.getAttribute('data-search') || '').toLowerCase();
          el.style.display = !q || hay.indexOf(q) !== -1 ? 'flex' : 'none';
        });
      };

      var slides = document.querySelectorAll('.rouh-offer-slide');
      var idx = 0;
      window.rouhShiftOffer = function (delta) {
        if (!slides.length) return;
        slides[idx].style.display = 'none';
        idx = (idx + delta + slides.length) % slides.length;
        slides[idx].style.display = 'flex';
      };
      window.rouhOpenClaimModal = function (i) {
        var el = slides[i];
        if (!el) return;
        var code = el.querySelector('code');
        if (code && navigator.clipboard) {
          navigator.clipboard.writeText(code.textContent || '');
        }
      };

      var motionMode = document.documentElement.getAttribute('data-motion') || 'none';
      var reveals = document.querySelectorAll('.rouh-reveal');
      if (motionMode !== 'none' && 'IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08 });
        reveals.forEach(function (el) { obs.observe(el); });
      } else {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
      }

      window.rouhSubmitCommission = function (ev) {
        ev.preventDefault();
        var mat = document.getElementById('comm-material').value;
        var dim = document.getElementById('comm-dim').value;
        var bud = document.getElementById('comm-budget').value;
        var nm = document.getElementById('comm-name').value;
        var ph = document.getElementById('comm-phone').value;
        var waNum = '${(config.whatsappNumber || '').replace(/[^\d]/g, '')}';
        var msg = 'Custom Commission: ' + nm + ' (' + ph + ') | ' + mat + ' · ' + dim + ' · ' + bud;
        if (waNum) {
          window.open('https://wa.me/' + waNum + '?text=' + encodeURIComponent(msg), '_blank');
        }
        return false;
      };

      if (${is3DEngine ? 'true' : 'false'}) {
        var heroEl = document.getElementById('top');
        if (heroEl) {
          heroEl.addEventListener('mousemove', function (e) {
            var nx = (e.clientX / window.innerWidth - 0.5) * 8;
            var ny = (e.clientY / window.innerHeight - 0.5) * -8;
            var mainHero = document.querySelector('main > section');
            if (mainHero) {
              mainHero.style.transform = 'perspective(1200px) rotateY(' + (nx * 0.2).toFixed(2) + 'deg) rotateX(' + (ny * 0.2).toFixed(2) + 'deg)';
            }
          });
        }
      }

      if (document.documentElement.getAttribute('data-tilt') === 'on') {
        var maxAngle = ${hero3DMode === '3d' ? 8 : is3DEngine ? 5 : 8};
        document.querySelectorAll('.rouh-gallery-card').forEach(function (card) {
          card.addEventListener('mousemove', function (e) {
            var r = card.getBoundingClientRect();
            var rx = ((e.clientY - r.top - r.height / 2) / (r.height / 2)) * -maxAngle;
            var ry = ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * maxAngle;
            card.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale(1.015)';
          });
          card.addEventListener('mouseleave', function () {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
          });
        });
      }
    })();
  </script>
</body>
</html>`;
}
