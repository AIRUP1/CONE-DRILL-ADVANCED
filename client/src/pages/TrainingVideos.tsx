import { useState } from "react";
import { Play, Clock, Star, ExternalLink, Search, Filter, ChevronRight, BookOpen, Zap, Activity, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { REFERENCE_VIDEOS, youtubeSearchUrl, youtubeWatchUrl } from "@shared/referenceLibrary";

// ─── Curated Training Video Data ─────────────────────────────────────────────

type VideoEntry = {
  id: string;
  title: string;
  channel: string;
  duration: string;
  sport: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Elite";
  tags: string[];
  description: string;
  /** null = no verified video yet; UI offers a YouTube search instead of embedding a wrong video */
  youtubeId: string | null;
  startS?: number;
  /** how far the link has been checked (see shared/referenceLibrary.ts) */
  verified?: "channel-confirmed" | "search-result";
  exrxRef?: string;
};

const VIDEOS: VideoEntry[] = [
  // ── Running Form ──────────────────────────────────────────────────────────
  {
    id: "r1",
    title: "Sprint Mechanics: Acceleration Phase Breakdown",
    channel: "ALTIS",
    duration: "12:34",
    sport: "Running",
    category: "Sprint Mechanics",
    level: "Advanced",
    tags: ["acceleration", "drive phase", "block start", "biomechanics"],
    description: "Deep dive into the acceleration phase of sprinting — drive angle, ground contact time, and stride frequency from world-class sprint coaches.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  {
    id: "r2",
    title: "Proper Running Form: Head to Toe Technique Guide",
    channel: "Runner's World",
    duration: "8:15",
    sport: "Running",
    category: "Form & Technique",
    level: "Beginner",
    tags: ["posture", "arm drive", "cadence", "foot strike"],
    description: "Complete running form checklist covering head position, shoulder relaxation, arm swing, core engagement, hip extension, and foot strike patterns.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Running",
  },
  {
    id: "r3",
    title: "Foot Strike Patterns: Heel vs Midfoot vs Forefoot",
    channel: "USATF",
    duration: "10:22",
    sport: "Running",
    category: "Foot Strike",
    level: "Intermediate",
    tags: ["heel strike", "midfoot", "forefoot", "injury prevention"],
    description: "Scientific comparison of heel, midfoot, and forefoot striking — loading rates, ground reaction forces, and injury implications for each pattern.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  {
    id: "r4",
    title: "Hip Drive & Extension for Maximum Speed",
    channel: "ALTIS",
    duration: "15:08",
    sport: "Running",
    category: "Sprint Mechanics",
    level: "Elite",
    tags: ["hip extension", "glute activation", "stride length", "power"],
    description: "How elite sprinters generate propulsive force through hip extension — gluteus maximus activation timing, hip flexor mobility, and stride length optimization.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  {
    id: "r5",
    title: "Running Cadence: Why 180 Steps Per Minute Matters",
    channel: "Runner's World",
    duration: "7:45",
    sport: "Running",
    category: "Cadence & Rhythm",
    level: "Beginner",
    tags: ["cadence", "step rate", "efficiency", "overstriding"],
    description: "The science behind optimal running cadence — how increasing step rate reduces impact forces, prevents overstriding, and improves running economy.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Running",
  },
  {
    id: "r6",
    title: "Arm Drive Mechanics for Sprinters",
    channel: "USATF",
    duration: "9:30",
    sport: "Running",
    category: "Form & Technique",
    level: "Intermediate",
    tags: ["arm swing", "shoulder mechanics", "counter-rotation", "speed"],
    description: "How proper arm mechanics drive leg turnover — elbow angle, hand position, shoulder relaxation, and the role of arm swing in maintaining balance.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  // ── Catching / Receiving ─────────────────────────────────────────────────
  {
    id: "c1",
    title: "Wide Receiver Hand Positioning: High, Mid & Low Catches",
    channel: "NFL Films",
    duration: "11:20",
    sport: "Catching",
    category: "Hand Positioning",
    level: "Intermediate",
    tags: ["hand position", "thumbs together", "pinkies together", "catch radius"],
    description: "NFL-level breakdown of hand positioning for every catch type — diamond hands for high balls, thumbs together above the waist, pinkies together below.",
    youtubeId: null,
  },
  {
    id: "c2",
    title: "Eye Tracking & Ball Focus for Receivers",
    channel: "Overtime",
    duration: "8:55",
    sport: "Catching",
    category: "Vision & Focus",
    level: "Beginner",
    tags: ["eye tracking", "ball focus", "concentration", "drops"],
    description: "How elite receivers track the ball from release to hands — eye discipline, looking the ball in, and eliminating early body turns that cause drops.",
    youtubeId: null,
  },
  {
    id: "c3",
    title: "Contested Catch Mechanics: Body Control & Positioning",
    channel: "NFL Films",
    duration: "13:40",
    sport: "Catching",
    category: "Contested Catches",
    level: "Advanced",
    tags: ["body positioning", "jump ball", "back shoulder", "contested"],
    description: "Advanced techniques for winning contested catches — body positioning against press coverage, high-pointing the football, and back-shoulder fade mechanics.",
    youtubeId: null,
  },
  {
    id: "c4",
    title: "Soft Hands: Absorption Mechanics for Receivers",
    channel: "Dude Perfect",
    duration: "6:15",
    sport: "Catching",
    category: "Absorption",
    level: "Beginner",
    tags: ["soft hands", "absorption", "stiff hands", "drops"],
    description: "The physics of catching — how to absorb ball velocity with soft hands, common stiff-hand errors, and drills to develop elite hand-eye coordination.",
    youtubeId: null,
  },
  {
    id: "c5",
    title: "Route Running & Catching: Full Receiver Mechanics",
    channel: "NFL Films",
    duration: "18:25",
    sport: "Catching",
    category: "Route Running",
    level: "Elite",
    tags: ["route running", "separation", "catch point", "YAC"],
    description: "Complete wide receiver mechanics — stem routes, break points, separation techniques, catching at the catch point, and yards-after-catch positioning.",
    youtubeId: null,
  },
  // ── Cone Drills / Agility ────────────────────────────────────────────────
  {
    id: "a1",
    title: "5-10-5 Pro Agility Drill: Perfect Technique",
    channel: "STACK Media",
    duration: "5:30",
    sport: "Cone Drills",
    category: "Pro Agility",
    level: "Intermediate",
    tags: ["5-10-5", "change of direction", "first step", "NFL combine"],
    description: "Step-by-step technique breakdown for the 5-10-5 shuttle — starting stance, first-step explosion, plant mechanics, and turnaround technique.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  {
    id: "a2",
    title: "T-Drill Agility: Footwork & Cutting Mechanics",
    channel: "STACK Media",
    duration: "7:10",
    sport: "Cone Drills",
    category: "T-Drill",
    level: "Intermediate",
    tags: ["T-drill", "lateral shuffle", "backpedal", "agility"],
    description: "Complete T-Drill breakdown — forward sprint, lateral shuffle technique, backpedal mechanics, and how to minimize time at each cone touch.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  {
    id: "a3",
    title: "3-Cone L-Drill: NFL Combine Technique Guide",
    channel: "NFL",
    duration: "9:45",
    sport: "Cone Drills",
    category: "L-Drill",
    level: "Advanced",
    tags: ["L-drill", "3-cone", "hip turn", "NFL combine"],
    description: "The L-Drill is one of the most technical combine drills — this breakdown covers the approach angle, hip turn at the second cone, and the figure-8 loop.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  {
    id: "a4",
    title: "Illinois Agility Test: Technique & Norms",
    channel: "STACK Media",
    duration: "6:20",
    sport: "Cone Drills",
    category: "Illinois Agility",
    level: "Beginner",
    tags: ["Illinois agility", "slalom", "change of direction", "fitness test"],
    description: "How to correctly perform the Illinois Agility Test — course layout, slalom technique, and performance norms by age and sport level.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  {
    id: "a5",
    title: "Box Drill: Four-Cone Agility for Multi-Directional Speed",
    channel: "NBA",
    duration: "8:00",
    sport: "Cone Drills",
    category: "Box Drill",
    level: "Advanced",
    tags: ["box drill", "multi-directional", "basketball", "lateral"],
    description: "The box drill develops multi-directional speed — forward, lateral, backward, and diagonal movement patterns used in basketball and soccer conditioning.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  // ── Strength & Power ─────────────────────────────────────────────────────
  {
    id: "s1",
    title: "Hip Hinge Pattern: Foundation of Athletic Power",
    channel: "Barbell Medicine",
    duration: "14:00",
    sport: "Strength",
    category: "Hip Hinge",
    level: "Beginner",
    tags: ["hip hinge", "deadlift", "posterior chain", "athletic power"],
    description: "The hip hinge is the foundation of all athletic power production — how to teach the pattern, common faults, and progressions from Romanian deadlift to full deadlift.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Kinesiology/Deadlift",
  },
  {
    id: "s2",
    title: "Power Clean for Athletes: Full Technique Breakdown",
    channel: "USAW",
    duration: "16:30",
    sport: "Strength",
    category: "Olympic Lifts",
    level: "Advanced",
    tags: ["power clean", "triple extension", "explosive power", "Olympic"],
    description: "The power clean is the king of athletic power development — first pull mechanics, the transition, second pull explosion, and catch position for athletes.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Kinesiology",
  },
  {
    id: "s3",
    title: "Squat Mechanics for Athletic Performance",
    channel: "Barbell Medicine",
    duration: "12:15",
    sport: "Strength",
    category: "Squat",
    level: "Intermediate",
    tags: ["squat", "knee tracking", "depth", "athletic squat"],
    description: "Squat mechanics for athletes — stance width, knee tracking, depth requirements, bar position, and how squat strength transfers to sport performance.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Kinesiology/Squats",
  },
  {
    id: "s4",
    title: "Plyometrics: Box Jumps, Depth Jumps & Reactive Strength",
    channel: "NSCA",
    duration: "11:50",
    sport: "Strength",
    category: "Plyometrics",
    level: "Intermediate",
    tags: ["plyometrics", "box jump", "depth jump", "reactive strength"],
    description: "Plyometric training for explosive power — box jump mechanics, depth jump technique, reactive strength index, and progressive plyometric programming.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Sprint",
  },
  // ── Flexibility & Mobility ───────────────────────────────────────────────
  {
    id: "f1",
    title: "Hip Flexor Mobility for Runners & Athletes",
    channel: "Mobility WOD",
    duration: "10:00",
    sport: "Flexibility",
    category: "Hip Mobility",
    level: "Beginner",
    tags: ["hip flexor", "psoas", "mobility", "running performance"],
    description: "Tight hip flexors limit stride length and cause anterior pelvic tilt — this routine addresses psoas, iliacus, and rectus femoris for improved running mechanics.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Kinesiology/Inflexibilities",
  },
  {
    id: "f2",
    title: "Ankle Dorsiflexion: The Hidden Key to Athletic Performance",
    channel: "Mobility WOD",
    duration: "8:40",
    sport: "Flexibility",
    category: "Ankle Mobility",
    level: "Intermediate",
    tags: ["ankle dorsiflexion", "squat depth", "running", "mobility"],
    description: "Limited ankle dorsiflexion affects squat depth, running mechanics, and agility — assessment, causes, and a complete mobilization protocol.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Kinesiology/Inflexibilities",
  },
  {
    id: "f3",
    title: "Dynamic Warm-Up Protocol for Athletes",
    channel: "NSCA",
    duration: "9:20",
    sport: "Flexibility",
    category: "Warm-Up",
    level: "Beginner",
    tags: ["dynamic warm-up", "activation", "injury prevention", "performance"],
    description: "Evidence-based dynamic warm-up sequence — leg swings, hip circles, walking lunges, high knees, and sport-specific activation drills for optimal performance.",
    youtubeId: null,
    exrxRef: "https://exrx.net/Sports/Warmup",
  },
];

// ─── Sport Filter Config ──────────────────────────────────────────────────────

const SPORTS = [
  { id: "All", label: "All Sports", icon: Activity, color: "text-orange-400" },
  { id: "Running", label: "Running", icon: Zap, color: "text-blue-400" },
  { id: "Catching", label: "Catching", icon: Target, color: "text-green-400" },
  { id: "Cone Drills", label: "Cone Drills", icon: Activity, color: "text-purple-400" },
  { id: "Sprint Reference", label: "Sprint (Bolt/Greene)", icon: Zap, color: "text-yellow-400" },
  { id: "NFL Combine", label: "NFL Combine", icon: Target, color: "text-amber-400" },
  { id: "Strength", label: "Strength", icon: Zap, color: "text-red-400" },
  { id: "Flexibility", label: "Flexibility", icon: Activity, color: "text-teal-400" },
];

// Verified reference footage (elite sprinters + NFL Combine) from the shared library.
const REFERENCE_ENTRIES: VideoEntry[] = REFERENCE_VIDEOS.map((v) => ({
  id: `ref-${v.id}`,
  title: v.title,
  channel: v.channel ?? (v.verified === "search-result" ? "Channel not verified" : "Unknown"),
  duration: "—",
  sport: v.group === "sprint" ? "Sprint Reference" : "NFL Combine",
  category: v.group === "sprint" ? "Elite Race Film" : "Combine Drill",
  level: "Elite",
  tags: [v.athlete ?? "technique", v.group, ...(v.broadcastPan ? ["broadcast-pan"] : [])].map((t) => t.toLowerCase()),
  description: v.note,
  youtubeId: v.youtubeId,
  startS: v.startS,
  verified: v.verified,
}));
VIDEOS.push(...REFERENCE_ENTRIES);

const LEVEL_COLORS: Record<string, string> = {
  Beginner: "bg-green-500/20 text-green-400 border-green-500/30",
  Intermediate: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  Advanced: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  Elite: "bg-red-500/20 text-red-400 border-red-500/30",
};

// ─── VideoCard Component ──────────────────────────────────────────────────────

function VideoCard({ video, onPlay }: { video: VideoEntry; onPlay: (v: VideoEntry) => void }) {
  return (
    <div
      className="group bg-[#0d1117] border border-white/10 rounded-xl overflow-hidden hover:border-orange-500/40 transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,107,0,0.1)] cursor-pointer"
      onClick={() => onPlay(video)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-gradient-to-br from-[#1a1f2e] to-[#0d1117] flex items-center justify-center overflow-hidden">
        {video.youtubeId && <img
          src={`https://img.youtube.com/vi/${video.youtubeId}/mqdefault.jpg`}
          alt={video.title}
          className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-orange-500/90 flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,107,0,0.5)]">
            <Play className="w-6 h-6 text-white ml-1" fill="white" />
          </div>
        </div>
        {/* Duration badge */}
        <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-0.5 rounded font-mono">
          {video.youtubeId ? video.duration : "Search"}
        </div>
        {/* Sport badge */}
        <div className="absolute top-2 left-2">
          <Badge className="bg-orange-500/80 text-white border-0 text-xs">{video.sport}</Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-white font-semibold text-sm leading-snug group-hover:text-orange-400 transition-colors line-clamp-2">
            {video.title}
          </h3>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-gray-400 text-xs">{video.youtubeId ? video.channel : "Suggested topic"}{video.verified === "search-result" ? " · unverified channel" : ""}</span>
          <span className="text-gray-600 text-xs">•</span>
          <span className="text-gray-400 text-xs">{video.category}</span>
        </div>

        <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2">{video.description}</p>

        <div className="flex items-center justify-between">
          <Badge className={`text-xs border ${LEVEL_COLORS[video.level]}`}>{video.level}</Badge>
          {video.exrxRef && (
            <a
              href={video.exrxRef}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              <BookOpen className="w-3 h-3" />
              ExRx
            </a>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-3">
          {video.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-xs bg-white/5 text-gray-400 px-2 py-0.5 rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Video Modal ──────────────────────────────────────────────────────────────

function VideoModal({ video, onClose }: { video: VideoEntry; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-[#0d1117] border border-white/10 rounded-2xl overflow-hidden w-full max-w-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* YouTube embed */}
        <div className="aspect-video bg-black">
          {video.youtubeId ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0${video.startS ? `&start=${video.startS}` : ""}`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-center p-6">
              <p className="text-gray-300 text-sm max-w-md">
                No verified video is linked for this topic yet. Search YouTube for this technique instead.
              </p>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-white font-bold text-lg mb-1">{video.title}</h2>
              <div className="flex items-center gap-3 text-sm text-gray-400 mb-3">
                <span>{video.channel}</span>
                <span>•</span>
                <span>{video.category}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{video.duration}</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">{video.description}</p>
            </div>
            <Badge className={`text-xs border shrink-0 ${LEVEL_COLORS[video.level]}`}>{video.level}</Badge>
          </div>

          <div className="flex items-center gap-3 mt-4">
            {video.exrxRef && (
              <a
                href={video.exrxRef}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors border border-blue-500/30 px-3 py-1.5 rounded-lg"
              >
                <BookOpen className="w-4 h-4" />
                ExRx Reference
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <a
              href={video.youtubeId ? youtubeWatchUrl({ youtubeId: video.youtubeId, startS: video.startS }) : youtubeSearchUrl(video.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-orange-400 hover:text-orange-300 transition-colors border border-orange-500/30 px-3 py-1.5 rounded-lg"
            >
              <Play className="w-4 h-4" />
              {video.youtubeId ? "Watch on YouTube" : "Search on YouTube"}
              <ExternalLink className="w-3 h-3" />
            </a>
            <button onClick={onClose} className="ml-auto text-gray-400 hover:text-white text-sm px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/20 transition-colors">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function TrainingVideos() {
  const [activeSport, setActiveSport] = useState("All");
  const [search, setSearch] = useState("");
  const [activeLevel, setActiveLevel] = useState("All");
  const [playingVideo, setPlayingVideo] = useState<VideoEntry | null>(null);

  const filtered = VIDEOS.filter((v) => {
    const matchesSport = activeSport === "All" || v.sport === activeSport;
    const matchesLevel = activeLevel === "All" || v.level === activeLevel;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q) ||
      v.tags.some((t) => t.includes(q)) ||
      v.category.toLowerCase().includes(q);
    return matchesSport && matchesLevel && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#060a0f] text-white">
      {/* Header */}
      <div className="relative border-b border-white/5 bg-gradient-to-b from-[#0d1117] to-[#060a0f]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,107,0,0.08),transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-center gap-2 text-orange-400 text-sm font-medium mb-4">
            <Play className="w-4 h-4" />
            <span>TRAINING LIBRARY</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.05em" }}>
            ALL-SPORTS <span className="text-orange-500">TRAINING VIDEOS</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl">
            Curated biomechanics training library covering running form, catching mechanics, cone drills, strength, and flexibility — with ExRx references for each discipline.
          </p>

          {/* Stats */}
          <div className="flex flex-wrap gap-6 mt-6">
            {[
              { label: "Total Videos", value: VIDEOS.length.toString() },
              { label: "Sport Disciplines", value: "5" },
              { label: "ExRx References", value: VIDEOS.filter(v => v.exrxRef).length.toString() },
              { label: "Skill Levels", value: "4" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-black text-orange-400">{stat.value}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos, techniques, tags..."
              className="pl-9 bg-[#0d1117] border-white/10 text-white placeholder:text-gray-600 focus:border-orange-500/50"
            />
          </div>

          {/* Level filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500 shrink-0" />
            {["All", "Beginner", "Intermediate", "Advanced", "Elite"].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setActiveLevel(lvl)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  activeLevel === lvl
                    ? "bg-orange-500/20 border-orange-500/50 text-orange-400"
                    : "border-white/10 text-gray-400 hover:border-white/20 hover:text-white"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Sport Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {SPORTS.map((sport) => {
            const Icon = sport.icon;
            const count = sport.id === "All" ? VIDEOS.length : VIDEOS.filter((v) => v.sport === sport.id).length;
            return (
              <button
                key={sport.id}
                onClick={() => setActiveSport(sport.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                  activeSport === sport.id
                    ? "bg-orange-500/20 border-orange-500/50 text-orange-400 shadow-[0_0_12px_rgba(255,107,0,0.15)]"
                    : "bg-[#0d1117] border-white/10 text-gray-400 hover:border-white/20 hover:text-white"
                }`}
              >
                <Icon className={`w-4 h-4 ${activeSport === sport.id ? "text-orange-400" : sport.color}`} />
                {sport.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeSport === sport.id ? "bg-orange-500/30 text-orange-300" : "bg-white/5 text-gray-500"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-500 text-sm">
            Showing <span className="text-white font-semibold">{filtered.length}</span> videos
            {activeSport !== "All" && <span> in <span className="text-orange-400">{activeSport}</span></span>}
          </p>
          <a
            href="https://exrx.net/Sports"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Browse ExRx Sports Conditioning
            <ChevronRight className="w-3 h-3" />
          </a>
        </div>

        {/* Video Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Play className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="text-lg">No videos match your filters.</p>
            <Button variant="ghost" className="mt-4 text-orange-400" onClick={() => { setSearch(""); setActiveSport("All"); setActiveLevel("All"); }}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((video) => (
              <VideoCard key={video.id} video={video} onPlay={setPlayingVideo} />
            ))}
          </div>
        )}
      </div>

      {/* Video Modal */}
      {playingVideo && <VideoModal video={playingVideo} onClose={() => setPlayingVideo(null)} />}
    </div>
  );
}
