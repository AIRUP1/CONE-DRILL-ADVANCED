// ============================================================
// videoLinkParser -- Multi-platform video link parser
// Supports: YouTube, TikTok, Instagram, Google Drive, Vimeo
// Returns embed URLs, thumbnails, and platform metadata
// ============================================================

export type VideoPlatform = "youtube" | "tiktok" | "instagram" | "google_drive" | "vimeo" | "direct" | "unknown";

export interface ParsedVideoLink {
  platform: VideoPlatform;
  originalUrl: string;
  embedUrl: string | null;
  thumbnailUrl: string | null;
  videoId: string | null;
  /** Whether this platform supports iframe embedding */
  canEmbed: boolean;
  /** Whether we should open in a new tab instead of embedding */
  openExternal: boolean;
  platformLabel: string;
  platformColor: string;
  platformIcon: string; // emoji
}

// -- YouTube --------------------------------------------------
function parseYouTube(url: string): ParsedVideoLink | null {
  // Matches: youtube.com/watch?v=, youtu.be/, youtube.com/shorts/, youtube.com/embed/
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      const videoId = match[1];
      return {
        platform: "youtube",
        originalUrl: url,
        embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1`,
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        videoId,
        canEmbed: true,
        openExternal: false,
        platformLabel: "YouTube",
        platformColor: "#FF0000",
        platformIcon: "▶️",
      };
    }
  }
  return null;
}

// -- TikTok ---------------------------------------------------
function parseTikTok(url: string): ParsedVideoLink | null {
  // Matches: tiktok.com/@user/video/123, vm.tiktok.com/xxx
  const match = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  const shortMatch = url.match(/vm\.tiktok\.com\/([a-zA-Z0-9]+)/);

  if (match) {
    const videoId = match[1];
    return {
      platform: "tiktok",
      originalUrl: url,
      // TikTok oEmbed embed URL
      embedUrl: `https://www.tiktok.com/embed/v2/${videoId}`,
      thumbnailUrl: null, // TikTok doesn't expose thumbnails without API
      videoId,
      canEmbed: true,
      openExternal: false,
      platformLabel: "TikTok",
      platformColor: "#010101",
      platformIcon: "🎵",
    };
  }

  if (shortMatch) {
    return {
      platform: "tiktok",
      originalUrl: url,
      embedUrl: null, // Short links need resolution
      thumbnailUrl: null,
      videoId: shortMatch[1],
      canEmbed: false,
      openExternal: true,
      platformLabel: "TikTok",
      platformColor: "#010101",
      platformIcon: "🎵",
    };
  }

  return null;
}

// -- Instagram ------------------------------------------------
function parseInstagram(url: string): ParsedVideoLink | null {
  // Matches: instagram.com/p/xxx, instagram.com/reel/xxx, instagram.com/tv/xxx
  const match = url.match(/instagram\.com\/(?:p|reel|tv)\/([a-zA-Z0-9_-]+)/);
  if (match) {
    const postId = match[1];
    return {
      platform: "instagram",
      originalUrl: url,
      // Instagram oEmbed embed URL
      embedUrl: `https://www.instagram.com/p/${postId}/embed/`,
      thumbnailUrl: null,
      videoId: postId,
      canEmbed: true,
      openExternal: false,
      platformLabel: "Instagram",
      platformColor: "#E1306C",
      platformIcon: "📸",
    };
  }
  return null;
}

// -- Google Drive ---------------------------------------------
function parseGoogleDrive(url: string): ParsedVideoLink | null {
  // Matches: drive.google.com/file/d/xxx/view, drive.google.com/open?id=xxx
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  const openMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  const match = fileMatch || openMatch;
  if (match) {
    const fileId = match[1];
    return {
      platform: "google_drive",
      originalUrl: url,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w640`,
      videoId: fileId,
      canEmbed: true,
      openExternal: false,
      platformLabel: "Google Drive",
      platformColor: "#4285F4",
      platformIcon: "📁",
    };
  }
  return null;
}

// -- Vimeo ----------------------------------------------------
function parseVimeo(url: string): ParsedVideoLink | null {
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (match) {
    const videoId = match[1];
    return {
      platform: "vimeo",
      originalUrl: url,
      embedUrl: `https://player.vimeo.com/video/${videoId}?autoplay=0`,
      thumbnailUrl: null, // Requires API call for thumbnail
      videoId,
      canEmbed: true,
      openExternal: false,
      platformLabel: "Vimeo",
      platformColor: "#1AB7EA",
      platformIcon: "🎬",
    };
  }
  return null;
}

// -- Direct video URL -----------------------------------------
function parseDirectVideo(url: string): ParsedVideoLink | null {
  if (/\.(mp4|webm|mov|avi|mkv)(\?.*)?$/i.test(url)) {
    return {
      platform: "direct",
      originalUrl: url,
      embedUrl: url,
      thumbnailUrl: null,
      videoId: null,
      canEmbed: true,
      openExternal: false,
      platformLabel: "Direct Video",
      platformColor: "#10B981",
      platformIcon: "🎥",
    };
  }
  return null;
}

// -- Main parser -----------------------------------------------
export function parseVideoLink(url: string): ParsedVideoLink {
  const trimmed = url.trim();

  const parsers = [
    parseYouTube,
    parseTikTok,
    parseInstagram,
    parseGoogleDrive,
    parseVimeo,
    parseDirectVideo,
  ];

  for (const parser of parsers) {
    const result = parser(trimmed);
    if (result) return result;
  }

  // Unknown platform -- just open externally
  return {
    platform: "unknown",
    originalUrl: trimmed,
    embedUrl: null,
    thumbnailUrl: null,
    videoId: null,
    canEmbed: false,
    openExternal: true,
    platformLabel: "External Link",
    platformColor: "#6B7280",
    platformIcon: "🔗",
  };
}

/** Returns true if the URL looks like a supported video platform */
export function isVideoLink(url: string): boolean {
  const trimmed = url.trim();
  return (
    /youtube\.com|youtu\.be/.test(trimmed) ||
    /tiktok\.com|vm\.tiktok\.com/.test(trimmed) ||
    /instagram\.com\/(p|reel|tv)/.test(trimmed) ||
    /drive\.google\.com/.test(trimmed) ||
    /vimeo\.com/.test(trimmed) ||
    /\.(mp4|webm|mov|avi)(\?.*)?$/i.test(trimmed)
  );
}

/** Get platform badge color class */
export function getPlatformBadgeClass(platform: VideoPlatform): string {
  const map: Record<VideoPlatform, string> = {
    youtube: "bg-red-600 text-white",
    tiktok: "bg-gray-900 text-white border border-gray-600",
    instagram: "bg-gradient-to-r from-purple-500 to-pink-500 text-white",
    google_drive: "bg-blue-600 text-white",
    vimeo: "bg-cyan-500 text-white",
    direct: "bg-emerald-600 text-white",
    unknown: "bg-gray-600 text-white",
  };
  return map[platform] ?? map.unknown;
}

export const PLATFORM_LABELS: Record<VideoPlatform, string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  instagram: "Instagram",
  google_drive: "Google Drive",
  vimeo: "Vimeo",
  direct: "Direct",
  unknown: "Link",
};
