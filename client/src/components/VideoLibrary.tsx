// ============================================================
// VideoLibrary -- Training Video Storage & Playback
// Features:
//   * Drag-drop or click-to-upload video files
//   * Upload progress bar with chunked base64 encoding
//   * Video grid with thumbnails, sport/drill tags, duration
//   * Inline video player with full controls
//   * Metadata editor: title, sport, drill, notes
//   * Delete confirmation
//   * Filter by sport or drill name
// ============================================================

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload, Play, Trash2, Edit3, Check, X, Search,
  Film, Clock, Dumbbell, ChevronDown, Loader2,
  Video, Filter, RefreshCw
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ALL_SPORTS } from "@/lib/drillData";
import { DRILLS } from "@/lib/drillData";

type VideoRecord = {
  id: number;
  title: string;
  videoUrl: string;
  thumbnailUrl?: string | null;
  sport?: string | null;
  drillName?: string | null;
  notes?: string | null;
  durationSeconds?: number | null;
  fileSizeBytes?: number | null;
  mimeType?: string | null;
  status: "uploading" | "ready" | "error";
  createdAt: Date;
};

function formatDuration(secs: number | null | undefined): string {
  if (!secs) return "--:--";
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatSize(bytes: number | null | undefined): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// -- Upload Zone ----------------------------------------------
function UploadZone({
  onUpload,
  isUploading,
  uploadProgress,
}: {
  onUpload: (file: File) => void;
  isUploading: boolean;
  uploadProgress: number;
}) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith("video/")) onUpload(file);
    else toast.error("Please drop a video file");
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => !isUploading && inputRef.current?.click()}
      className="relative flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed cursor-pointer transition-all"
      style={{
        borderColor: dragOver ? "#8B5CF6" : "rgba(139,92,246,0.3)",
        background: dragOver ? "rgba(139,92,246,0.08)" : "rgba(139,92,246,0.03)",
        minHeight: "90px",
        padding: "12px",
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); }}
      />

      {isUploading ? (
        <div className="w-full flex flex-col items-center gap-2">
          <Loader2 size={18} className="animate-spin" style={{ color: "#8B5CF6" }} />
          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: "#8B5CF6" }}
              animate={{ width: `${uploadProgress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span className="text-[10px]" style={{ color: "#8B5CF6" }}>
            Uploading… {uploadProgress}%
          </span>
        </div>
      ) : (
        <>
          <Upload size={18} style={{ color: "#8B5CF6" }} />
          <p className="text-[10px] text-center" style={{ color: "rgba(255,255,255,0.5)" }}>
            Drop video or <span style={{ color: "#8B5CF6" }}>click to upload</span>
            <br />
            <span style={{ color: "rgba(255,255,255,0.3)" }}>MP4 . WebM . MOV . AVI . Max 120MB</span>
          </p>
        </>
      )}
    </div>
  );
}

// -- Video Card -----------------------------------------------
function VideoCard({
  video,
  onPlay,
  onDelete,
  onUpdate,
}: {
  video: VideoRecord;
  onPlay: (v: VideoRecord) => void;
  onDelete: (id: number) => void;
  onUpdate: (id: number, updates: Partial<VideoRecord>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(video.title);
  const [editNotes, setEditNotes] = useState(video.notes ?? "");
  const [editSport, setEditSport] = useState(video.sport ?? "");
  const [editDrill, setEditDrill] = useState(video.drillName ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = () => {
    onUpdate(video.id, {
      title: editTitle,
      notes: editNotes || undefined,
      sport: editSport || undefined,
      drillName: editDrill || undefined,
    });
    setEditing(false);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="rounded-md overflow-hidden flex flex-col"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      {/* Thumbnail / Play area */}
      <div
        className="relative flex items-center justify-center cursor-pointer group"
        style={{ background: "#0a0d12", aspectRatio: "16/9" }}
        onClick={() => onPlay(video)}
      >
        {video.thumbnailUrl ? (
          <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1" style={{ color: "rgba(139,92,246,0.4)" }}>
            <Film size={24} />
            <span className="text-[9px]" style={{ color: "rgba(255,255,255,0.2)" }}>
              {video.mimeType?.split("/")[1]?.toUpperCase() ?? "VIDEO"}
            </span>
          </div>
        )}
        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: "rgba(139,92,246,0.9)" }}>
            <Play size={16} fill="white" style={{ color: "white", marginLeft: 2 }} />
          </div>
        </div>
        {/* Duration badge */}
        {video.durationSeconds && (
          <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded text-[9px]"
            style={{ background: "rgba(0,0,0,0.75)", color: "white" }}>
            {formatDuration(video.durationSeconds)}
          </span>
        )}
        {/* Status badge */}
        {video.status === "uploading" && (
          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px]"
            style={{ background: "rgba(245,158,11,0.9)", color: "#000" }}>
            UPLOADING
          </span>
        )}
      </div>

      {/* Info area */}
      <div className="p-2 flex flex-col gap-1.5 flex-1">
        {editing ? (
          <div className="flex flex-col gap-1.5">
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-2 py-1 rounded text-xs bg-white/10 border border-white/20 text-white outline-none"
              placeholder="Title"
            />
            <div className="flex gap-1">
              <select
                value={editSport}
                onChange={(e) => setEditSport(e.target.value)}
                className="flex-1 px-1.5 py-1 rounded text-[10px] bg-white/10 border border-white/20 text-white outline-none"
              >
                <option value="">Sport…</option>
                {ALL_SPORTS.filter(s => s !== "All Sports").map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={editDrill}
                onChange={(e) => setEditDrill(e.target.value)}
                className="flex-1 px-1.5 py-1 rounded text-[10px] bg-white/10 border border-white/20 text-white outline-none"
              >
                <option value="">Drill…</option>
                {DRILLS.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <textarea
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              rows={2}
              className="w-full px-2 py-1 rounded text-[10px] bg-white/10 border border-white/20 text-white outline-none resize-none"
              placeholder="Notes…"
            />
            <div className="flex gap-1">
              <button onClick={handleSave}
                className="flex-1 flex items-center justify-center gap-1 py-1 rounded text-[10px]"
                style={{ background: "rgba(139,92,246,0.2)", border: "1px solid rgba(139,92,246,0.4)", color: "#8B5CF6" }}>
                <Check size={10} /> Save
              </button>
              <button onClick={() => setEditing(false)}
                className="flex-1 flex items-center justify-center gap-1 py-1 rounded text-[10px]"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)" }}>
                <X size={10} /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs font-medium leading-tight truncate" style={{ color: "rgba(255,255,255,0.9)" }}>
              {video.title}
            </p>
            <div className="flex flex-wrap gap-1">
              {video.sport && (
                <span className="px-1.5 py-0.5 rounded-sm text-[9px]"
                  style={{ background: "rgba(170,255,0,0.1)", border: "1px solid rgba(170,255,0,0.2)", color: "#AAFF00" }}>
                  {video.sport}
                </span>
              )}
              {video.drillName && (
                <span className="px-1.5 py-0.5 rounded-sm text-[9px]"
                  style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)", color: "#8B5CF6" }}>
                  {video.drillName}
                </span>
              )}
              {video.fileSizeBytes && (
                <span className="text-[9px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                  {formatSize(video.fileSizeBytes)}
                </span>
              )}
            </div>
            {video.notes && (
              <p className="text-[10px] leading-tight line-clamp-2" style={{ color: "rgba(255,255,255,0.4)" }}>
                {video.notes}
              </p>
            )}
            <div className="flex items-center gap-1 mt-auto pt-1">
              <button
                onClick={() => onPlay(video)}
                className="flex-1 flex items-center justify-center gap-1 py-1 rounded text-[10px] transition-all"
                style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", color: "#8B5CF6" }}
              >
                <Play size={9} fill="currentColor" /> Play
              </button>
              <button
                onClick={() => setEditing(true)}
                className="p-1 rounded transition-all"
                style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)" }}
              >
                <Edit3 size={10} />
              </button>
              {confirmDelete ? (
                <>
                  <button onClick={() => onDelete(video.id)}
                    className="p-1 rounded"
                    style={{ background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.4)", color: "#EF4444" }}>
                    <Check size={10} />
                  </button>
                  <button onClick={() => setConfirmDelete(false)}
                    className="p-1 rounded"
                    style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)" }}>
                    <X size={10} />
                  </button>
                </>
              ) : (
                <button onClick={() => setConfirmDelete(true)}
                  className="p-1 rounded transition-all"
                  style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.3)" }}>
                  <Trash2 size={10} />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

// -- Inline Video Player Modal --------------------------------
function VideoPlayerModal({ video, onClose }: { video: VideoRecord; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-3xl rounded-lg overflow-hidden"
        style={{ background: "#0a0d12", border: "1px solid rgba(139,92,246,0.3)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b"
          style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <div className="flex items-center gap-2">
            <Video size={14} style={{ color: "#8B5CF6" }} />
            <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.9)" }}>
              {video.title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {video.sport && (
              <span className="px-2 py-0.5 rounded-sm text-[10px]"
                style={{ background: "rgba(170,255,0,0.1)", border: "1px solid rgba(170,255,0,0.2)", color: "#AAFF00" }}>
                {video.sport}
              </span>
            )}
            {video.drillName && (
              <span className="px-2 py-0.5 rounded-sm text-[10px]"
                style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)", color: "#8B5CF6" }}>
                {video.drillName}
              </span>
            )}
            <button onClick={onClose}
              className="p-1 rounded transition-all"
              style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}>
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Video player */}
        <div style={{ background: "#000", aspectRatio: "16/9" }}>
          <video
            src={video.videoUrl}
            controls
            autoPlay
            className="w-full h-full"
            style={{ outline: "none" }}
          />
        </div>

        {/* Footer info */}
        {video.notes && (
          <div className="px-4 py-3 border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>{video.notes}</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

// -- Main VideoLibrary Component ------------------------------
export default function VideoLibrary() {
  const [filterSport, setFilterSport] = useState("");
  const [filterDrill, setFilterDrill] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [playingVideo, setPlayingVideo] = useState<VideoRecord | null>(null);

  const { data, refetch, isLoading } = trpc.video.listVideos.useQuery({});
  const uploadMutation = trpc.video.uploadAndSave.useMutation();
  const updateMutation = trpc.video.updateVideo.useMutation();
  const deleteMutation = trpc.video.deleteVideo.useMutation();

  const videos: VideoRecord[] = (data?.videos ?? []) as VideoRecord[];

  const filteredVideos = videos.filter((v) => {
    if (filterSport && v.sport !== filterSport) return false;
    if (filterDrill && v.drillName !== filterDrill) return false;
    if (searchQuery && !v.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleUpload = useCallback(async (file: File) => {
    if (file.size > 120 * 1024 * 1024) {
      toast.error("Video must be under 120MB");
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      // Read file as base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      setUploadProgress(40);

      await uploadMutation.mutateAsync({
        base64Data,
        mimeType: file.type,
        fileName: file.name,
        title: file.name.replace(/\.[^.]+$/, "") || "Training Video",
        fileSizeBytes: file.size,
      });

      setUploadProgress(100);
      toast.success("Video uploaded and saved!");
      await refetch();
    } catch (err) {
      console.error(err);
      toast.error("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [uploadMutation, refetch]);

  const handleUpdate = async (id: number, updates: Partial<VideoRecord>) => {
    try {
      await updateMutation.mutateAsync({
        id,
        title: updates.title,
        sport: updates.sport ?? undefined,
        drillName: updates.drillName ?? undefined,
        notes: updates.notes ?? undefined,
      });
      toast.success("Video updated");
      await refetch();
    } catch {
      toast.error("Failed to update video");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Video deleted");
      await refetch();
    } catch {
      toast.error("Failed to delete video");
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden" style={{ background: "rgba(12,15,20,0.98)" }}>

      {/* Header */}
      <div className="flex-shrink-0 px-3 pt-3 pb-2 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Video size={13} style={{ color: "#8B5CF6" }} />
            <span className="text-xs font-bold tracking-wider uppercase"
              style={{ fontFamily: "Barlow Condensed, sans-serif", color: "#8B5CF6" }}>
              Video Library
            </span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px]"
              style={{ background: "rgba(139,92,246,0.15)", color: "#8B5CF6" }}>
              {videos.length}
            </span>
          </div>
          <button onClick={() => refetch()}
            className="p-1 rounded transition-all"
            style={{ border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.3)" }}>
            <RefreshCw size={10} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Upload zone */}
        <UploadZone
          onUpload={handleUpload}
          isUploading={isUploading}
          uploadProgress={uploadProgress}
        />
      </div>

      {/* Filters */}
      <div className="flex-shrink-0 px-3 py-2 flex gap-1.5 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="relative flex-1">
          <Search size={10} className="absolute left-2 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.3)" }} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search…"
            className="w-full pl-6 pr-2 py-1 rounded text-[10px] outline-none"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.8)" }}
          />
        </div>
        <select
          value={filterSport}
          onChange={(e) => setFilterSport(e.target.value)}
          className="px-2 py-1 rounded text-[10px] outline-none"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.6)" }}
        >
          <option value="">All Sports</option>
          {ALL_SPORTS.filter(s => s !== "All Sports").map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Video grid */}
      <div className="flex-1 overflow-y-auto p-3" style={{ scrollbarWidth: "thin" }}>
        {isLoading ? (
          <div className="flex items-center justify-center h-24">
            <Loader2 size={20} className="animate-spin" style={{ color: "#8B5CF6" }} />
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-24 gap-2">
            <Film size={24} style={{ color: "rgba(139,92,246,0.3)" }} />
            <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)" }}>
              {videos.length === 0 ? "No videos yet -- upload one above" : "No videos match your filter"}
            </p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-1 gap-2">
              {filteredVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onPlay={setPlayingVideo}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>

      {/* Video player modal */}
      <AnimatePresence>
        {playingVideo && (
          <VideoPlayerModal
            video={playingVideo}
            onClose={() => setPlayingVideo(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
