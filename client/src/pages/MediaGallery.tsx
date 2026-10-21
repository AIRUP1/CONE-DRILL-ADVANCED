/**
 * Media Gallery -- Cone Drill Builder
 * Upload photos (<=10MB) and videos (<=50MB) from device or camera.
 * Grid view with lightbox/player, sport/type/drill filters, metadata editing, delete.
 */
import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera, Upload, Image, Video, Trash2, Edit3, X, Play,
  Filter, Search, ChevronLeft, ChevronRight, Check, Info,
  BarChart2, Film, ImageIcon, HardDrive, Plus, Tag, Loader2,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";

// --- helpers ----------------------------------------------------------------

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1]); // strip data-url prefix
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const SPORTS = ["All", "Football", "Basketball", "Soccer", "Hockey", "Tennis", "Baseball", "Track", "Volleyball", "Lacrosse", "Rugby"];
const MEDIA_TYPES = ["all", "photo", "video"] as const;

// --- component --------------------------------------------------------------

export default function MediaGallery() {
  // -- filters --
  const [mediaTypeFilter, setMediaTypeFilter] = useState<"all" | "photo" | "video">("all");
  const [sportFilter, setSportFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // -- upload state --
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // -- lightbox / player --
  const [lightboxId, setLightboxId] = useState<number | null>(null);

  // -- edit modal --
  const [editItem, setEditItem] = useState<any | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSport, setEditSport] = useState("");
  const [editDrill, setEditDrill] = useState("");
  const [editTags, setEditTags] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // -- delete confirm --
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // -- camera webcam --
  const [showWebcam, setShowWebcam] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // -- tRPC --
  const utils = trpc.useUtils();
  const { data: listData, isLoading } = trpc.media.list.useQuery({ mediaType: mediaTypeFilter, limit: 200 });
  const { data: statsData } = trpc.media.stats.useQuery();
  const uploadMutation = trpc.media.upload.useMutation({
    onSuccess: () => {
      utils.media.list.invalidate();
      utils.media.stats.invalidate();
      toast.success("Media uploaded successfully!");
    },
    onError: (err) => toast.error(err.message),
  });
  const updateMutation = trpc.media.update.useMutation({
    onSuccess: () => {
      utils.media.list.invalidate();
      setEditItem(null);
      toast.success("Metadata updated");
    },
    onError: (err) => toast.error(err.message),
  });
  const deleteMutation = trpc.media.delete.useMutation({
    onSuccess: () => {
      utils.media.list.invalidate();
      utils.media.stats.invalidate();
      setDeleteId(null);
      if (lightboxId === deleteId) setLightboxId(null);
      toast.success("Item deleted");
    },
    onError: (err) => toast.error(err.message),
  });

  // -- derived list --
  const allItems = listData?.items ?? [];
  const filteredItems = allItems.filter((item) => {
    if (sportFilter !== "All" && item.sport !== sportFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !item.title.toLowerCase().includes(q) &&
        !(item.drillName ?? "").toLowerCase().includes(q) &&
        !(item.tags ?? "").toLowerCase().includes(q)
      ) return false;
    }
    return true;
  });

  const lightboxItem = lightboxId !== null ? allItems.find((i) => i.id === lightboxId) ?? null : null;
  const lightboxIndex = lightboxItem ? filteredItems.findIndex((i) => i.id === lightboxId) : -1;

  // -- upload handler --
  const handleFiles = useCallback(async (files: FileList | File[], source: "upload" | "camera" = "upload") => {
    for (const file of Array.from(files)) {
      const isVideo = file.type.startsWith("video/");
      const isPhoto = file.type.startsWith("image/");
      if (!isVideo && !isPhoto) { toast.error(`Unsupported file type: ${file.type}`); continue; }
      // Conservative limits to prevent browser memory issues with base64 encoding
      // (base64 expands file size ~1.37x in memory; large videos can crash the tab)
      const maxBytes = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
      const limitLabel = isVideo ? "50MB" : "10MB";
      if (file.size > maxBytes) { toast.error(`${file.name} exceeds the ${limitLabel} limit`); continue; }

      setIsUploading(true);
      try {
        const base64 = await fileToBase64(file);
        await uploadMutation.mutateAsync({
          title: file.name.replace(/\.[^.]+$/, ""),
          fileBase64: base64,
          originalFilename: file.name,
          mimeType: file.type,
          mediaType: isVideo ? "video" : "photo",
          fileSizeBytes: file.size,
          captureSource: source,
          isPublic: true,
        });
      } catch (_) {
        // error shown via onError
      } finally {
        setIsUploading(false);
      }
    }
  }, [uploadMutation]);

  // -- drag & drop --
  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  // -- webcam capture --
  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setShowWebcam(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      toast.error("Camera access denied or unavailable");
    }
  };

  const stopWebcam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setShowWebcam(false);
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `capture-${Date.now()}.jpg`, { type: "image/jpeg" });
      stopWebcam();
      await handleFiles([file], "camera");
    }, "image/jpeg", 0.92);
  };

  // cleanup on unmount
  useEffect(() => () => { streamRef.current?.getTracks().forEach((t) => t.stop()); }, []);

  // -- edit helpers --
  const openEdit = (item: any) => {
    setEditItem(item);
    setEditTitle(item.title);
    setEditSport(item.sport ?? "");
    setEditDrill(item.drillName ?? "");
    setEditTags(item.tags ?? "");
    setEditDesc(item.description ?? "");
  };

  const saveEdit = () => {
    if (!editItem) return;
    updateMutation.mutate({
      id: editItem.id,
      title: editTitle,
      sport: editSport || undefined,
      drillName: editDrill || undefined,
      tags: editTags || undefined,
      description: editDesc || undefined,
    });
  };

  // -- lightbox nav --
  const lightboxPrev = () => {
    if (lightboxIndex > 0) setLightboxId(filteredItems[lightboxIndex - 1].id);
  };
  const lightboxNext = () => {
    if (lightboxIndex < filteredItems.length - 1) setLightboxId(filteredItems[lightboxIndex + 1].id);
  };

  // --- render ----------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#0a0f1a] text-white">
      {/* -- Header -- */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0f1a]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/simulator">
            <button className="flex items-center gap-1.5 text-sm text-white/60 hover:text-white transition-colors">
              <ChevronLeft size={16} />
              Simulator
            </button>
          </Link>
          <div className="flex items-center gap-2 flex-1">
            <Film className="text-emerald-400" size={20} />
            <h1 className="text-lg font-bold tracking-tight">Media Gallery</h1>
          </div>

          {/* Stats pills */}
          <div className="hidden sm:flex items-center gap-3 text-xs text-white/50">
            <span className="flex items-center gap-1">
              <ImageIcon size={12} className="text-sky-400" />
              {statsData?.totalPhotos ?? 0} photos
            </span>
            <span className="flex items-center gap-1">
              <Video size={12} className="text-purple-400" />
              {statsData?.totalVideos ?? 0} videos
            </span>
            <span className="flex items-center gap-1">
              <HardDrive size={12} className="text-amber-400" />
              {formatBytes(statsData?.totalSizeBytes ?? 0)}
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* -- Upload Zone -- */}
        <div
          className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 p-8 text-center cursor-pointer
            ${isDragging ? "border-emerald-400 bg-emerald-400/10" : "border-white/20 hover:border-white/40 bg-white/5"}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={40} className="text-emerald-400 animate-spin" />
              <p className="text-white/70">Uploading…</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-emerald-400/10 flex items-center justify-center">
                <Upload size={28} className="text-emerald-400" />
              </div>
              <div>
                <p className="font-semibold text-white">Drag &amp; drop or click to upload</p>
                <p className="text-sm text-white/50 mt-1">Photos up to 10MB . Videos up to 50MB</p>
              </div>
              <div className="flex gap-3 mt-2">
                <button
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-sm font-medium transition-colors"
                  onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                >
                  <ImageIcon size={14} /> Photo
                </button>
                <button
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-sm font-medium transition-colors"
                  onClick={(e) => { e.stopPropagation(); videoInputRef.current?.click(); }}
                >
                  <Video size={14} /> Video
                </button>
                <button
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 text-sm font-medium transition-colors"
                  onClick={(e) => { e.stopPropagation(); startWebcam(); }}
                >
                  <Camera size={14} /> Camera
                </button>
                <button
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 text-sm font-medium transition-colors"
                  onClick={(e) => { e.stopPropagation(); cameraInputRef.current?.click(); }}
                >
                  <Camera size={14} /> Mobile
                </button>
              </div>
            </div>
          )}
          {/* hidden inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files, "camera")}
          />
        </div>

        {/* -- Filters -- */}
        <div className="flex flex-wrap gap-3 items-center">
          {/* type tabs */}
          <div className="flex rounded-lg overflow-hidden border border-white/10">
            {MEDIA_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setMediaTypeFilter(t)}
                className={`px-4 py-1.5 text-sm font-medium capitalize transition-colors
                  ${mediaTypeFilter === t ? "bg-emerald-500 text-white" : "bg-white/5 text-white/60 hover:text-white"}`}
              >
                {t === "all" ? "All" : t === "photo" ? "📷 Photos" : "🎬 Videos"}
              </button>
            ))}
          </div>

          {/* sport filter */}
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white/80 focus:outline-none focus:border-emerald-400"
          >
            {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* search */}
          <div className="flex items-center gap-2 flex-1 min-w-[180px] bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
            <Search size={14} className="text-white/40 shrink-0" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, drill, tags…"
              className="bg-transparent text-sm text-white placeholder-white/30 focus:outline-none w-full"
            />
          </div>

          <span className="text-xs text-white/40 ml-auto">{filteredItems.length} items</span>
        </div>

        {/* -- Grid -- */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={36} className="text-emerald-400 animate-spin" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-white/40">
            <Film size={48} />
            <p className="text-lg">No media yet -- upload your first photo or video!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredItems.map((item) => (
              <MediaCard
                key={item.id}
                item={item}
                onOpen={() => setLightboxId(item.id)}
                onEdit={() => openEdit(item)}
                onDelete={() => setDeleteId(item.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* -- Webcam Modal -- */}
      <AnimatePresence>
        {showWebcam && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center gap-4"
          >
            <div className="relative">
              <video ref={videoRef} autoPlay playsInline className="rounded-xl max-w-lg w-full" />
              <canvas ref={canvasRef} className="hidden" />
            </div>
            <div className="flex gap-4">
              <button
                onClick={capturePhoto}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition-colors"
              >
                <Camera size={18} /> Capture Photo
              </button>
              <button
                onClick={stopWebcam}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X size={18} /> Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* -- Lightbox -- */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col"
            onClick={() => setLightboxId(null)}
          >
            {/* top bar */}
            <div className="flex items-center justify-between px-6 py-4 shrink-0" onClick={(e) => e.stopPropagation()}>
              <div>
                <p className="font-semibold text-white">{lightboxItem.title}</p>
                <p className="text-xs text-white/50">
                  {lightboxItem.sport && `${lightboxItem.sport} . `}
                  {lightboxItem.drillName && `${lightboxItem.drillName} . `}
                  {formatBytes(lightboxItem.fileSizeBytes ?? 0)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => openEdit(lightboxItem)} className="p-2 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors">
                  <Edit3 size={18} />
                </button>
                <button onClick={() => setDeleteId(lightboxItem.id)} className="p-2 rounded-lg hover:bg-red-500/20 text-white/70 hover:text-red-400 transition-colors">
                  <Trash2 size={18} />
                </button>
                <button onClick={() => setLightboxId(null)} className="p-2 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* media */}
            <div className="flex-1 flex items-center justify-center relative px-16" onClick={(e) => e.stopPropagation()}>
              {lightboxItem.mediaType === "video" ? (
                <video
                  src={lightboxItem.fileUrl}
                  controls
                  autoPlay
                  className="max-h-full max-w-full rounded-xl"
                />
              ) : (
                <img
                  src={lightboxItem.fileUrl}
                  alt={lightboxItem.title}
                  className="max-h-full max-w-full rounded-xl object-contain"
                />
              )}

              {/* prev/next */}
              {lightboxIndex > 0 && (
                <button
                  onClick={lightboxPrev}
                  className="absolute left-2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <ChevronLeft size={24} />
                </button>
              )}
              {lightboxIndex < filteredItems.length - 1 && (
                <button
                  onClick={lightboxNext}
                  className="absolute right-2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <ChevronRight size={24} />
                </button>
              )}
            </div>

            {/* tags */}
            {lightboxItem.tags && (
              <div className="px-6 py-3 flex gap-2 flex-wrap shrink-0" onClick={(e) => e.stopPropagation()}>
                {lightboxItem.tags.split(",").map((tag) => (
                  <span key={tag} className="px-2 py-0.5 rounded-full bg-white/10 text-xs text-white/60">{tag.trim()}</span>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* -- Edit Modal -- */}
      <AnimatePresence>
        {editItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setEditItem(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-[#111827] border border-white/10 rounded-2xl p-6 w-full max-w-md space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg flex items-center gap-2"><Edit3 size={18} className="text-emerald-400" /> Edit Metadata</h2>
                <button onClick={() => setEditItem(null)} className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"><X size={16} /></button>
              </div>

              {[
                { label: "Title", value: editTitle, set: setEditTitle, placeholder: "Media title" },
                { label: "Sport", value: editSport, set: setEditSport, placeholder: "Football, Basketball…" },
                { label: "Drill", value: editDrill, set: setEditDrill, placeholder: "5-10-5 Shuttle, L-Drill…" },
                { label: "Tags", value: editTags, set: setEditTags, placeholder: "speed, agility, wr (comma-separated)" },
              ].map(({ label, value, set, placeholder }) => (
                <div key={label}>
                  <label className="block text-xs text-white/50 mb-1">{label}</label>
                  <input
                    value={value}
                    onChange={(e) => set(e.target.value)}
                    placeholder={placeholder}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-400"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs text-white/50 mb-1">Description</label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Optional description…"
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-400 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={saveEdit}
                  disabled={updateMutation.isPending}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition-colors disabled:opacity-50"
                >
                  {updateMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  Save
                </button>
                <button onClick={() => setEditItem(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white transition-colors">
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* -- Delete Confirm -- */}
      <AnimatePresence>
        {deleteId !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setDeleteId(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-[#111827] border border-red-500/30 rounded-2xl p-6 w-full max-w-sm text-center space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
                <Trash2 size={24} className="text-red-400" />
              </div>
              <div>
                <h2 className="font-bold text-lg">Delete Media?</h2>
                <p className="text-sm text-white/50 mt-1">This action cannot be undone.</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => deleteMutation.mutate({ id: deleteId! })}
                  disabled={deleteMutation.isPending}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-semibold transition-colors disabled:opacity-50"
                >
                  {deleteMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  Delete
                </button>
                <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white transition-colors">
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MediaCard ---------------------------------------------------------------

function MediaCard({
  item,
  onOpen,
  onEdit,
  onDelete,
}: {
  item: any;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isVideo = item.mediaType === "video";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative rounded-xl overflow-hidden bg-white/5 border border-white/10 hover:border-white/30 transition-all cursor-pointer aspect-square"
      onClick={onOpen}
    >
      {/* thumbnail */}
      {isVideo ? (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-900/40 to-black">
          <Play size={32} className="text-white/70 group-hover:text-white transition-colors" />
          <video src={item.fileUrl} className="absolute inset-0 w-full h-full object-cover opacity-40" muted />
        </div>
      ) : (
        <img
          src={item.fileUrl}
          alt={item.title}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
      )}

      {/* overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* type badge */}
      <div className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase
        ${isVideo ? "bg-purple-500/80 text-white" : "bg-sky-500/80 text-white"}`}>
        {isVideo ? "VID" : "IMG"}
      </div>

      {/* actions */}
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
        <button onClick={onEdit} className="p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white/70 hover:text-white transition-colors">
          <Edit3 size={12} />
        </button>
        <button onClick={onDelete} className="p-1.5 rounded-lg bg-black/60 hover:bg-red-500/60 text-white/70 hover:text-red-300 transition-colors">
          <Trash2 size={12} />
        </button>
      </div>

      {/* title */}
      <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <p className="text-xs font-medium text-white truncate">{item.title}</p>
        {item.sport && <p className="text-[10px] text-white/50">{item.sport}</p>}
      </div>
    </motion.div>
  );
}
