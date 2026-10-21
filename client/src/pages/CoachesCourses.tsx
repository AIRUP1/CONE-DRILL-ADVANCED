/**
 * Coaches Courses Page
 * Tabbed library of video streams, audio streams, and books for coaches.
 * Features: hero banner, type filter tabs, search, level filter, course cards,
 * course player modal (video embed / audio player / book reader), progress tracking.
 */
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, Volume2, VolumeX, BookOpen, Headphones, Video,
  Search, Star, Clock, ChevronLeft, ChevronRight, X, Check,
  GraduationCap, Filter, BarChart2, Loader2, ArrowLeft,
  SkipBack, SkipForward, RotateCcw, Maximize2
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

// ─── Types ───────────────────────────────────────────────────────────────────

type MediaType = "all" | "video" | "audio" | "book";
type Level = "all" | "beginner" | "intermediate" | "advanced" | "elite";

interface Course {
  id: number;
  title: string;
  description: string | null;
  content: string | null;
  mediaType: "video" | "audio" | "book";
  instructorName: string | null;
  instructorTitle: string | null;
  thumbnailUrl: string | null;
  mediaUrl: string | null;
  durationSeconds: number | null;
  pageCount: number | null;
  sport: string | null;
  level: "beginner" | "intermediate" | "advanced" | "elite";
  category: string;
  tags: string | null;
  isFeatured: number;
  isPublic: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDuration(seconds: number | null): string {
  if (!seconds) return "";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

const LEVEL_COLORS: Record<string, string> = {
  beginner: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
  intermediate: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  advanced: "text-orange-400 bg-orange-400/10 border-orange-400/30",
  elite: "text-[#AAFF00] bg-[#AAFF00]/10 border-[#AAFF00]/30",
};

const TYPE_ICONS: Record<string, React.ReactNode> = {
  video: <Video className="w-4 h-4" />,
  audio: <Headphones className="w-4 h-4" />,
  book: <BookOpen className="w-4 h-4" />,
};

const TYPE_COLORS: Record<string, string> = {
  video: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  audio: "text-purple-400 bg-purple-400/10 border-purple-400/30",
  book: "text-amber-400 bg-amber-400/10 border-amber-400/30",
};

const CATEGORY_LABELS: Record<string, string> = {
  speed_training: "Speed Training",
  biomechanics: "Biomechanics",
  position_specific: "Position Specific",
  defense: "Defense",
  offense: "Offense",
  coaching_philosophy: "Coaching Philosophy",
  film_study: "Film Study",
  leadership: "Leadership",
  recruiting: "Recruiting",
  special_teams: "Special Teams",
  strength_conditioning: "Strength & Conditioning",
  game_planning: "Game Planning",
  programming: "Programming",
  nutrition: "Nutrition",
  youth_development: "Youth Development",
  general: "General",
};

// ─── Course Card ─────────────────────────────────────────────────────────────

function CourseCard({
  course,
  progress,
  onOpen,
}: {
  course: Course;
  progress?: { progressPercent: number; status: string } | null;
  onOpen: (course: Course) => void;
}) {
  const pct = progress?.progressPercent ?? 0;
  const isCompleted = progress?.status === "completed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      onClick={() => onOpen(course)}
      className="relative bg-[#0F1318] border border-white/8 rounded-xl overflow-hidden cursor-pointer group hover:border-[#AAFF00]/30 transition-all duration-200"
    >
      {/* Thumbnail / Cover */}
      <div className="relative h-44 bg-gradient-to-br from-[#1a2030] to-[#0d1117] flex items-center justify-center overflow-hidden">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 opacity-40 group-hover:opacity-70 transition-opacity">
            {course.mediaType === "video" && <Video className="w-14 h-14 text-blue-400" />}
            {course.mediaType === "audio" && <Headphones className="w-14 h-14 text-purple-400" />}
            {course.mediaType === "book" && <BookOpen className="w-14 h-14 text-amber-400" />}
          </div>
        )}

        {/* Type badge */}
        <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${TYPE_COLORS[course.mediaType]}`}>
          {TYPE_ICONS[course.mediaType]}
          <span className="capitalize">{course.mediaType}</span>
        </div>

        {/* Featured badge */}
        {course.isFeatured === 1 && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full bg-[#AAFF00]/20 border border-[#AAFF00]/40 text-[#AAFF00] text-xs font-bold">
            <Star className="w-3 h-3 fill-current" />
            Featured
          </div>
        )}

        {/* Completed overlay */}
        {isCompleted && (
          <div className="absolute inset-0 bg-[#AAFF00]/10 flex items-center justify-center">
            <div className="bg-[#AAFF00] rounded-full p-2">
              <Check className="w-6 h-6 text-black" />
            </div>
          </div>
        )}

        {/* Play button overlay */}
        {!isCompleted && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-[#AAFF00]/90 rounded-full p-3 shadow-lg shadow-[#AAFF00]/30">
              <Play className="w-7 h-7 text-black fill-black" />
            </div>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {pct > 0 && (
        <div className="h-1 bg-white/5">
          <div
            className="h-full bg-[#AAFF00] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${LEVEL_COLORS[course.level]}`}>
            {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
          </span>
          {course.sport && (
            <span className="text-xs text-white/40 font-medium">{course.sport}</span>
          )}
        </div>

        <h3 className="font-bold text-white text-sm leading-snug mb-1 line-clamp-2 group-hover:text-[#AAFF00] transition-colors">
          {course.title}
        </h3>

        {course.instructorName && (
          <p className="text-xs text-white/50 mb-2 truncate">{course.instructorName}</p>
        )}

        <p className="text-xs text-white/40 line-clamp-2 leading-relaxed mb-3">
          {course.description}
        </p>

        <div className="flex items-center justify-between text-xs text-white/40">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {course.mediaType !== "book"
              ? formatDuration(course.durationSeconds)
              : `${course.pageCount ?? "?"} pages`}
          </span>
          {pct > 0 && (
            <span className="text-[#AAFF00]/70 font-semibold">{pct}% complete</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Audio Player ─────────────────────────────────────────────────────────────

function AudioPlayer({ course }: { course: Course }) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(course.durationSeconds ?? 0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setPlaying(!playing);
  };

  const seek = (pct: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = (pct / 100) * duration;
  };

  return (
    <div className="bg-[#0F1318] border border-white/10 rounded-2xl p-6">
      {/* Visualizer placeholder */}
      <div className="flex items-center justify-center gap-1 h-20 mb-6">
        {Array.from({ length: 32 }).map((_, i) => (
          <motion.div
            key={i}
            className="w-1.5 rounded-full bg-purple-500/60"
            animate={playing ? { height: [8, Math.random() * 60 + 8, 8] } : { height: 8 }}
            transition={{ duration: 0.4 + Math.random() * 0.4, repeat: Infinity, delay: i * 0.03 }}
          />
        ))}
      </div>

      {/* Hidden audio element */}
      {course.mediaUrl && (
        <audio
          ref={audioRef}
          src={course.mediaUrl}
          onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime ?? 0)}
          onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? duration)}
          onEnded={() => setPlaying(false)}
          muted={muted}
        />
      )}

      {/* Progress bar */}
      <div
        className="h-2 bg-white/10 rounded-full mb-4 cursor-pointer"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          seek(((e.clientX - rect.left) / rect.width) * 100);
        }}
      >
        <div
          className="h-full bg-purple-500 rounded-full transition-all"
          style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-white/40 mb-4">
        <span>{formatDuration(Math.floor(currentTime))}</span>
        <span>{formatDuration(Math.floor(duration))}</span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => { if (audioRef.current) audioRef.current.currentTime = Math.max(0, currentTime - 15); }}
          className="p-2 text-white/50 hover:text-white transition-colors"
        >
          <SkipBack className="w-5 h-5" />
        </button>
        <button
          onClick={toggle}
          className="w-14 h-14 rounded-full bg-purple-500 hover:bg-purple-400 flex items-center justify-center transition-colors shadow-lg shadow-purple-500/30"
        >
          {playing ? <Pause className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white fill-white" />}
        </button>
        <button
          onClick={() => { if (audioRef.current) audioRef.current.currentTime = Math.min(duration, currentTime + 15); }}
          className="p-2 text-white/50 hover:text-white transition-colors"
        >
          <SkipForward className="w-5 h-5" />
        </button>
        <button
          onClick={() => setMuted(!muted)}
          className="p-2 text-white/50 hover:text-white transition-colors"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {!course.mediaUrl && (
        <p className="text-center text-white/30 text-sm mt-4">
          Audio stream coming soon. Check back for the full episode.
        </p>
      )}
    </div>
  );
}

// ─── Book Reader ──────────────────────────────────────────────────────────────

function BookReader({ course, onProgress }: { course: Course; onProgress: (pct: number) => void }) {
  const [scrollPct, setScrollPct] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = contentRef.current;
    if (!el) return;
    const pct = Math.round((el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100);
    setScrollPct(pct);
    onProgress(pct);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Reading progress bar */}
      <div className="h-1 bg-white/5 mb-4">
        <div
          className="h-full bg-amber-400 transition-all duration-300"
          style={{ width: `${scrollPct}%` }}
        />
      </div>
      <div className="text-xs text-white/30 text-right mb-3">{scrollPct}% read</div>

      <div
        ref={contentRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto pr-2 prose prose-invert prose-sm max-w-none
          prose-headings:text-white prose-headings:font-bold
          prose-h1:text-2xl prose-h1:text-[#AAFF00] prose-h1:border-b prose-h1:border-white/10 prose-h1:pb-4
          prose-h2:text-xl prose-h2:text-white/90 prose-h2:mt-8
          prose-h3:text-base prose-h3:text-white/80
          prose-p:text-white/70 prose-p:leading-relaxed
          prose-strong:text-white prose-strong:font-semibold
          prose-li:text-white/70
          prose-table:text-sm prose-th:text-white/80 prose-td:text-white/60
          prose-blockquote:border-[#AAFF00]/40 prose-blockquote:text-white/60
          scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent"
      >
        {course.content ? (
          <ReactMarkdown>{course.content}</ReactMarkdown>
        ) : (
          <div className="flex flex-col items-center justify-center h-40 text-white/30">
            <BookOpen className="w-12 h-12 mb-3 opacity-30" />
            <p>Full text coming soon.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Video Transcript Panel ─────────────────────────────────────────────────

function VideoTranscriptPanel({ content }: { content: string }) {
  const [activeSection, setActiveSection] = useState<"transcript" | "examples" | "cues">("transcript");

  // Parse sections from the content string (no dotAll flag for TS compatibility)
  const parts = content.split("---");
  const transcriptSection = parts[0] ?? content;

  const extractSection = (text: string, startMarker: string, endMarker?: string): string => {
    const startIdx = text.indexOf(startMarker);
    if (startIdx === -1) return "";
    const after = text.slice(startIdx + startMarker.length);
    if (!endMarker) return after.trim();
    const endIdx = after.indexOf(endMarker);
    return (endIdx === -1 ? after : after.slice(0, endIdx)).trim();
  };

  const keyConceptsText = extractSection(content, "KEY CONCEPTS", "---");
  const coneAppsText = extractSection(content, "CONE DRILL APPLICATIONS", "---");
  const coachingCuesText = extractSection(content, "COACHING CUES FROM THIS VIDEO");

  const sections = [
    { id: "transcript" as const, label: "Transcript", icon: "📝" },
    { id: "examples" as const, label: "Key Concepts & Drill Apps", icon: "🏈" },
    { id: "cues" as const, label: "Coaching Cues", icon: "🎯" },
  ];

  return (
    <div className="bg-[#0A0D12] border border-white/8 rounded-xl overflow-hidden">
      {/* Tab bar */}
      <div className="flex border-b border-white/8">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold transition-colors ${
              activeSection === s.id
                ? "text-[#AAFF00] border-b-2 border-[#AAFF00] bg-[#AAFF00]/5"
                : "text-white/40 hover:text-white/70"
            }`}
          >
            <span>{s.icon}</span>
            <span className="hidden sm:inline">{s.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="max-h-64 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {activeSection === "transcript" && (
          <div className="space-y-3">
            {transcriptSection
              .split("\n")
              .filter((l) => l.trim())
              .map((line, i) => {
                const tsMatch = line.match(/^\[(\d+:\d+)\]\s*(.*)/);
                if (tsMatch) {
                  return (
                    <div key={i} className="flex gap-3">
                      <span className="flex-shrink-0 text-[#AAFF00] text-xs font-mono font-bold mt-0.5 w-12">{tsMatch[1]}</span>
                      <p className="text-white/70 text-sm leading-relaxed">{tsMatch[2]}</p>
                    </div>
                  );
                }
                return (
                  <p key={i} className="text-white/50 text-xs italic">{line}</p>
                );
              })}
          </div>
        )}

        {activeSection === "examples" && (
          <div className="space-y-4">
            {keyConceptsText && (
              <div>
                <h4 className="text-[#AAFF00] text-xs font-bold uppercase tracking-wider mb-2">Key Concepts</h4>
                <pre className="text-white/70 text-xs leading-relaxed whitespace-pre-wrap font-sans">{keyConceptsText}</pre>
              </div>
            )}
            {coneAppsText && (
              <div>
                <h4 className="text-[#AAFF00] text-xs font-bold uppercase tracking-wider mb-2">Cone Drill Applications</h4>
                <pre className="text-white/70 text-xs leading-relaxed whitespace-pre-wrap font-sans">{coneAppsText}</pre>
              </div>
            )}
            {!keyConceptsText && !coneAppsText && (
              <p className="text-white/40 text-sm text-center py-4">No structured examples available for this course.</p>
            )}
          </div>
        )}

        {activeSection === "cues" && (
          <div>
            {coachingCuesText ? (
              <div className="space-y-2">
                {coachingCuesText
                  .split("\n")
                  .filter((l) => l.trim().startsWith("•") || l.trim().startsWith("-"))
                  .map((cue, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 bg-[#AAFF00]/5 border border-[#AAFF00]/15 rounded-lg">
                      <span className="text-[#AAFF00] text-xs mt-0.5 flex-shrink-0">▶</span>
                      <p className="text-white/80 text-xs leading-relaxed">{cue.replace(/^[•\-]\s*/, "")}</p>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-white/40 text-sm text-center py-4">No coaching cues extracted for this course.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Course Player Modal ──────────────────────────────────────────────────────

function CoursePlayerModal({
  course,
  onClose,
}: {
  course: Course;
  onClose: () => void;
}) {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const { data: progress } = trpc.courses.getCourseProgress.useQuery(
    { courseId: course.id },
    { enabled: isAuthenticated }
  );

  const updateProgress = trpc.courses.updateProgress.useMutation({
    onSuccess: () => utils.courses.getMyProgress.invalidate(),
  });

  const markComplete = () => {
    if (!isAuthenticated) return;
    updateProgress.mutate({
      courseId: course.id,
      status: "completed",
      progressPercent: 100,
    });
    toast.success("Course completed! Progress saved.");
  };

  const handleBookProgress = (pct: number) => {
    if (!isAuthenticated) return;
    updateProgress.mutate({
      courseId: course.id,
      status: pct >= 95 ? "completed" : "in_progress",
      progressPercent: pct,
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[#0A0D12] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between p-5 border-b border-white/8">
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-2 mb-1">
                <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${TYPE_COLORS[course.mediaType]}`}>
                  {TYPE_ICONS[course.mediaType]}
                  <span className="capitalize">{course.mediaType}</span>
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${LEVEL_COLORS[course.level]}`}>
                  {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white leading-snug">{course.title}</h2>
              {course.instructorName && (
                <p className="text-sm text-white/50 mt-0.5">
                  {course.instructorName}
                  {course.instructorTitle && ` — ${course.instructorTitle}`}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/8 transition-colors flex-shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
            {/* Video */}
            {course.mediaType === "video" && (
              <>
                <div className="aspect-video bg-black rounded-xl overflow-hidden flex-shrink-0">
                  {course.mediaUrl ? (
                    <iframe
                      src={course.mediaUrl}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={course.title}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white/30 gap-3">
                      <Video className="w-16 h-16 opacity-30" />
                      <p className="text-sm">Video stream coming soon</p>
                    </div>
                  )}
                </div>
                {/* Transcript & Examples panel — shown when content is available */}
                {course.content && (
                  <VideoTranscriptPanel content={course.content} />
                )}
              </>
            )}

            {/* Audio */}
            {course.mediaType === "audio" && (
              <div>
                <div className="mb-4 p-4 bg-white/3 rounded-xl border border-white/8">
                  <p className="text-sm text-white/60 leading-relaxed">{course.description}</p>
                </div>
                <AudioPlayer course={course} />
              </div>
            )}

            {/* Book */}
            {course.mediaType === "book" && (
              <div className="h-[50vh]">
                <BookReader course={course} onProgress={handleBookProgress} />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-5 border-t border-white/8">
            <div className="text-sm text-white/40">
              {course.mediaType !== "book"
                ? `Duration: ${formatDuration(course.durationSeconds)}`
                : `${course.pageCount ?? "?"} pages`}
              {course.sport && ` · ${course.sport}`}
            </div>
            <div className="flex items-center gap-3">
              {progress?.status === "completed" ? (
                <span className="flex items-center gap-1.5 text-sm text-[#AAFF00] font-semibold">
                  <Check className="w-4 h-4" />
                  Completed
                </span>
              ) : (
                <button
                  onClick={markComplete}
                  disabled={!isAuthenticated || updateProgress.isPending}
                  className="flex items-center gap-2 px-4 py-2 bg-[#AAFF00] hover:bg-[#99ee00] text-black font-bold text-sm rounded-lg transition-colors disabled:opacity-50"
                >
                  {updateProgress.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Mark Complete
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CoachesCourses() {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<MediaType>("all");
  const [level, setLevel] = useState<Level>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data: courses = [], isLoading } = trpc.courses.list.useQuery({
    mediaType: activeTab,
    level,
    search: debouncedSearch || undefined,
    limit: 50,
  });

  const { data: stats } = trpc.courses.getStats.useQuery();
  const { data: featured = [] } = trpc.courses.getFeatured.useQuery();
  const { data: myProgress = [] } = trpc.courses.getMyProgress.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const progressMap = Object.fromEntries(
    myProgress.map((p: { courseId: number; progressPercent: number; status: string }) => [
      p.courseId,
      p,
    ])
  );

  const tabs: { id: MediaType; label: string; icon: React.ReactNode; count: number }[] = [
    { id: "all", label: "All Courses", icon: <GraduationCap className="w-4 h-4" />, count: stats?.total ?? 0 },
    { id: "video", label: "Video", icon: <Video className="w-4 h-4" />, count: stats?.video ?? 0 },
    { id: "audio", label: "Audio", icon: <Headphones className="w-4 h-4" />, count: stats?.audio ?? 0 },
    { id: "book", label: "Books", icon: <BookOpen className="w-4 h-4" />, count: stats?.book ?? 0 },
  ];

  const levels: { id: Level; label: string }[] = [
    { id: "all", label: "All Levels" },
    { id: "beginner", label: "Beginner" },
    { id: "intermediate", label: "Intermediate" },
    { id: "advanced", label: "Advanced" },
    { id: "elite", label: "Elite" },
  ];

  const completedCount = myProgress.filter((p: { status: string }) => p.status === "completed").length;
  const inProgressCount = myProgress.filter((p: { status: string }) => p.status === "in_progress").length;

  return (
    <div className="min-h-screen bg-[#0A0D12] text-white">
      {/* ── Hero Banner ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0d1117] via-[#0A0D12] to-[#0d1117] border-b border-white/8">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: "linear-gradient(rgba(170,255,0,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(170,255,0,0.3) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-6 py-12">
          {/* Back button */}
          <a
            href="/simulator"
            className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white/80 mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Simulator
          </a>

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#AAFF00]/10 border border-[#AAFF00]/20 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-[#AAFF00]" />
                </div>
                <span className="text-xs font-bold tracking-widest text-[#AAFF00]/70 uppercase">
                  Coaches Academy
                </span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-white mb-3">
                COACHES <span className="text-[#AAFF00]">COURSES</span>
              </h1>
              <p className="text-white/50 text-base max-w-xl leading-relaxed">
                192 real coaching videos from Nick Saban, Bill Belichick, Urban Meyer, Kyle Shanahan, John Harbaugh, Sean Payton, Bill Walsh, Gregg Popovich, Steve Kerr, and 30+ more elite coaches.
                Offense, defense, leadership, film study, recruiting, game planning, and position-specific coaching clinics.
              </p>
            </div>

            {/* Stats */}
            {isAuthenticated && (
              <div className="flex gap-4 flex-shrink-0">
                <div className="bg-[#0F1318] border border-white/8 rounded-xl px-5 py-4 text-center min-w-[90px]">
                  <div className="text-2xl font-black text-[#AAFF00]">{completedCount}</div>
                  <div className="text-xs text-white/40 mt-0.5">Completed</div>
                </div>
                <div className="bg-[#0F1318] border border-white/8 rounded-xl px-5 py-4 text-center min-w-[90px]">
                  <div className="text-2xl font-black text-blue-400">{inProgressCount}</div>
                  <div className="text-xs text-white/40 mt-0.5">In Progress</div>
                </div>
                <div className="bg-[#0F1318] border border-white/8 rounded-xl px-5 py-4 text-center min-w-[90px]">
                  <div className="text-2xl font-black text-white">{stats?.total ?? 0}</div>
                  <div className="text-xs text-white/40 mt-0.5">Total</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* ── Featured Courses ── */}
        {featured.length > 0 && activeTab === "all" && !debouncedSearch && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-4 h-4 text-[#AAFF00] fill-[#AAFF00]" />
              <h2 className="text-sm font-bold tracking-widest text-white/60 uppercase">Featured</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featured.slice(0, 3).map((course: Course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  progress={progressMap[course.id]}
                  onOpen={setSelectedCourse}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Filters ── */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          {/* Tab pills */}
          <div className="flex items-center gap-1 bg-[#0F1318] border border-white/8 rounded-xl p-1 flex-shrink-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === tab.id
                    ? "bg-[#AAFF00] text-black"
                    : "text-white/50 hover:text-white hover:bg-white/5"
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
                {tab.count > 0 && (
                  <span className={`text-xs rounded-full px-1.5 py-0.5 ${activeTab === tab.id ? "bg-black/20 text-black" : "bg-white/10 text-white/50"}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search courses, instructors, topics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0F1318] border border-white/8 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#AAFF00]/40 transition-colors"
            />
          </div>

          {/* Level filter */}
          <div className="flex items-center gap-1 bg-[#0F1318] border border-white/8 rounded-xl p-1 flex-shrink-0">
            <Filter className="w-4 h-4 text-white/30 ml-2" />
            {levels.map((l) => (
              <button
                key={l.id}
                onClick={() => setLevel(l.id)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                  level === l.id
                    ? "bg-white/15 text-white"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Course Grid ── */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-[#AAFF00] animate-spin" />
          </div>
        ) : courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-white/30">
            <GraduationCap className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg font-semibold mb-1">No courses found</p>
            <p className="text-sm">Try adjusting your filters or search term.</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-white/40">
                {courses.length} course{courses.length !== 1 ? "s" : ""}
                {activeTab !== "all" && ` · ${activeTab}`}
                {level !== "all" && ` · ${level}`}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {courses.map((course: Course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  progress={progressMap[course.id]}
                  onOpen={setSelectedCourse}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Course Player Modal ── */}
      {selectedCourse && (
        <CoursePlayerModal
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
        />
      )}
    </div>
  );
}
