import { useState, useRef } from "react";
import {
  Search, BookOpen, ExternalLink, Zap, Brain, Activity, ChevronRight,
  Loader2, Filter, Star, Clock, Tag, Database, GraduationCap, Dumbbell,
  FileText, Globe, BarChart2, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

// ─── Static Knowledge Base ────────────────────────────────────────────────────

type Resource = {
  id: string;
  title: string;
  source: string;
  sourceType: "exrx" | "pubmed" | "journal" | "nsca" | "acsm" | "youtube" | "textbook";
  url: string;
  tags: string[];
  summary: string;
  sport?: string;
  year?: number;
  featured?: boolean;
};

const RESOURCES: Resource[] = [
  // ExRx
  {
    id: "exrx-run-1", title: "Running Exercise Directory", source: "ExRx.net", sourceType: "exrx",
    url: "https://exrx.net/Lists/ExList/RunList", tags: ["running", "exercise", "form"],
    summary: "Comprehensive directory of running-specific exercises with instructions, muscles used, and technique cues.",
    sport: "Running", featured: true
  },
  {
    id: "exrx-sprint-1", title: "Sprint & Speed Conditioning", source: "ExRx.net", sourceType: "exrx",
    url: "https://exrx.net/Sports/Sprint", tags: ["sprint", "speed", "conditioning", "agility"],
    summary: "Sport-specific conditioning programs for sprinters including strength, power, and speed development.",
    sport: "Running"
  },
  {
    id: "exrx-agility-1", title: "Agility & Quickness Training", source: "ExRx.net", sourceType: "exrx",
    url: "https://exrx.net/Sports/Football", tags: ["agility", "quickness", "football", "cone drills"],
    summary: "Football-specific agility training protocols including cone drills, change-of-direction mechanics, and reaction training.",
    sport: "Cone Drills"
  },
  {
    id: "exrx-plyometric-1", title: "Plyometric Exercise Guide", source: "ExRx.net", sourceType: "exrx",
    url: "https://exrx.net/Lists/ExList/PlyoList", tags: ["plyometrics", "power", "jump", "explosive"],
    summary: "Complete plyometric exercise library covering jumps, bounds, hops, and throws for explosive power development.",
    sport: "Running", featured: true
  },
  {
    id: "exrx-stretch-1", title: "Stretching & Flexibility", source: "ExRx.net", sourceType: "exrx",
    url: "https://exrx.net/Lists/ExList/StretchList", tags: ["flexibility", "mobility", "stretching", "recovery"],
    summary: "Comprehensive stretching library targeting all major muscle groups relevant to athletic performance.",
  },
  {
    id: "exrx-muscle-1", title: "Muscle & Kinesiology Reference", source: "ExRx.net", sourceType: "exrx",
    url: "https://exrx.net/Kinesiology", tags: ["kinesiology", "anatomy", "muscles", "biomechanics"],
    summary: "Detailed kinesiology reference covering muscle function, joint mechanics, and movement analysis fundamentals.",
    featured: true
  },
  {
    id: "exrx-testing-1", title: "Fitness Testing & Norms", source: "ExRx.net", sourceType: "exrx",
    url: "https://exrx.net/Testing", tags: ["testing", "norms", "performance", "assessment"],
    summary: "Athletic fitness testing protocols with normative data for strength, speed, power, and endurance assessments.",
  },
  {
    id: "exrx-weight-1", title: "Weight Training Exercises", source: "ExRx.net", sourceType: "exrx",
    url: "https://exrx.net/Lists/ExList/WtList", tags: ["strength", "weight training", "resistance", "power"],
    summary: "Full weight training exercise database with proper form instructions, muscle activation, and sport-specific applications.",
  },
  // PubMed / Academic
  {
    id: "pm-run-biomech", title: "Biomechanical Analysis of Running Economy", source: "PubMed / J Biomech", sourceType: "pubmed",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=running+biomechanics+economy", tags: ["running economy", "biomechanics", "research", "kinematics"],
    summary: "Peer-reviewed research on running economy, stride mechanics, and the relationship between kinematics and performance.",
    sport: "Running", year: 2023
  },
  {
    id: "pm-pose-estimation", title: "Deep Learning Pose Estimation in Sports", source: "PubMed / Sports Med", sourceType: "pubmed",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=pose+estimation+sports+biomechanics+deep+learning", tags: ["pose estimation", "AI", "deep learning", "YOLO", "MediaPipe"],
    summary: "Systematic review of AI-based pose estimation methods applied to sports biomechanics analysis, including YOLO and MediaPipe.",
    year: 2024, featured: true
  },
  {
    id: "pm-symmetry", title: "Bilateral Asymmetry in Athletic Performance", source: "PubMed / J Strength Cond Res", sourceType: "pubmed",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=bilateral+asymmetry+athletic+performance+injury", tags: ["symmetry", "bilateral", "asymmetry", "injury prevention"],
    summary: "Research on bilateral movement asymmetries, their relationship to injury risk, and corrective training interventions.",
    year: 2023
  },
  {
    id: "pm-sprint-mech", title: "Sprint Mechanics and Ground Reaction Forces", source: "PubMed / Int J Sports Physiol", sourceType: "pubmed",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=sprint+mechanics+ground+reaction+force+biomechanics", tags: ["sprint", "ground reaction force", "mechanics", "acceleration"],
    summary: "Analysis of sprint mechanics, ground contact times, and force production patterns in elite vs. recreational sprinters.",
    sport: "Running", year: 2022
  },
  {
    id: "pm-catching", title: "Upper Extremity Biomechanics in Catching Tasks", source: "PubMed / Am J Sports Med", sourceType: "pubmed",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=catching+biomechanics+upper+extremity+kinematics", tags: ["catching", "upper extremity", "shoulder", "wrist", "kinematics"],
    summary: "Kinematic and kinetic analysis of catching mechanics in ball sports, focusing on hand positioning and absorption strategies.",
    sport: "Catching", year: 2023
  },
  // NSCA
  {
    id: "nsca-speed-1", title: "Speed & Agility Training Guidelines", source: "NSCA", sourceType: "nsca",
    url: "https://www.nsca.com/education/articles/nsca-coach/speed-and-agility-training/", tags: ["speed", "agility", "NSCA", "training guidelines"],
    summary: "NSCA evidence-based guidelines for speed and agility training, including cone drill programming and periodization.",
    sport: "Cone Drills", featured: true
  },
  {
    id: "nsca-strength-1", title: "Essentials of Strength Training & Conditioning", source: "NSCA", sourceType: "nsca",
    url: "https://www.nsca.com/education/books/essentials-of-strength-training-and-conditioning-4th-edition/", tags: ["strength", "conditioning", "NSCA", "textbook"],
    summary: "The definitive NSCA reference covering exercise physiology, biomechanics, program design, and testing protocols.",
    year: 2016
  },
  // ACSM
  {
    id: "acsm-guidelines", title: "ACSM Exercise Testing & Prescription Guidelines", source: "ACSM", sourceType: "acsm",
    url: "https://www.acsm.org/education-resources/books/acsms-guidelines-for-exercise-testing-and-prescription", tags: ["exercise testing", "prescription", "ACSM", "guidelines"],
    summary: "American College of Sports Medicine guidelines for exercise testing, prescription, and performance assessment.",
    year: 2022
  },
  // BASH Model
  {
    id: "bash-model", title: "BASH: Biomechanical Animated Skinned Human Model", source: "FAU / mad-lab", sourceType: "journal",
    url: "https://github.com/mad-lab-fau/BASH-Model", tags: ["BASH", "biomechanics", "musculoskeletal", "simulation", "FAU"],
    summary: "The open-source BASH model from FAU's mad-lab that powers this app's biomechanical analysis — full musculoskeletal simulation with muscle activation visualization.",
    featured: true, year: 2024
  },
];

const SOURCE_ICONS: Record<string, React.ReactNode> = {
  exrx: <Globe className="w-3.5 h-3.5" />,
  pubmed: <FileText className="w-3.5 h-3.5" />,
  journal: <BookOpen className="w-3.5 h-3.5" />,
  nsca: <GraduationCap className="w-3.5 h-3.5" />,
  acsm: <GraduationCap className="w-3.5 h-3.5" />,
  youtube: <Activity className="w-3.5 h-3.5" />,
  textbook: <BookOpen className="w-3.5 h-3.5" />,
};

const SOURCE_COLORS: Record<string, string> = {
  exrx: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  pubmed: "bg-green-500/20 text-green-400 border-green-500/30",
  journal: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  nsca: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  acsm: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  youtube: "bg-red-500/20 text-red-400 border-red-500/30",
  textbook: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
};

// ─── AI Search Result ─────────────────────────────────────────────────────────

type AISearchResult = {
  summary: string;
  keyFindings: string[];
  recommendedExercises: string[];
  jointAngles: Array<{ joint: string; optimal: string; note: string }>;
  relatedTopics: string[];
};

// ─── Resource Card ────────────────────────────────────────────────────────────

function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block bg-[#0d1117] border border-white/8 hover:border-orange-500/30 rounded-xl p-4 transition-all duration-200 hover:shadow-[0_0_20px_rgba(255,107,0,0.06)]"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {resource.featured && (
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 shrink-0" />
            )}
            <h3 className="text-white text-sm font-semibold group-hover:text-orange-400 transition-colors line-clamp-2">
              {resource.title}
            </h3>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={`text-xs border ${SOURCE_COLORS[resource.sourceType]} flex items-center gap-1`}>
              {SOURCE_ICONS[resource.sourceType]}
              {resource.source}
            </Badge>
            {resource.year && (
              <span className="text-gray-500 text-xs flex items-center gap-1">
                <Clock className="w-3 h-3" />{resource.year}
              </span>
            )}
            {resource.sport && (
              <Badge className="bg-white/5 text-gray-400 border-white/10 text-xs">{resource.sport}</Badge>
            )}
          </div>
        </div>
        <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-orange-400 transition-colors shrink-0 mt-0.5" />
      </div>
      <p className="text-gray-400 text-xs leading-relaxed mb-3 line-clamp-2">{resource.summary}</p>
      <div className="flex flex-wrap gap-1">
        {resource.tags.slice(0, 4).map((tag) => (
          <span key={tag} className="text-gray-600 text-xs bg-white/3 px-2 py-0.5 rounded-full">
            #{tag}
          </span>
        ))}
      </div>
    </a>
  );
}

// ─── AI Answer Panel ──────────────────────────────────────────────────────────

function AIAnswerPanel({ query, result }: { query: string; result: AISearchResult }) {
  return (
    <div className="bg-gradient-to-b from-orange-500/10 to-orange-500/3 border border-orange-500/20 rounded-2xl p-6 mb-8">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center">
          <Brain className="w-4 h-4 text-orange-400" />
        </div>
        <div>
          <p className="text-white text-sm font-semibold">AI Biomechanics Analysis</p>
          <p className="text-gray-500 text-xs">Query: "{query}"</p>
        </div>
      </div>

      <p className="text-gray-300 text-sm leading-relaxed mb-5">{result.summary}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {result.keyFindings.length > 0 && (
          <div className="bg-white/3 rounded-xl p-4">
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-orange-400" />Key Findings
            </h4>
            <ul className="space-y-1.5">
              {result.keyFindings.map((f, i) => (
                <li key={i} className="text-gray-400 text-xs leading-relaxed flex items-start gap-1.5">
                  <span className="text-orange-400 mt-0.5">•</span>{f}
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.recommendedExercises.length > 0 && (
          <div className="bg-white/3 rounded-xl p-4">
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Dumbbell className="w-3.5 h-3.5 text-blue-400" />Recommended Exercises
            </h4>
            <ul className="space-y-1.5">
              {result.recommendedExercises.map((e, i) => (
                <li key={i} className="text-gray-400 text-xs leading-relaxed flex items-start gap-1.5">
                  <span className="text-blue-400 mt-0.5">•</span>{e}
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.jointAngles.length > 0 && (
          <div className="bg-white/3 rounded-xl p-4">
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <BarChart2 className="w-3.5 h-3.5 text-green-400" />Optimal Joint Angles
            </h4>
            <div className="space-y-2">
              {result.jointAngles.map((j, i) => (
                <div key={i} className="flex items-start justify-between gap-2">
                  <span className="text-gray-400 text-xs">{j.joint}</span>
                  <div className="text-right">
                    <span className="text-green-400 text-xs font-bold">{j.optimal}</span>
                    {j.note && <p className="text-gray-600 text-xs">{j.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {result.relatedTopics.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/5">
          <p className="text-gray-500 text-xs mb-2">Related topics:</p>
          <div className="flex flex-wrap gap-2">
            {result.relatedTopics.map((t) => (
              <span key={t} className="text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 rounded-full cursor-pointer hover:bg-orange-500/20 transition-colors">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const FILTER_TYPES = ["All", "ExRx", "PubMed", "NSCA / ACSM", "Journals"] as const;
const FILTER_SPORTS = ["All Sports", "Running", "Catching", "Cone Drills"] as const;

const SUGGESTED_QUERIES = [
  "optimal knee angle during sprint acceleration",
  "bilateral symmetry running gait analysis",
  "catching mechanics hand positioning football",
  "cone drill agility 5-10-5 biomechanics",
  "hip extension power running economy",
  "shoulder rotation catching technique",
  "ground contact time elite sprinters",
  "MediaPipe pose estimation accuracy sports",
];

export default function BiomechanicsSearch() {
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState<typeof FILTER_TYPES[number]>("All");
  const [filterSport, setFilterSport] = useState<typeof FILTER_SPORTS[number]>("All Sports");
  const [aiResult, setAiResult] = useState<AISearchResult | null>(null);
  const [aiQuery, setAiQuery] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const aiSearchMutation = trpc.biomechanics.aiSearch.useMutation({
    onSuccess: (data) => {
      setAiResult(data as AISearchResult);
      setAiLoading(false);
    },
    onError: (err) => {
      setAiError(err.message);
      setAiLoading(false);
    },
  });

  const handleSearch = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setAiQuery(trimmed);
    setAiResult(null);
    setAiError(null);
    setAiLoading(true);
    aiSearchMutation.mutate({ query: trimmed });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch(query);
  };

  // Filter resources
  const filtered = RESOURCES.filter((r) => {
    const matchType =
      filterType === "All" ||
      (filterType === "ExRx" && r.sourceType === "exrx") ||
      (filterType === "PubMed" && r.sourceType === "pubmed") ||
      (filterType === "NSCA / ACSM" && (r.sourceType === "nsca" || r.sourceType === "acsm")) ||
      (filterType === "Journals" && r.sourceType === "journal");

    const matchSport =
      filterSport === "All Sports" ||
      r.sport === filterSport ||
      !r.sport;

    const matchQuery =
      !query ||
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.summary.toLowerCase().includes(query.toLowerCase()) ||
      r.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()));

    return matchType && matchSport && matchQuery;
  });

  const featured = RESOURCES.filter((r) => r.featured);

  return (
    <div className="min-h-screen bg-[#060a0f] text-white">
      {/* Hero Search Header */}
      <div className="relative border-b border-white/5 bg-gradient-to-b from-[#0d1117] to-[#060a0f]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,107,0,0.08),transparent_60%)]" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-12 text-center">
          <div className="flex items-center justify-center gap-2 text-orange-400 text-sm font-medium mb-3">
            <Brain className="w-4 h-4" />
            <span>DEEP BIOMECHANICS RESEARCH</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.05em" }}>
            SEARCH <span className="text-orange-500">BIOMECHANICS</span> KNOWLEDGE
          </h1>
          <p className="text-gray-400 text-base max-w-2xl mx-auto mb-8">
            AI-powered search across ExRx, PubMed, NSCA, ACSM, and peer-reviewed journals. Ask any biomechanics question and get instant expert analysis with curated source links.
          </p>

          {/* Search bar */}
          <div className="relative max-w-2xl mx-auto">
            <div className="relative flex items-center bg-[#0d1117] border border-white/15 hover:border-orange-500/40 focus-within:border-orange-500/60 rounded-2xl overflow-hidden transition-all duration-200 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <Search className="absolute left-4 w-5 h-5 text-gray-500" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask any biomechanics question... e.g. 'optimal knee angle during sprint'"
                className="flex-1 bg-transparent text-white placeholder-gray-500 text-sm py-4 pl-12 pr-4 focus:outline-none"
              />
              <Button
                onClick={() => handleSearch(query)}
                disabled={aiLoading || !query.trim()}
                className="m-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2 rounded-xl shadow-[0_0_15px_rgba(255,107,0,0.3)] disabled:opacity-50"
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Suggested queries */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SUGGESTED_QUERIES.slice(0, 6).map((q) => (
              <button
                key={q}
                onClick={() => { setQuery(q); handleSearch(q); }}
                className="text-xs text-gray-500 hover:text-orange-400 bg-white/3 hover:bg-orange-500/10 border border-white/8 hover:border-orange-500/30 px-3 py-1.5 rounded-full transition-all duration-150"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* AI Answer */}
        {aiLoading && (
          <div className="bg-orange-500/5 border border-orange-500/20 rounded-2xl p-8 mb-8 flex flex-col items-center gap-3">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-2 border-orange-500/20" />
              <div className="absolute inset-0 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
              <Brain className="absolute inset-0 m-auto w-5 h-5 text-orange-400" />
            </div>
            <p className="text-orange-400 text-sm font-medium">Searching biomechanics knowledge base...</p>
            <p className="text-gray-500 text-xs">Querying ExRx, PubMed, NSCA, ACSM, and peer-reviewed journals</p>
          </div>
        )}

        {aiError && (
          <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-4 mb-8 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <p className="text-red-400 text-sm">{aiError}</p>
          </div>
        )}

        {aiResult && <AIAnswerPanel query={aiQuery} result={aiResult} />}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex items-center gap-1.5 text-gray-500 text-sm">
            <Filter className="w-4 h-4" />
            <span>Filter:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTER_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 ${
                  filterType === t
                    ? "bg-orange-500/20 text-orange-400 border-orange-500/40"
                    : "bg-white/3 text-gray-400 border-white/10 hover:border-white/20"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 ml-2">
            {FILTER_SPORTS.map((s) => (
              <button
                key={s}
                onClick={() => setFilterSport(s)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 ${
                  filterSport === s
                    ? "bg-blue-500/20 text-blue-400 border-blue-500/40"
                    : "bg-white/3 text-gray-400 border-white/10 hover:border-white/20"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <span className="text-gray-600 text-xs ml-auto">{filtered.length} resources</span>
        </div>

        {/* Featured (when no search) */}
        {!query && (
          <div className="mb-8">
            <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              Featured Resources
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featured.map((r) => <ResourceCard key={r.id} resource={r} />)}
            </div>
          </div>
        )}

        {/* All / Filtered Resources */}
        <div>
          <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-orange-400" />
            {query ? `Results for "${query}"` : "All Resources"}
            <Badge className="bg-white/5 text-gray-400 border-white/10 text-xs">{filtered.length}</Badge>
          </h2>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No resources found for "{query}"</p>
              <p className="text-xs mt-1">Try the AI search above for a custom answer</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((r) => <ResourceCard key={r.id} resource={r} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
