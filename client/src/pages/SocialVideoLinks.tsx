// ============================================================
// SocialVideoLinks — Multi-platform video link manager
// Features:
//   • Paste YouTube, TikTok, Instagram, Google Drive, Vimeo links
//   • Auto-detect platform with live badge
//   • Save to database with sport/drill/trainer tags
//   • Grid view with embed previews in modal
//   • Platform filter pills (All / YouTube / TikTok / Instagram / Drive)
//   • Delete and edit metadata
// ============================================================
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Link, Search, Trash2, Edit3, Check, X, Filter,
  ExternalLink, RefreshCw, Play, ChevronLeft, Youtube,
  Instagram, Video, Globe
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { parseVideoLink, getPlatformBadgeClass, type VideoPlatform } from "@/lib/videoLinkParser";
import VideoEmbed, { VideoLinkInput } from "@/components/VideoEmbed";
import { ALL_SPORTS } from "@/lib/drillData";
import { DRILLS } from "@/lib/drillData";

type LinkRecord = {
  id: number;
  title: string;
  url: string;
  platform: string;
  platformVideoId?: string | null;
  embedUrl?: string | null;
  thumbnailUrl?: string | null;
  sport?: string | null;
  drillName?: string | null;
  notes?: string | null;
  trainerName?: string | null;
  createdAt: Date;
};

const PLATFORM_FILTERS: { label: string; value: string; icon: string; color: string }[] = [
  { label: "All", value: "all", icon: "🎬", color: "#10B981" },
  { label: "YouTube", value: "youtube", icon: "▶️", color: "#FF0000" },
  { label: "TikTok", value: "tiktok", icon: "🎵", color: "#010101" },
  { label: "Instagram", value: "instagram", icon: "📸", color: "#E1306C" },
  { label: "Google Drive", value: "google_drive", icon: "📁", color: "#4285F4" },
  { label: "Vimeo", value: "vimeo", icon: "🎬", color: "#1AB7EA" },
  { label: "Direct", value: "direct", icon: "🎥", color: "#10B981" },
];

function LinkCard({
  link,
  onDelete,
  onEdit,
  onPreview,
}: {
  link: LinkRecord;
  onDelete: (id: number) => void;
  onEdit: (link: LinkRecord) => void;
  onPreview: (link: LinkRecord) => void;
}) {
  const parsed = parseVideoLink(link.url);
  const thumb = link.thumbnailUrl || parsed.thumbnailUrl;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-gray-600 transition-all group"
    >
      {/* Thumbnail / Preview area */}
      <div
        className="relative aspect-video bg-gray-800 cursor-pointer overflow-hidden"
        onClick={() => onPreview(link)}
      >
        {thumb ? (
          <img src={thumb} alt={link.title} className="w-full h-full object-cover" />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-4xl"
            style={{ backgroundColor: parsed.platformColor + "22" }}
          >
            {parsed.platformIcon}
          </div>
        )}
        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
          </div>
        </div>
        {/* Platform badge */}
        <div className="absolute top-2 left-2">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getPlatformBadgeClass(parsed.platform as VideoPlatform)}`}>
            {parsed.platformIcon} {parsed.platformLabel}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-white font-semibold text-sm truncate mb-1">{link.title}</h3>
        <div className="flex flex-wrap gap-1 mb-2">
          {link.sport && (
            <span className="text-xs bg-green-900/40 text-green-400 border border-green-800 px-2 py-0.5 rounded-full">
              {link.sport}
            </span>
          )}
          {link.drillName && (
            <span className="text-xs bg-blue-900/40 text-blue-400 border border-blue-800 px-2 py-0.5 rounded-full">
              {link.drillName}
            </span>
          )}
          {link.trainerName && (
            <span className="text-xs bg-purple-900/40 text-purple-400 border border-purple-800 px-2 py-0.5 rounded-full">
              👑 {link.trainerName}
            </span>
          )}
        </div>
        {link.notes && (
          <p className="text-gray-500 text-xs truncate mb-2">{link.notes}</p>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between">
          <span className="text-gray-600 text-xs">
            {new Date(link.createdAt).toLocaleDateString()}
          </span>
          <div className="flex items-center gap-1">
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded text-gray-500 hover:text-white hover:bg-gray-700 transition-colors"
              title="Open externally"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={() => onEdit(link)}
              className="p-1.5 rounded text-gray-500 hover:text-blue-400 hover:bg-gray-700 transition-colors"
              title="Edit"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(link.id)}
              className="p-1.5 rounded text-gray-500 hover:text-red-400 hover:bg-gray-700 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function EditModal({
  link,
  onSave,
  onClose,
}: {
  link: LinkRecord;
  onSave: (id: number, updates: Partial<LinkRecord>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(link.title);
  const [sport, setSport] = useState(link.sport || "");
  const [drillName, setDrillName] = useState(link.drillName || "");
  const [trainerName, setTrainerName] = useState(link.trainerName || "");
  const [notes, setNotes] = useState(link.notes || "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-white font-bold text-lg">Edit Video Link</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Sport</label>
              <select
                value={sport}
                onChange={(e) => setSport(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
              >
                <option value="">Any Sport</option>
                {ALL_SPORTS.filter((s) => s !== "All Sports").map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Drill</label>
              <select
                value={drillName}
                onChange={(e) => setDrillName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
              >
                <option value="">Any Drill</option>
                {DRILLS.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Trainer / Coach</label>
            <input
              value={trainerName}
              onChange={(e) => setTrainerName(e.target.value)}
              placeholder="e.g. Footwork King"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Coaching cues, drill focus, athlete notes..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(link.id, { title, sport: sport || null, drillName: drillName || null, trainerName: trainerName || null, notes: notes || null });
              onClose();
            }}
            className="flex-1 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-semibold transition-colors"
          >
            Save Changes
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function PreviewModal({ link, onClose }: { link: LinkRecord; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-3xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <h3 className="text-white font-bold truncate pr-4">{link.title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4">
          <VideoEmbed url={link.url} title={link.title} aspectRatio="16/9" />
          {link.notes && (
            <p className="text-gray-400 text-sm mt-3 px-1">{link.notes}</p>
          )}
          <div className="flex flex-wrap gap-2 mt-3">
            {link.sport && (
              <span className="text-xs bg-green-900/40 text-green-400 border border-green-800 px-2 py-1 rounded-full">
                {link.sport}
              </span>
            )}
            {link.drillName && (
              <span className="text-xs bg-blue-900/40 text-blue-400 border border-blue-800 px-2 py-1 rounded-full">
                {link.drillName}
              </span>
            )}
            {link.trainerName && (
              <span className="text-xs bg-purple-900/40 text-purple-400 border border-purple-800 px-2 py-1 rounded-full">
                👑 {link.trainerName}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function SocialVideoLinks() {
  const [, navigate] = useLocation();
  const [platformFilter, setPlatformFilter] = useState("all");
  const [sportFilter, setSportFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingLink, setEditingLink] = useState<LinkRecord | null>(null);
  const [previewLink, setPreviewLink] = useState<LinkRecord | null>(null);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [pendingSport, setPendingSport] = useState("");
  const [pendingDrill, setPendingDrill] = useState("");
  const [pendingTrainer, setPendingTrainer] = useState("");
  const [pendingNotes, setPendingNotes] = useState("");

  const utils = trpc.useUtils();

  const { data, isLoading, refetch } = trpc.socialLinks.listLinks.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });

  const saveLink = trpc.socialLinks.saveLink.useMutation({
    onSuccess: () => {
      utils.socialLinks.listLinks.invalidate();
      toast.success("Video link saved!");
      setPendingSport("");
      setPendingDrill("");
      setPendingTrainer("");
      setPendingNotes("");
    },
    onError: (e) => toast.error("Failed to save: " + e.message),
  });

  const updateLink = trpc.socialLinks.updateLink.useMutation({
    onSuccess: () => {
      utils.socialLinks.listLinks.invalidate();
      toast.success("Link updated!");
    },
  });

  const deleteLink = trpc.socialLinks.deleteLink.useMutation({
    onSuccess: () => {
      utils.socialLinks.listLinks.invalidate();
      toast.success("Link removed");
    },
  });

  const handleAdd = (url: string, title: string) => {
    const parsed = parseVideoLink(url);
    saveLink.mutate({
      title,
      url,
      platform: parsed.platform,
      platformVideoId: parsed.videoId ?? undefined,
      embedUrl: parsed.embedUrl ?? undefined,
      thumbnailUrl: parsed.thumbnailUrl ?? undefined,
      sport: pendingSport || undefined,
      drillName: pendingDrill || undefined,
      trainerName: pendingTrainer || undefined,
      notes: pendingNotes || undefined,
    });
  };

  const handleEdit = (id: number, updates: Partial<LinkRecord>) => {
    updateLink.mutate({
      id,
      title: updates.title,
      sport: updates.sport,
      drillName: updates.drillName,
      trainerName: updates.trainerName,
      notes: updates.notes,
    });
  };

  const links: LinkRecord[] = (data?.links ?? []) as LinkRecord[];

  const filtered = links.filter((l) => {
    if (platformFilter !== "all" && l.platform !== platformFilter) return false;
    if (sportFilter !== "all" && l.sport !== sportFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !l.title.toLowerCase().includes(q) &&
        !(l.sport ?? "").toLowerCase().includes(q) &&
        !(l.drillName ?? "").toLowerCase().includes(q) &&
        !(l.trainerName ?? "").toLowerCase().includes(q) &&
        !l.url.toLowerCase().includes(q)
      ) return false;
    }
    return true;
  });

  const platformCounts = links.reduce<Record<string, number>>((acc, l) => {
    acc[l.platform] = (acc[l.platform] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <button
            onClick={() => navigate("/simulator")}
            className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            Simulator
          </button>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-green-400" />
            <h1 className="text-white font-bold text-lg">Video Links</h1>
            <span className="text-xs bg-green-900/50 text-green-400 border border-green-800 px-2 py-0.5 rounded-full">
              {links.length} saved
            </span>
          </div>
          <div className="flex-1" />
          <button
            onClick={() => setShowAddPanel((v) => !v)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-semibold transition-colors"
          >
            <Link className="w-4 h-4" />
            Add Link
          </button>
          <button
            onClick={() => refetch()}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Add panel */}
        <AnimatePresence>
          {showAddPanel && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 space-y-4">
                <h2 className="text-white font-bold text-base flex items-center gap-2">
                  <Link className="w-4 h-4 text-green-400" />
                  Add Video Link
                </h2>
                <VideoLinkInput onAdd={handleAdd} />
                {/* Optional metadata */}
                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-gray-800">
                  <div>
                    <label className="text-gray-500 text-xs mb-1 block">Sport (optional)</label>
                    <select
                      value={pendingSport}
                      onChange={(e) => setPendingSport(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
                    >
                      <option value="">Any Sport</option>
                      {ALL_SPORTS.filter((s) => s !== "All Sports").map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-500 text-xs mb-1 block">Drill (optional)</label>
                    <select
                      value={pendingDrill}
                      onChange={(e) => setPendingDrill(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
                    >
                      <option value="">Any Drill</option>
                      {DRILLS.map((d) => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-500 text-xs mb-1 block">Trainer (optional)</label>
                    <input
                      value={pendingTrainer}
                      onChange={(e) => setPendingTrainer(e.target.value)}
                      placeholder="e.g. Footwork King"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-gray-500 text-xs mb-1 block">Notes (optional)</label>
                  <input
                    value={pendingNotes}
                    onChange={(e) => setPendingNotes(e.target.value)}
                    placeholder="Coaching cues, drill focus..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Platform filter pills */}
        <div className="flex flex-wrap gap-2">
          {PLATFORM_FILTERS.map((pf) => {
            const count = pf.value === "all" ? links.length : (platformCounts[pf.value] || 0);
            return (
              <button
                key={pf.value}
                onClick={() => setPlatformFilter(pf.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${
                  platformFilter === pf.value
                    ? "bg-green-600 border-green-500 text-white"
                    : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white"
                }`}
              >
                <span>{pf.icon}</span>
                <span>{pf.label}</span>
                {count > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${platformFilter === pf.value ? "bg-green-700" : "bg-gray-700"}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search + sport filter row */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, sport, drill, trainer..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
          </div>
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-green-500"
          >
            <option value="all">All Sports</option>
            {ALL_SPORTS.filter((s) => s !== "All Sports").map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center text-3xl">🎬</div>
            <p className="text-gray-400 text-center">
              {links.length === 0
                ? "No video links saved yet. Paste a YouTube, TikTok, or Instagram link above to get started."
                : "No links match your current filters."}
            </p>
            {links.length === 0 && (
              <button
                onClick={() => setShowAddPanel(true)}
                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-semibold transition-colors"
              >
                Add Your First Link
              </button>
            )}
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            <AnimatePresence>
              {filtered.map((link) => (
                <LinkCard
                  key={link.id}
                  link={link}
                  onDelete={(id) => deleteLink.mutate({ id })}
                  onEdit={setEditingLink}
                  onPreview={setPreviewLink}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Edit modal */}
      <AnimatePresence>
        {editingLink && (
          <EditModal
            link={editingLink}
            onSave={handleEdit}
            onClose={() => setEditingLink(null)}
          />
        )}
      </AnimatePresence>

      {/* Preview modal */}
      <AnimatePresence>
        {previewLink && (
          <PreviewModal link={previewLink} onClose={() => setPreviewLink(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
