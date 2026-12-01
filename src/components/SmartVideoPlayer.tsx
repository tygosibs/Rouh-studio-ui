import React, { useEffect, useState } from 'react';
import { Maximize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { PageColors, VideoShowcaseConfig } from '../types/studio';
import { parseSmartVideoUrl } from '../utils/videoParser';

interface SmartVideoPlayerProps {
  video: VideoShowcaseConfig;
  colors: PageColors;
  compact?: boolean;
}

export const SmartVideoPlayer: React.FC<SmartVideoPlayerProps> = ({
  video,
  colors,
  compact = false,
}) => {
  const [hasStarted, setHasStarted] = useState(video.triggerMode === 'autoplay');
  const [demoPlaying, setDemoPlaying] = useState(video.triggerMode === 'autoplay');
  const [demoMuted, setDemoMuted] = useState(true);
  const [demoProgress, setDemoProgress] = useState(18);

  useEffect(() => {
    setHasStarted(video.triggerMode === 'autoplay');
    setDemoPlaying(video.triggerMode === 'autoplay');
  }, [video.rawUrl, video.triggerMode]);

  useEffect(() => {
    if (!demoPlaying) return;
    const timer = window.setInterval(() => {
      setDemoProgress((prev) => (prev >= 100 ? 0 : prev + 1.5));
    }, 250);
    return () => window.clearInterval(timer);
  }, [demoPlaying]);

  const parsed = parseSmartVideoUrl(
    video.rawUrl,
    video.aspectOverride,
    video.triggerMode,
    hasStarted
  );

  const isVertical = parsed.effectiveAspect === '9:16';
  const isSquare = parsed.effectiveAspect === '1:1';

  const containerDimensionsClass = isVertical
    ? compact
      ? 'w-full max-w-[260px] aspect-[9/16] mx-auto'
      : 'w-full max-w-[360px] aspect-[9/16] mx-auto'
    : isSquare
    ? compact
      ? 'w-full max-w-[340px] aspect-square mx-auto'
      : 'w-full max-w-[500px] aspect-square mx-auto'
    : 'w-full aspect-video';

  const handlePlayTrigger = () => {
    setHasStarted(true);
    setDemoPlaying(true);
  };

  return (
    <div className="w-full">
      <div
        className={`relative overflow-hidden rounded-2xl border shadow-sm transition-all duration-300 ${containerDimensionsClass}`}
        style={{
          borderColor: colors.border,
          backgroundColor: '#09090B',
        }}
      >
        {/* Poster + Play on Click Overlay (when triggerMode === 'click' and not started) */}
        {!hasStarted ? (
          <div className="group relative h-full w-full">
            {video.posterUrl ? (
              <img
                src={video.posterUrl}
                alt={video.sectionTitle}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div
                className="h-full w-full"
                style={{
                  background: `radial-gradient(circle at 30% 25%, ${colors.accent}33, #09090b 75%)`,
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20" />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <button
                type="button"
                onClick={handlePlayTrigger}
                aria-label="تشغيل الفيديو داخل الصفحة"
                className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <Play className="h-7 w-7 fill-current translate-x-[-1px]" />
              </button>
              <span className="mt-4 text-sm font-semibold text-white">
                اضغط للتشغيل داخل الصفحة
              </span>
              <span className="mt-1 text-xs text-white/75">
                {parsed.platformLabel} · {parsed.effectiveAspect}
              </span>
            </div>
          </div>
        ) : parsed.platform === 'demo-reel' ? (
          /* Built-in Interactive Studio Showcase Player (zero external dependencies) */
          <div className="relative h-full w-full overflow-hidden bg-stone-950 text-white">
            <img
              src={video.posterUrl}
              alt={video.sectionTitle}
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover transition-transform duration-700 ${
                demoPlaying ? 'scale-110' : 'scale-100'
              }`}
              style={{
                transformOrigin: `${45 + (demoProgress % 20)}% ${45 + (demoProgress % 15)}%`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30" />

            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 text-xs text-white/85">
              <span>{video.sectionTitle}</span>
              <span className="tabular-nums">{parsed.effectiveAspect}</span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-4">
              {/* Scrubber */}
              <div
                className="mb-3 h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-white/25"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setDemoProgress(ratio * 100);
                }}
              >
                <div
                  className="h-full transition-all duration-150"
                  style={{ width: `${demoProgress}%`, backgroundColor: colors.accent }}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDemoPlaying((p) => !p)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
                    aria-label={demoPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                  >
                    {demoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoMuted((m) => !m)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
                    aria-label={demoMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
                  >
                    {demoMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDemoProgress(0);
                      setDemoPlaying(true);
                    }}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
                    aria-label="إعادة التشغيل"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>

                <span className="text-xs text-white/80 tabular-nums">
                  {Math.floor((demoProgress / 100) * 45)}s / 45s
                </span>
              </div>
            </div>
          </div>
        ) : parsed.platform === 'direct-file' && parsed.embedUrl ? (
          <video
            src={parsed.embedUrl}
            poster={video.posterUrl || undefined}
            controls
            autoPlay
            playsInline
            className="h-full w-full object-cover"
          />
        ) : parsed.embedUrl ? (
          /* External Embed (YouTube / YouTube Shorts / Isolated TikTok / Facebook / Instagram / Vimeo) */
          <div className="relative h-full w-full overflow-hidden">
            {/* For TikTok single-video isolation: hide side navigation arrows & prevent next/prev feed swipe */}
            <iframe
              src={parsed.embedUrl}
              title={video.sectionTitle}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className={`border-0 ${
                parsed.platform === 'tiktok' && video.hidePlatformChrome
                  ? 'h-[calc(100%+2px)] w-[calc(100%+16px)] -mx-[8px]'
                  : 'h-full w-full'
              }`}
            />
            {parsed.platform === 'tiktok' && video.hidePlatformChrome && (
              <>
                {/* Transparent edge guards blocking side next/prev carousel clicks on TikTok embeds */}
                <div
                  aria-hidden="true"
                  className="pointer-events-auto absolute inset-y-12 left-0 w-9 bg-transparent"
                  title="وضع عرض الفيديو المنفرد"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-auto absolute inset-y-12 right-0 w-9 bg-transparent"
                  title="وضع عرض الفيديو المنفرد"
                />
              </>
            )}
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
            <Maximize2 className="h-8 w-8 opacity-60" />
            <p className="text-sm font-medium">تعذر قراءة صيغة الرابط — تأكد من لصق رابط فيديو صحيح من الاستوديو</p>
          </div>
        )}
      </div>
    </div>
  );
};
