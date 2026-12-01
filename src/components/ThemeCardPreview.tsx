import React from 'react';
import { ThemePreset } from '../types/studio';

interface ThemeCardPreviewProps {
  theme: ThemePreset;
}

export const ThemeCardPreview: React.FC<ThemeCardPreviewProps> = ({ theme }) => {
  const { previewBg, previewSurface, previewAccent, previewDark, previewImage, config } = theme;
  const placement = config.heroMedia.placement;

  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden border-b border-stone-200 dark:border-stone-800 select-none"
      style={{ backgroundColor: previewBg }}
    >
      {/* Background image for 'behind' themes */}
      {placement === 'behind' && previewImage && (
        <>
          <img
            src={previewImage}
            alt={theme.name}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to top, ${previewBg} 15%, ${previewBg}B3 55%, ${previewBg}66 100%)`,
            }}
          />
        </>
      )}

      {/* Mini UI Architectural Wireframe inside Thumbnail */}
      <div className="relative z-10 flex h-full flex-col justify-between p-4">
        {/* Mini Top Nav */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-xs"
              style={{ backgroundColor: previewAccent }}
            />
            <span
              className="h-1.5 w-10 rounded-xs"
              style={{ backgroundColor: previewDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.65)' }}
            />
          </div>
          <div className="flex items-center gap-2">
            <span
              className="h-1 w-5 rounded-xs"
              style={{ backgroundColor: previewDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.25)' }}
            />
            <span
              className="h-1 w-5 rounded-xs"
              style={{ backgroundColor: previewDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.25)' }}
            />
            <span
              className="h-3 w-8 rounded-xs"
              style={{ backgroundColor: previewAccent }}
            />
          </div>
        </div>

        {/* Mini Hero Composition */}
        {placement === 'split' ? (
          <div className="my-auto grid grid-cols-12 items-center gap-3">
            <div className="col-span-6 space-y-2">
              <div
                className="h-2 w-3/4 rounded-xs"
                style={{ backgroundColor: previewDark ? '#FFFFFF' : '#18181B' }}
              />
              <div
                className="h-2 w-full rounded-xs"
                style={{ backgroundColor: previewDark ? '#FFFFFF' : '#18181B' }}
              />
              <div
                className="h-1.5 w-2/3 rounded-xs"
                style={{ backgroundColor: previewDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.35)' }}
              />
              <div
                className="mt-2 h-4 w-14 rounded-xs"
                style={{ backgroundColor: previewAccent }}
              />
            </div>
            <div className="col-span-6 overflow-hidden rounded-lg border" style={{ borderColor: previewDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)' }}>
              <img
                src={previewImage}
                alt={theme.name}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
        ) : placement === 'foreground' ? (
          <div className="my-auto flex flex-col items-center gap-2.5 text-center">
            <div
              className="h-2 w-2/3 rounded-xs"
              style={{ backgroundColor: previewDark ? '#FFFFFF' : '#18181B' }}
            />
            <div className="w-3/4 overflow-hidden rounded-lg border shadow-md" style={{ borderColor: previewAccent }}>
              <img
                src={previewImage}
                alt={theme.name}
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
        ) : (
          <div className="my-auto max-w-[75%] space-y-2">
            <div
              className="h-1.5 w-16 rounded-xs"
              style={{ backgroundColor: previewAccent }}
            />
            <div
              className="h-2.5 w-full rounded-xs"
              style={{ backgroundColor: previewDark ? '#FFFFFF' : '#18181B' }}
            />
            <div
              className="h-2.5 w-4/5 rounded-xs"
              style={{ backgroundColor: previewDark ? '#FFFFFF' : '#18181B' }}
            />
            <div className="flex items-center gap-2 pt-1">
              <span
                className="h-4 w-14 rounded-xs"
                style={{ backgroundColor: previewAccent }}
              />
              <span
                className="h-4 w-12 rounded-xs border"
                style={{ borderColor: previewDark ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.2)' }}
              />
            </div>
          </div>
        )}

        {/* Mini Bento / Section Strip at bottom */}
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-5 rounded-xs border p-1"
              style={{
                backgroundColor: previewSurface,
                borderColor: previewDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
              }}
            >
              <div
                className="h-1 w-2/3 rounded-xs opacity-60"
                style={{ backgroundColor: previewDark ? '#FFF' : '#18181B' }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
