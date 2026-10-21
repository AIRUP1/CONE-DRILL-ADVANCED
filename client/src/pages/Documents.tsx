// ============================================================
// Documents -- File & Document Management
// Design: Dark tactical, matching simulator aesthetic
// Features:
//   * Drag-and-drop + click upload (PDF, images, docs)
//   * Category/sport/position filters
//   * Inline PDF preview, image lightbox
//   * Search across title, tags, organization
//   * Edit metadata (title, category, sport, drill, tags)
//   * Delete with confirmation
//   * Stats bar (total docs, categories, sports)
// ============================================================

import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Image, Upload, Search, Filter, X, Eye,
  Trash2, Edit3, Download, BookOpen, Dumbbell, Tag,
  ChevronDown, Check, AlertCircle, Loader2, FolderOpen,
  FileSpreadsheet, ClipboardList, Binoculars, GraduationCap,
  ArrowLeft, Plus, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

// -- types ---------------------------------------------------------------------

type DocCategory = "playbook" | "drill_sheet" | "training_plan" | "scouting_report" | "technique_guide" | "image" | "other";

interface DocRecord {
  id: number;
  title: string;
  description: string | null;
  fileUrl: string;
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number | null;
  category: DocCategory;
  sport: string | null;
  drillName: string | null;
  positionGroup: string | null;
  sourceName: string | null;
  organization: string | null;
  tags: string | null;
  isPublic: number;
  createdAt: Date;
}

// -- constants -----------------------------------------------------------------

const CATEGORIES: { value: DocCategory | "all"; label: string; icon: React.ReactNode; color: string }[] = [
  { value: "all", label: "All Files", icon: <FolderOpen size={14} />, color: "text-gray-400" },
  { value: "playbook", label: "Playbooks", icon: <BookOpen size={14} />, color: "text-blue-400" },
  { value: "drill_sheet", label: "Drill Sheets", icon: <Dumbbell size={14} />, color: "text-green-400" },
  { value: "training_plan", label: "Training Plans", icon: <ClipboardList size={14} />, color: "text-yellow-400" },
  { value: "scouting_report", label: "Scouting", icon: <Binoculars size={14} />, color: "text-purple-400" },
  { value: "technique_guide", label: "Technique", icon: <GraduationCap size={14} />, color: "text-orange-400" },
  { value: "image", label: "Images", icon: <Image size={14} />, color: "text-pink-400" },
  { value: "other", label: "Other", icon: <FileText size={14} />, color: "text-gray-400" },
];

const SPORTS = ["Football", "Basketball", "Soccer", "Baseball", "Tennis", "Track", "Hockey", "Lacrosse"];

const POSITIONS = ["QB", "RB", "WR", "TE", "OL", "DL", "LB", "CB", "S", "K/P", "All Positions"];

const CATEGORY_COLORS: Record<DocCategory, string> = {
  playbook: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  drill_sheet: "bg-green-500/20 text-green-300 border-green-500/30",
  training_plan: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  scouting_report: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  technique_guide: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  image: "bg-pink-500/20 text-pink-300 border-pink-500/30",
  other: "bg-gray-500/20 text-gray-300 border-gray-500/30",
};

function formatBytes(bytes: number | null): string {
  if (!bytes) return "--";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith("image/")) return <Image size={20} className="text-pink-400" />;
  if (mimeType === "application/pdf") return <FileText size={20} className="text-red-400" />;
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel")) return <FileSpreadsheet size={20} className="text-green-400" />;
  return <FileText size={20} className="text-blue-400" />;
}

// -- Upload Modal --------------------------------------------------------------

function UploadModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<DocCategory>("other");
  const [sport, setSport] = useState("");
  const [drillName, setDrillName] = useState("");
  const [positionGroup, setPositionGroup] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [organization, setOrganization] = useState("");
  const [tags, setTags] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.documents.upload.useMutation();

  const MAX_DOC_SIZE = 50 * 1024 * 1024; // 50MB

  const handleFile = (f: File) => {
    if (f.size > MAX_DOC_SIZE) {
      toast.error(`File is too large. Documents and images must be under 50MB.`);
      return;
    }
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "));
    // Auto-detect category from MIME
    if (f.type.startsWith("image/")) setCategory("image");
    else if (f.type === "application/pdf") setCategory("playbook");
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const handleSubmit = async () => {
    if (!file || !title.trim()) return;
    setUploading(true);
    try {
      // Read file as base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(",")[1]); // strip data:...;base64,
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      await uploadMutation.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        fileBase64: base64,
        originalFilename: file.name,
        mimeType: file.type || "application/octet-stream",
        fileSizeBytes: file.size,
        category,
        sport: sport || undefined,
        drillName: drillName || undefined,
        positionGroup: positionGroup || undefined,
        sourceName: sourceName || undefined,
        organization: organization || undefined,
        tags: tags || undefined,
        isPublic: true,
      });

      toast.success(`"${title}" uploaded successfully!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="bg-[#0f1a0f] border border-[#1a3a1a] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#1a3a1a]">
          <div className="flex items-center gap-2">
            <Upload size={18} className="text-[#39ff14]" />
            <span className="font-bold text-white">Upload Document</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
              dragging ? "border-[#39ff14] bg-[#39ff14]/5" : file ? "border-green-500/50 bg-green-500/5" : "border-[#1a3a1a] hover:border-[#39ff14]/50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.webp,.mp4,.mov,.txt,.csv"
              onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                {getFileIcon(file.type)}
                <div className="text-left">
                  <p className="text-white font-medium">{file.name}</p>
                  <p className="text-gray-400 text-sm">{formatBytes(file.size)}</p>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); setFile(null); }}
                  className="ml-auto text-gray-400 hover:text-red-400"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <Upload size={32} className="mx-auto mb-2 text-gray-500" />
                <p className="text-gray-300 font-medium">Drop file here or click to browse</p>
                <p className="text-gray-500 text-sm mt-1">PDF, Word, Excel, PowerPoint, Images . <span className="text-yellow-400/80">Max 50MB</span></p>
              </>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Title *</label>
            <Input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Alabama WR Route Tree Playbook"
              className="bg-[#0a120a] border-[#1a3a1a] text-white"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Brief description of this document..."
              rows={2}
              className="w-full bg-[#0a120a] border border-[#1a3a1a] rounded-md px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-[#39ff14]/50"
            />
          </div>

          {/* Category + Sport row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as DocCategory)}
                className="w-full bg-[#0a120a] border border-[#1a3a1a] rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-[#39ff14]/50"
              >
                {CATEGORIES.filter(c => c.value !== "all").map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Sport</label>
              <select
                value={sport}
                onChange={e => setSport(e.target.value)}
                className="w-full bg-[#0a120a] border border-[#1a3a1a] rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-[#39ff14]/50"
              >
                <option value="">All Sports</option>
                {SPORTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Position + Drill row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Position Group</label>
              <select
                value={positionGroup}
                onChange={e => setPositionGroup(e.target.value)}
                className="w-full bg-[#0a120a] border border-[#1a3a1a] rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-[#39ff14]/50"
              >
                <option value="">All Positions</option>
                {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Related Drill</label>
              <Input
                value={drillName}
                onChange={e => setDrillName(e.target.value)}
                placeholder="e.g. Pro Agility Shuttle"
                className="bg-[#0a120a] border-[#1a3a1a] text-white"
              />
            </div>
          </div>

          {/* Source + Org row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Coach / Source</label>
              <Input
                value={sourceName}
                onChange={e => setSourceName(e.target.value)}
                placeholder="e.g. Nick Saban"
                className="bg-[#0a120a] border-[#1a3a1a] text-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Organization</label>
              <Input
                value={organization}
                onChange={e => setOrganization(e.target.value)}
                placeholder="e.g. Alabama, NFL, NSCA"
                className="bg-[#0a120a] border-[#1a3a1a] text-white"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Tags (comma-separated)</label>
            <Input
              value={tags}
              onChange={e => setTags(e.target.value)}
              placeholder="e.g. agility, speed, WR, route running"
              className="bg-[#0a120a] border-[#1a3a1a] text-white"
            />
          </div>

          {/* Submit */}
          <Button
            onClick={handleSubmit}
            disabled={!file || !title.trim() || uploading}
            className="w-full bg-[#39ff14] text-black font-bold hover:bg-[#2ecc10]"
          >
            {uploading ? (
              <><Loader2 size={16} className="mr-2 animate-spin" /> Uploading...</>
            ) : (
              <><Upload size={16} className="mr-2" /> Upload Document</>
            )}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// -- Preview Modal -------------------------------------------------------------

function PreviewModal({ doc, onClose }: { doc: DocRecord; onClose: () => void }) {
  const isImage = doc.mimeType.startsWith("image/");
  const isPdf = doc.mimeType === "application/pdf";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-[#0f1a0f] border border-[#1a3a1a] rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#1a3a1a] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {getFileIcon(doc.mimeType)}
            <span className="font-semibold text-white truncate">{doc.title}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[doc.category]}`}>
              {doc.category.replace("_", " ")}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={doc.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-[#39ff14] hover:underline"
            >
              <ExternalLink size={14} /> Open
            </a>
            <a
              href={doc.fileUrl}
              download={doc.originalFilename}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-white"
            >
              <Download size={14} /> Download
            </a>
            <button onClick={onClose} className="text-gray-400 hover:text-white ml-2">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Preview area */}
        <div className="flex-1 overflow-hidden p-4">
          {isImage ? (
            <img
              src={doc.fileUrl}
              alt={doc.title}
              className="max-w-full max-h-full mx-auto rounded-lg object-contain"
            />
          ) : isPdf ? (
            <iframe
              src={`${doc.fileUrl}#toolbar=1`}
              title={doc.title}
              className="w-full h-full rounded-lg border border-[#1a3a1a]"
              style={{ minHeight: "60vh" }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-400">
              <FileText size={64} className="opacity-30" />
              <p className="text-lg font-medium text-white">{doc.originalFilename}</p>
              <p className="text-sm">{doc.mimeType} . {formatBytes(doc.fileSizeBytes)}</p>
              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-[#39ff14] text-black font-bold px-4 py-2 rounded-lg hover:bg-[#2ecc10]"
              >
                <ExternalLink size={16} /> Open File
              </a>
            </div>
          )}
        </div>

        {/* Metadata footer */}
        <div className="p-4 border-t border-[#1a3a1a] shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-gray-400">
          {doc.sport && <div><span className="text-gray-500">Sport</span><br /><span className="text-white">{doc.sport}</span></div>}
          {doc.positionGroup && <div><span className="text-gray-500">Position</span><br /><span className="text-white">{doc.positionGroup}</span></div>}
          {doc.organization && <div><span className="text-gray-500">Organization</span><br /><span className="text-white">{doc.organization}</span></div>}
          {doc.sourceName && <div><span className="text-gray-500">Source</span><br /><span className="text-white">{doc.sourceName}</span></div>}
          {doc.drillName && <div><span className="text-gray-500">Drill</span><br /><span className="text-white">{doc.drillName}</span></div>}
          <div><span className="text-gray-500">Size</span><br /><span className="text-white">{formatBytes(doc.fileSizeBytes)}</span></div>
          <div><span className="text-gray-500">Added</span><br /><span className="text-white">{new Date(doc.createdAt).toLocaleDateString()}</span></div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// -- Document Card -------------------------------------------------------------

function DocCard({ doc, onPreview, onDelete }: {
  doc: DocRecord;
  onPreview: (doc: DocRecord) => void;
  onDelete: (id: number) => void;
}) {
  const isImage = doc.mimeType.startsWith("image/");
  const tags = doc.tags ? doc.tags.split(",").map(t => t.trim()).filter(Boolean) : [];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-[#0a120a] border border-[#1a3a1a] rounded-xl overflow-hidden hover:border-[#39ff14]/30 transition-all group"
    >
      {/* Thumbnail / icon area */}
      <div
        className="relative h-32 bg-[#060e06] flex items-center justify-center cursor-pointer overflow-hidden"
        onClick={() => onPreview(doc)}
      >
        {isImage ? (
          <img src={doc.fileUrl} alt={doc.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
        ) : (
          <div className="flex flex-col items-center gap-2 opacity-60 group-hover:opacity-90 transition-opacity">
            {getFileIcon(doc.mimeType)}
            <span className="text-xs text-gray-500">{doc.mimeType.split("/")[1]?.toUpperCase()}</span>
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Eye size={24} className="text-white" />
        </div>
        {/* Category badge */}
        <div className={`absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[doc.category]}`}>
          {doc.category.replace("_", " ")}
        </div>
      </div>

      {/* Content */}
      <div className="p-3">
        <h3 className="text-white font-semibold text-sm leading-tight truncate" title={doc.title}>
          {doc.title}
        </h3>
        {doc.description && (
          <p className="text-gray-500 text-xs mt-1 line-clamp-2">{doc.description}</p>
        )}

        {/* Meta pills */}
        <div className="flex flex-wrap gap-1 mt-2">
          {doc.sport && (
            <span className="text-xs bg-[#1a3a1a] text-[#39ff14] px-2 py-0.5 rounded-full">{doc.sport}</span>
          )}
          {doc.positionGroup && (
            <span className="text-xs bg-[#1a2a3a] text-blue-300 px-2 py-0.5 rounded-full">{doc.positionGroup}</span>
          )}
          {doc.organization && (
            <span className="text-xs bg-[#2a1a3a] text-purple-300 px-2 py-0.5 rounded-full">{doc.organization}</span>
          )}
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-xs text-gray-500 bg-[#111] px-1.5 py-0.5 rounded">#{tag}</span>
            ))}
            {tags.length > 3 && <span className="text-xs text-gray-600">+{tags.length - 3}</span>}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#1a3a1a]">
          <span className="text-xs text-gray-600">{formatBytes(doc.fileSizeBytes)}</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPreview(doc)}
              className="p-1.5 rounded hover:bg-[#1a3a1a] text-gray-400 hover:text-white transition-colors"
              title="Preview"
            >
              <Eye size={14} />
            </button>
            <a
              href={doc.fileUrl}
              download={doc.originalFilename}
              className="p-1.5 rounded hover:bg-[#1a3a1a] text-gray-400 hover:text-white transition-colors"
              title="Download"
            >
              <Download size={14} />
            </a>
            <button
              onClick={() => onDelete(doc.id)}
              className="p-1.5 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// -- Main Page -----------------------------------------------------------------

export default function Documents() {
  const [, navigate] = useLocation();
  // Filters
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<DocCategory | "all">("all");
  const [activeSport, setActiveSport] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Modals
  const [showUpload, setShowUpload] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocRecord | null>(null);

  // Data
  const { data: docs = [], isLoading, refetch } = trpc.documents.list.useQuery({
    category: activeCategory !== "all" ? activeCategory : undefined,
    sport: activeSport || undefined,
    search: search || undefined,
    limit: 100,
  });

  const { data: stats } = trpc.documents.stats.useQuery();

  const deleteMutation = trpc.documents.delete.useMutation({
    onSuccess: () => {
      toast.success("Document deleted");
      refetch();
    },
    onError: (err) => toast.error("Delete failed: " + err.message),
  });

  const handleDelete = (id: number) => {
    if (confirm("Delete this document? This cannot be undone.")) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <div className="min-h-screen bg-[#060e06] text-white">
      {/* Header */}
      <div className="border-b border-[#1a3a1a] bg-[#0a120a]/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <button
            onClick={() => navigate("/simulator")}
            className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm"
          >
            <ArrowLeft size={16} /> Simulator
          </button>
          <div className="w-px h-5 bg-[#1a3a1a]" />
          <div className="flex items-center gap-2">
            <FolderOpen size={18} className="text-[#39ff14]" />
            <span className="font-bold text-white">Documents</span>
          </div>

          {/* Stats */}
          <div className="hidden sm:flex items-center gap-4 ml-4 text-xs text-gray-400">
            <span><span className="text-white font-bold">{stats?.total ?? 0}</span> files</span>
            <span><span className="text-white font-bold">{Object.keys(stats?.byCategory ?? {}).length}</span> categories</span>
            <span><span className="text-white font-bold">{formatBytes(stats?.totalSizeBytes ?? 0)}</span> total</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search documents..."
                className="pl-8 bg-[#0a120a] border-[#1a3a1a] text-white w-48 h-8 text-sm"
              />
            </div>
            <Button
              onClick={() => setShowFilters(v => !v)}
              variant="outline"
              size="sm"
              className="border-[#1a3a1a] text-gray-400 hover:text-white h-8"
            >
              <Filter size={14} className="mr-1" /> Filters
            </Button>
            <Button
              onClick={() => setShowUpload(true)}
              size="sm"
              className="bg-[#39ff14] text-black font-bold hover:bg-[#2ecc10] h-8"
            >
              <Plus size={14} className="mr-1" /> Upload
            </Button>
          </div>
        </div>

        {/* Filters row */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-[#1a3a1a]"
            >
              <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap gap-4">
                {/* Category pills */}
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.value}
                      onClick={() => setActiveCategory(cat.value)}
                      className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border transition-all ${
                        activeCategory === cat.value
                          ? "bg-[#39ff14] text-black border-[#39ff14] font-bold"
                          : "border-[#1a3a1a] text-gray-400 hover:border-[#39ff14]/50 hover:text-white"
                      }`}
                    >
                      {cat.icon} {cat.label}
                      {cat.value !== "all" && stats?.byCategory?.[cat.value] ? (
                        <span className="ml-1 opacity-70">{stats.byCategory[cat.value]}</span>
                      ) : null}
                    </button>
                  ))}
                </div>

                {/* Sport filter */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setActiveSport("")}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      !activeSport ? "bg-[#39ff14] text-black border-[#39ff14] font-bold" : "border-[#1a3a1a] text-gray-400 hover:border-[#39ff14]/50"
                    }`}
                  >
                    All Sports
                  </button>
                  {SPORTS.map(s => (
                    <button
                      key={s}
                      onClick={() => setActiveSport(s)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                        activeSport === s ? "bg-[#39ff14] text-black border-[#39ff14] font-bold" : "border-[#1a3a1a] text-gray-400 hover:border-[#39ff14]/50"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-[#39ff14]" />
          </div>
        ) : docs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FolderOpen size={64} className="text-gray-700 mb-4" />
            <h3 className="text-xl font-bold text-gray-400 mb-2">No documents yet</h3>
            <p className="text-gray-600 mb-6 max-w-sm">
              Upload playbooks, drill sheets, training plans, scouting reports, and more.
            </p>
            <Button
              onClick={() => setShowUpload(true)}
              className="bg-[#39ff14] text-black font-bold hover:bg-[#2ecc10]"
            >
              <Upload size={16} className="mr-2" /> Upload First Document
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-400">
                <span className="text-white font-bold">{docs.length}</span> document{docs.length !== 1 ? "s" : ""}
                {activeCategory !== "all" && ` in ${activeCategory.replace("_", " ")}`}
                {activeSport && ` . ${activeSport}`}
                {search && ` matching "${search}"`}
              </p>
            </div>
            <motion.div
              layout
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
            >
              <AnimatePresence>
                {docs.map(doc => (
                  <DocCard
                    key={doc.id}
                    doc={doc as DocRecord}
                    onPreview={setPreviewDoc}
                    onDelete={handleDelete}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showUpload && (
          <UploadModal
            onClose={() => setShowUpload(false)}
            onSuccess={() => refetch()}
          />
        )}
        {previewDoc && (
          <PreviewModal
            doc={previewDoc}
            onClose={() => setPreviewDoc(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
