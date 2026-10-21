// ============================================================
// VideoEmbed -- Universal multi-platform video embed component
// Supports: YouTube, TikTok, Instagram, Google Drive, Vimeo, Direct
// ============================================================
import { useState } from "react";
import { ExternalLink, Play, AlertCircle, Loader2 } from "lucide-react";
import { parseVideoLink, getPlatformBadgeClass, type ParsedVideoLink } from "@/lib/videoLinkParser";

interface VideoEmbedProps {
  url: string;
  title?: string;
  className?: string;
  /** Aspect ratio: "16/9" | "9/16" | "1/1" -- defaults to 16/9 */
  aspectRatio?: "16/9" | "9/16" | "1/1";
  showPlatformBadge?: boolean;
}

function AspectBox({
  ratio,
  children,
}: {
  ratio: "16/9" | "9/16" | "1/1";
  children: React.ReactNode;
}) {
  const paddingMap = {
    "16/9": "56.25%",
    "9/16": "177.78%",
    "1/1": "100%",
  };
  return (
    <div className="relative w-full overflow-hidden rounded-lg" style={{ paddingBottom: paddingMap[ratio] }}>
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}

function DirectVideoPlayer({ url, title }: { url: string; title?: string }) {
  return (
    <video
      className="w-full h-full object-cover rounded-lg"
      controls
      preload="metadata"
      title={title}
    >
      <source src={url} />
      Your browser does not support the video tag.
    </video>
  );
}

function IframeEmbed({
  embedUrl,
  title,
  platform,
}: {
  embedUrl: string;
  title?: string;
  platform: string;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 rounded-lg">
          <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 rounded-lg gap-2 p-4">
          <AlertCircle className="w-8 h-8 text-red-400" />
          <p className="text-gray-400 text-sm text-center">
            Unable to embed {platform} video. Try opening it externally.
          </p>
        </div>
      )}
      <iframe
        src={embedUrl}
        title={title || `${platform} video`}
        className="absolute inset-0 w-full h-full rounded-lg"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        onLoad={() => setLoading(false)}
        onError={() => { setLoading(false); setError(true); }}
        style={{ border: "none" }}
      />
    </>
  );
}

function ExternalLinkCard({ parsed, title }: { parsed: ParsedVideoLink; title?: string }) {
  return (
    <a
      href={parsed.originalUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col items-center justify-center gap-3 w-full h-full min-h-[160px] rounded-lg border border-gray-700 bg-gray-900 hover:bg-gray-800 transition-colors p-6 text-center"
    >
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
        style={{ backgroundColor: parsed.platformColor + "22" }}
      >
        {parsed.platformIcon}
      </div>
      <div>
        <p className="text-white font-semibold text-sm">{title || "Watch Video"}</p>
        <p className="text-gray-400 text-xs mt-1">Open on {parsed.platformLabel}</p>
      </div>
      <div className="flex items-center gap-1 text-xs text-green-400">
        <ExternalLink className="w-3 h-3" />
        <span>Open externally</span>
      </div>
    </a>
  );
}

export default function VideoEmbed({
  url,
  title,
  className = "",
  aspectRatio = "16/9",
  showPlatformBadge = true,
}: VideoEmbedProps) {
  const parsed = parseVideoLink(url);

  return (
    <div className={`relative ${className}`}>
      {showPlatformBadge && (
        <div className="absolute top-2 left-2 z-10">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getPlatformBadgeClass(parsed.platform)}`}>
            {parsed.platformIcon} {parsed.platformLabel}
          </span>
        </div>
      )}

      {parsed.openExternal || !parsed.embedUrl ? (
        <ExternalLinkCard parsed={parsed} title={title} />
      ) : parsed.platform === "direct" ? (
        <DirectVideoPlayer url={parsed.embedUrl} title={title} />
      ) : (
        <AspectBox ratio={aspectRatio}>
          <IframeEmbed
            embedUrl={parsed.embedUrl}
            title={title}
            platform={parsed.platformLabel}
          />
        </AspectBox>
      )}
    </div>
  );
}

// -- Compact link card for lists -------------------------------
export function VideoLinkCard({
  url,
  title,
  onRemove,
  onClick,
}: {
  url: string;
  title?: string;
  onRemove?: () => void;
  onClick?: () => void;
}) {
  const parsed = parseVideoLink(url);

  return (
    <div
      className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/60 border border-gray-700 hover:border-gray-500 transition-all cursor-pointer group"
      onClick={onClick}
    >
      {/* Platform icon */}
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
        style={{ backgroundColor: parsed.platformColor + "33" }}
      >
        {parsed.platformIcon}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-medium truncate">{title || parsed.platformLabel + " Video"}</p>
        <p className="text-gray-500 text-xs truncate">{url}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
          title="Open externally"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
        {onRemove && (
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="p-1.5 rounded text-gray-500 hover:text-red-400 hover:bg-gray-700 transition-colors"
            title="Remove"
          >
            x
          </button>
        )}
      </div>
    </div>
  );
}

// -- Video link input with platform detection ------------------
export function VideoLinkInput({
  onAdd,
  placeholder = "Paste YouTube, TikTok, Instagram, or Google Drive link...",
}: {
  onAdd: (url: string, title: string) => void;
  placeholder?: string;
}) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [detected, setDetected] = useState<ParsedVideoLink | null>(null);

  const handleUrlChange = (val: string) => {
    setUrl(val);
    if (val.trim()) {
      const parsed = parseVideoLink(val.trim());
      setDetected(parsed.platform !== "unknown" ? parsed : null);
    } else {
      setDetected(null);
    }
  };

  const handleAdd = () => {
    if (!url.trim()) return;
    onAdd(url.trim(), title.trim() || (detected?.platformLabel + " Video") || "Video");
    setUrl("");
    setTitle("");
    setDetected(null);
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <input
          type="url"
          value={url}
          onChange={(e) => handleUrlChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500 pr-10"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        {detected && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <span className="text-lg" title={detected.platformLabel}>{detected.platformIcon}</span>
          </div>
        )}
      </div>

      {detected && (
        <div className="flex items-center gap-2 px-1">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getPlatformBadgeClass(detected.platform)}`}>
            {detected.platformIcon} {detected.platformLabel} detected
          </span>
          {detected.canEmbed && (
            <span className="text-xs text-green-400">✓ Embeddable</span>
          )}
          {detected.openExternal && (
            <span className="text-xs text-yellow-400">↗ Opens externally</span>
          )}
        </div>
      )}

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Video title (optional)"
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
      />

      <button
        onClick={handleAdd}
        disabled={!url.trim()}
        className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-semibold transition-colors"
      >
        <Play className="w-4 h-4" />
        Add Video Link
      </button>
    </div>
  );
}
