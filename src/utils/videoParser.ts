import { VideoAspectOverride, VideoTriggerMode } from '../types/studio';

export type VideoPlatform =
  | 'youtube'
  | 'youtube-shorts'
  | 'tiktok'
  | 'facebook-video'
  | 'facebook-reel'
  | 'instagram-reel'
  | 'vimeo'
  | 'direct-file'
  | 'demo-reel'
  | 'unknown';

export interface ParsedVideoInfo {
  platform: VideoPlatform;
  platformLabel: string;
  detectedAspect: '16:9' | '9:16' | '1:1';
  effectiveAspect: '16:9' | '9:16' | '1:1';
  embedUrl: string | null;
  videoId: string | null;
  isSingleIsolated: boolean;
}

export function parseSmartVideoUrl(
  rawUrl: string,
  aspectOverride: VideoAspectOverride = 'auto',
  triggerMode: VideoTriggerMode = 'click',
  autoplayActive: boolean = false
): ParsedVideoInfo {
  const url = (rawUrl || '').trim();
  const shouldAutoplay = triggerMode === 'autoplay' || autoplayActive;

  let platform: VideoPlatform = 'unknown';
  let platformLabel = 'فيديو مدمج';
  let detectedAspect: '16:9' | '9:16' | '1:1' = '16:9';
  let embedUrl: string | null = null;
  let videoId: string | null = null;
  let isSingleIsolated = true;

  if (!url || url === 'demo://studio-reel' || url === 'demo://vertical-story') {
    platform = 'demo-reel';
    platformLabel = url === 'demo://vertical-story' ? 'عرض طولي تفاعلي' : 'عرض استوديو تفاعلي';
    detectedAspect = url === 'demo://vertical-story' ? '9:16' : '16:9';
    return {
      platform,
      platformLabel,
      detectedAspect,
      effectiveAspect: aspectOverride === 'auto' ? detectedAspect : aspectOverride,
      embedUrl: null,
      videoId: url || 'demo',
      isSingleIsolated: true,
    };
  }

  // 1. YouTube Shorts / Stories
  const ytShortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/);
  if (ytShortsMatch) {
    videoId = ytShortsMatch[1];
    platform = 'youtube-shorts';
    platformLabel = 'يوتيوب ستوري / شورتس';
    detectedAspect = '9:16';
    embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&loop=1&playlist=${videoId}&autoplay=${shouldAutoplay ? 1 : 0}`;
  }

  // 2. YouTube Standard
  if (!embedUrl) {
    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
    );
    if (ytMatch) {
      videoId = ytMatch[1];
      platform = 'youtube';
      platformLabel = 'فيديو يوتيوب';
      detectedAspect = '16:9';
      embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&autoplay=${shouldAutoplay ? 1 : 0}`;
    }
  }

  // 3. TikTok Single Video Isolation (strips feed & blocks side arrows)
  if (!embedUrl && /tiktok\.com/i.test(url)) {
    const ttMatch = url.match(/video\/(\d+)/);
    videoId = ttMatch ? ttMatch[1] : null;
    platform = 'tiktok';
    platformLabel = 'تيك توك منفرد';
    detectedAspect = '9:16';
    if (videoId) {
      // v2 player with controls=1 and isolated single-video container prevents browsing prev/next videos
      embedUrl = `https://www.tiktok.com/embed/v2/${videoId}?lang=ar&controls=1&progress_bar=1&volume_control=1&fullscreen_button=1&timestamp=0&autoplay=${shouldAutoplay ? 1 : 0}`;
    }
  }

  // 4. Facebook Reels & Videos
  if (!embedUrl && /(facebook\.com|fb\.watch)/i.test(url)) {
    const isReel = /\/reel\/|\/reels\//i.test(url);
    platform = isReel ? 'facebook-reel' : 'facebook-video';
    platformLabel = isReel ? 'فيسبوك ريلز' : 'فيديو فيسبوك';
    detectedAspect = isReel ? '9:16' : '16:9';
    embedUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
      url
    )}&show_text=false&autoplay=${shouldAutoplay ? 'true' : 'false'}`;
  }

  // 5. Instagram Reels
  if (!embedUrl && /instagram\.com/i.test(url)) {
    const igMatch = url.match(/instagram\.com\/(?:reel|p|tv)\/([a-zA-Z0-9_-]+)/);
    if (igMatch) {
      videoId = igMatch[1];
      platform = 'instagram-reel';
      platformLabel = 'إنستغرام ريلز';
      detectedAspect = '9:16';
      embedUrl = `https://www.instagram.com/reel/${videoId}/embed/?cr=1&v=14`;
    }
  }

  // 6. Vimeo
  if (!embedUrl && /vimeo\.com/i.test(url)) {
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      videoId = vimeoMatch[1];
      platform = 'vimeo';
      platformLabel = 'فيميو';
      detectedAspect = '16:9';
      embedUrl = `https://player.vimeo.com/video/${videoId}?title=0&byline=0&portrait=0&autoplay=${shouldAutoplay ? 1 : 0}`;
    }
  }

  // 7. Direct MP4 / WebM / OGG
  if (!embedUrl && /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
    platform = 'direct-file';
    platformLabel = 'فيديو مباشر';
    detectedAspect = '16:9';
    embedUrl = url;
  }

  const effectiveAspect = aspectOverride === 'auto' ? detectedAspect : aspectOverride;

  return {
    platform,
    platformLabel,
    detectedAspect,
    effectiveAspect,
    embedUrl,
    videoId,
    isSingleIsolated,
  };
}
