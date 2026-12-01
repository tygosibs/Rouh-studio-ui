import React, { useMemo, useState } from 'react';
import { Download, Printer, QrCode } from 'lucide-react';
import { PageConfig } from '../types/studio';
import { trackAnalyticsEvent } from '../utils/analytics';
import { buildQrMatrix, buildQrSvgString } from '../utils/qrSvg';

interface QrStudioCardProps {
  config: PageConfig;
  headingFont: string;
  cardCorner: string;
}

type QrTargetPreset = 'store' | 'commission' | 'downloads' | 'gallery';

export const QrStudioCard: React.FC<QrStudioCardProps> = ({
  config,
  headingFont,
  cardCorner,
}) => {
  const isAr = config.language === 'ar';
  const qr = config.qrCard;
  const [targetPreset, setTargetPreset] = useState<QrTargetPreset>('store');

  const sectionTitle =
    qr?.sectionTitle ||
    (isAr ? 'كارت QR الرقمي للتغليف والمعارض' : 'Print-to-Digital Studio QR Card');
  const cardHeadline =
    qr?.cardHeadline ||
    (isAr
      ? 'امسح الكود لتصفح الاستوديو وطلب القطع المخصصة'
      : 'Scan to Explore Our Full Atelier');
  const cardSubtitle =
    qr?.cardSubtitle ||
    (isAr
      ? 'حمّل بطاقة جاهزة للطباعة وضعها داخل علب التغليف أو على طاولة المعارض والبازارات.'
      : 'Download a print-ready card for packaging boxes, exhibition tables, or certificates.');
  const careNote =
    qr?.careNote ||
    (isAr
      ? 'صُنع يدوياً في القاهرة · يُنظف بقطعة قماش جافة ناعمة'
      : 'Handcrafted Studio Piece · Clean gently with a dry cloth');
  const printTagLabel =
    qr?.printTagLabel || (isAr ? 'شهادة أصالة وكتالوج رقمي' : 'AUTHENTICITY & DIGITAL CATALOG');

  const baseUrl = useMemo(() => {
    const custom = (qr?.targetUrl || '').trim();
    if (custom) return custom;
    if (typeof window !== 'undefined' && window.location?.origin) {
      return `${window.location.origin}/`;
    }
    return 'https://tiraz-studio.local/';
  }, [qr?.targetUrl]);

  const resolvedUrl = useMemo(() => {
    const cleanBase = baseUrl.split('#')[0];
    if (targetPreset === 'commission') return `${cleanBase}#commission`;
    if (targetPreset === 'downloads') return `${cleanBase}#downloads`;
    if (targetPreset === 'gallery') return `${cleanBase}#gallery`;
    return baseUrl;
  }, [baseUrl, targetPreset]);

  const matrix = useMemo(() => buildQrMatrix(resolvedUrl), [resolvedUrl]);
  const quiet = 2;
  const viewBoxSize = matrix.size + quiet * 2;
  const isSwiss = config.layoutEngine === 'swiss-grid';

  const handleDownloadSvg = () => {
    const svg = buildQrSvgString(resolvedUrl, '#141414', '#FFFFFF', 600);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${(config.brandName || 'studio').replace(/\s+/g, '-').toLowerCase()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    trackAnalyticsEvent('qr_download', `SVG · ${printTagLabel}`, resolvedUrl);
  };

  const handleDownloadPrintPng = () => {
    const canvas = document.createElement('canvas');
    const W = 900;
    const H = 1120;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm paper backdrop + crisp double frame
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#D8CFC0';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Top studio tag
    ctx.fillStyle = config.colors.accent || '#B55233';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(printTagLabel.toUpperCase(), W / 2, 108);

    // Brand Name
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(config.brandName || 'Tiraz Studio', W / 2, 168);

    // Crisp QR White Container
    const qrBoxSize = 500;
    const qrX = (W - qrBoxSize) / 2;
    const qrY = 220;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX, qrY, qrBoxSize, qrBoxSize);
    ctx.strokeStyle = '#E5DFD5';
    ctx.lineWidth = 2;
    ctx.strokeRect(qrX, qrY, qrBoxSize, qrBoxSize);

    const pad = 32;
    const cell = (qrBoxSize - pad * 2) / matrix.size;
    ctx.fillStyle = '#141414';
    for (let r = 0; r < matrix.size; r += 1) {
      for (let c = 0; c < matrix.size; c += 1) {
        if (matrix.modules[r][c]) {
          ctx.fillRect(
            Math.floor(qrX + pad + c * cell),
            Math.floor(qrY + pad + r * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }

    // Headline + Care note + URL footer
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(cardHeadline.slice(0, 48), W / 2, 792);

    ctx.fillStyle = '#57534E';
    ctx.font = '22px sans-serif';
    ctx.fillText(careNote.slice(0, 62), W / 2, 855);

    ctx.strokeStyle = '#E5DFD5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, 925);
    ctx.lineTo(W - 140, 925);
    ctx.stroke();

    ctx.fillStyle = '#78716C';
    ctx.font = '18px monospace';
    ctx.fillText(resolvedUrl.slice(0, 56), W / 2, 985);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `print-qr-card-${(config.brandName || 'studio').replace(/\s+/g, '-').toLowerCase()}.png`;
    a.click();
    trackAnalyticsEvent('qr_download', `PNG · ${printTagLabel}`, resolvedUrl);
  };

  const presetButtons: { id: QrTargetPreset; label: string }[] = [
    { id: 'store', label: isAr ? 'واجهة المتجر' : 'Storefront' },
    { id: 'commission', label: isAr ? 'طلب قطعة مخصصة' : 'Commission Form' },
    { id: 'downloads', label: isAr ? 'الكتالوج والملفات' : 'Catalog Files' },
    { id: 'gallery', label: isAr ? 'معرض الأعمال' : 'Gallery' },
  ];

  return (
    <section
      id="qr-card"
      className="border-b py-16 lg:py-20"
      style={{ borderColor: config.colors.border }}
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div
          className="rouh-reveal grid grid-cols-1 items-center gap-8 border p-6 lg:grid-cols-12 lg:p-10"
          style={{
            backgroundColor: config.colors.surface,
            borderColor: config.colors.border,
            borderRadius: cardCorner,
          }}
        >
          {/* Left/Text Info & Print Actions */}
          <div className="space-y-5 lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide" style={{ color: config.colors.accent }}>
              <QrCode className="h-4 w-4" />
              <span>{printTagLabel}</span>
            </div>

            <h2
              className="tiraz-heading font-bold leading-tight"
              style={{ fontFamily: `'${headingFont}', sans-serif`, fontSize: 'clamp(1.4rem, 2.3vw, 2rem)' }}
            >
              {sectionTitle}
            </h2>

            <p className="max-w-xl text-sm leading-relaxed" style={{ color: config.colors.mutedText }}>
              {cardSubtitle}
            </p>

            {/* Quick Target Selector */}
            <div className="space-y-2">
              <p className="text-xs font-bold" style={{ color: config.colors.text }}>
                {isAr ? 'وجهة المسح (Target Link):' : 'QR Scan Destination:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {presetButtons.map((btn) => {
                  const active = targetPreset === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => setTargetPreset(btn.id)}
                      className="cursor-pointer border px-3 py-1.5 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? config.colors.accent : 'transparent',
                        color: active ? config.colors.accentText : config.colors.text,
                        borderColor: active ? config.colors.accent : config.colors.border,
                        borderRadius: isSwiss ? '0px' : '8px',
                      }}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>
              <p dir="ltr" className="truncate font-mono text-[11px] opacity-75" style={{ color: config.colors.mutedText }}>
                {resolvedUrl}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadPrintPng}
                className="inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-xs font-bold transition-transform hover:scale-[1.02]"
                style={{
                  backgroundColor: config.colors.accent,
                  color: config.colors.accentText,
                  borderRadius: isSwiss ? '0px' : '10px',
                }}
              >
                <Printer className="h-4 w-4" />
                <span>{isAr ? 'تنزيل كارت طباعة جاهز (PNG)' : 'Download Print Card (PNG)'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex cursor-pointer items-center gap-2 border px-4 py-2.5 text-xs font-bold transition-opacity hover:opacity-80"
                style={{
                  borderColor: config.colors.border,
                  color: config.colors.text,
                  borderRadius: isSwiss ? '0px' : '10px',
                }}
              >
                <Download className="h-4 w-4" />
                <span>{isAr ? 'تحميل QR بصيغة SVG' : 'Download QR SVG'}</span>
              </button>
            </div>
          </div>

          {/* Right/Physical Print Card Mock Preview */}
          <div className="flex justify-center lg:col-span-5">
            <div
              className="w-full max-w-[320px] border border-stone-300 bg-[#FAF8F4] p-6 text-center text-stone-900 shadow-lg"
              style={{ borderRadius: isSwiss ? '0px' : '16px' }}
            >
              <p className="text-[10px] font-bold tracking-wider text-stone-600 uppercase">
                {printTagLabel}
              </p>
              <h3
                className="tiraz-heading mt-1 text-base font-extrabold text-stone-900"
                style={{ fontFamily: `'${headingFont}', sans-serif` }}
              >
                {config.brandName}
              </h3>

              <div className="mx-auto my-4 inline-flex rounded-xl border border-stone-200 bg-white p-3 shadow-xs">
                <svg
                  viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                  className="h-44 w-44"
                  shapeRendering="crispEdges"
                  role="img"
                  aria-label={cardHeadline}
                >
                  <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
                  <g fill="#141414">
                    {matrix.modules.map((row, r) =>
                      row.map((dark, c) =>
                        dark ? (
                          <rect
                            key={`${r}-${c}`}
                            x={c + quiet}
                            y={r + quiet}
                            width={1}
                            height={1}
                          />
                        ) : null
                      )
                    )}
                  </g>
                </svg>
              </div>

              <p className="text-xs font-bold text-stone-900">{cardHeadline}</p>
              <p className="mt-1.5 border-t border-stone-200 pt-2 text-[11px] leading-relaxed text-stone-600">
                {careNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
