import { useState } from "react";
import {
  Globe, FileText, GraduationCap, BookOpen, ExternalLink, Star,
  Activity, Dumbbell, Brain, Zap, ChevronRight, Database, Search,
  Shield, Award, Microscope, Video, BarChart2, Users, Heart
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

// ─── Resource Data ────────────────────────────────────────────────────────────

type ResourceHub = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  url: string;
  icon: React.ReactNode;
  color: string;
  glow: string;
  category: "database" | "research" | "organization" | "journal" | "tool" | "education";
  tags: string[];
  featured?: boolean;
  links: Array<{ label: string; url: string; description: string }>;
};

const HUBS: ResourceHub[] = [
  {
    id: "exrx",
    name: "ExRx.net",
    tagline: "Exercise Prescription on the Net",
    description: "The most comprehensive free exercise database on the internet. Covers exercise technique, kinesiology, fitness testing norms, sport-specific conditioning, and nutrition. Used by coaches, trainers, and sports scientists worldwide.",
    url: "https://exrx.net",
    icon: <Globe className="w-6 h-6" />,
    color: "from-blue-500/20 to-blue-500/5 border-blue-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(59,130,246,0.1)]",
    category: "database",
    tags: ["exercises", "kinesiology", "testing", "conditioning", "nutrition"],
    featured: true,
    links: [
      { label: "Exercise Directory", url: "https://exrx.net/Lists/Directory", description: "Complete exercise library by muscle group and equipment" },
      { label: "Running Exercises", url: "https://exrx.net/Lists/ExList/RunList", description: "Running-specific exercise database with technique cues" },
      { label: "Plyometrics", url: "https://exrx.net/Lists/ExList/PlyoList", description: "Explosive power and jump training exercises" },
      { label: "Kinesiology Reference", url: "https://exrx.net/Kinesiology", description: "Muscle function, joint mechanics, and movement analysis" },
      { label: "Fitness Testing Norms", url: "https://exrx.net/Testing", description: "Performance assessment protocols with normative data" },
      { label: "Sports Conditioning", url: "https://exrx.net/Sports", description: "Sport-specific training programs and conditioning protocols" },
      { label: "Stretching Library", url: "https://exrx.net/Lists/ExList/StretchList", description: "Flexibility exercises for all major muscle groups" },
      { label: "Weight Training", url: "https://exrx.net/Lists/ExList/WtList", description: "Resistance training exercises with form instructions" },
    ],
  },
  {
    id: "pubmed",
    name: "PubMed / NCBI",
    tagline: "National Library of Medicine Research Database",
    description: "The world's largest biomedical literature database with over 35 million citations. Primary source for peer-reviewed sports science, biomechanics, and exercise physiology research.",
    url: "https://pubmed.ncbi.nlm.nih.gov",
    icon: <Microscope className="w-6 h-6" />,
    color: "from-green-500/20 to-green-500/5 border-green-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(34,197,94,0.1)]",
    category: "research",
    tags: ["research", "peer-reviewed", "biomechanics", "physiology", "clinical"],
    featured: true,
    links: [
      { label: "Running Biomechanics", url: "https://pubmed.ncbi.nlm.nih.gov/?term=running+biomechanics+kinematics", description: "Research on running form, kinematics, and economy" },
      { label: "Pose Estimation Sports", url: "https://pubmed.ncbi.nlm.nih.gov/?term=pose+estimation+sports+deep+learning", description: "AI-based pose analysis in athletic performance" },
      { label: "Sprint Mechanics", url: "https://pubmed.ncbi.nlm.nih.gov/?term=sprint+mechanics+ground+reaction+force", description: "Ground contact time, force production, and acceleration" },
      { label: "Bilateral Asymmetry", url: "https://pubmed.ncbi.nlm.nih.gov/?term=bilateral+asymmetry+athletic+injury", description: "Movement asymmetry and injury risk research" },
      { label: "Catching Biomechanics", url: "https://pubmed.ncbi.nlm.nih.gov/?term=catching+biomechanics+upper+extremity", description: "Upper extremity kinematics in ball-sport catching" },
      { label: "Agility Training", url: "https://pubmed.ncbi.nlm.nih.gov/?term=agility+training+change+of+direction+sports", description: "Change-of-direction mechanics and agility development" },
    ],
  },
  {
    id: "nsca",
    name: "NSCA",
    tagline: "National Strength & Conditioning Association",
    description: "The leading organization for strength and conditioning professionals. Publishes the Journal of Strength and Conditioning Research (JSCR) and the Strength & Conditioning Journal (SCJ), and certifies CSCSs worldwide.",
    url: "https://www.nsca.com",
    icon: <Award className="w-6 h-6" />,
    color: "from-orange-500/20 to-orange-500/5 border-orange-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(255,107,0,0.1)]",
    category: "organization",
    tags: ["CSCS", "strength", "conditioning", "certification", "JSCR"],
    featured: true,
    links: [
      { label: "JSCR Journal", url: "https://journals.lww.com/nsca-jscr/pages/default.aspx", description: "Journal of Strength and Conditioning Research" },
      { label: "Speed & Agility Articles", url: "https://www.nsca.com/education/articles/nsca-coach/speed-and-agility-training/", description: "Evidence-based speed and agility training guidelines" },
      { label: "CSCS Certification", url: "https://www.nsca.com/certification/cscs/", description: "Certified Strength and Conditioning Specialist" },
      { label: "Essentials of S&C", url: "https://www.nsca.com/education/books/essentials-of-strength-training-and-conditioning-4th-edition/", description: "The definitive S&C textbook (4th edition)" },
      { label: "Position Statements", url: "https://www.nsca.com/education/articles/position-statements/", description: "Evidence-based position statements on training practices" },
    ],
  },
  {
    id: "acsm",
    name: "ACSM",
    tagline: "American College of Sports Medicine",
    description: "The largest sports medicine and exercise science organization in the world. Sets the gold standard for exercise testing, prescription, and sports medicine practice through evidence-based guidelines.",
    url: "https://www.acsm.org",
    icon: <Heart className="w-6 h-6" />,
    color: "from-red-500/20 to-red-500/5 border-red-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(239,68,68,0.1)]",
    category: "organization",
    tags: ["exercise science", "sports medicine", "guidelines", "certification"],
    links: [
      { label: "Exercise Guidelines", url: "https://www.acsm.org/education-resources/books/acsms-guidelines-for-exercise-testing-and-prescription", description: "ACSM's Guidelines for Exercise Testing and Prescription" },
      { label: "Medicine & Science in Sports", url: "https://journals.lww.com/acsm-msse/pages/default.aspx", description: "ACSM's flagship peer-reviewed journal" },
      { label: "Position Stands", url: "https://www.acsm.org/education-resources/position-stands", description: "Official ACSM position stands on exercise and health" },
      { label: "ACSM-EP Certification", url: "https://www.acsm.org/get-stay-certified/get-certified/health-fitness-certifications/acsm-ep-c", description: "ACSM Exercise Physiologist Certification" },
    ],
  },
  {
    id: "bash",
    name: "BASH Model (FAU)",
    tagline: "Biomechanical Animated Skinned Human",
    description: "The open-source musculoskeletal model from FAU's mad-lab that powers Apex Motion's biomechanical analysis. Provides full-body kinematic simulation with muscle activation visualization for running and athletic movements.",
    url: "https://github.com/mad-lab-fau/BASH-Model",
    icon: <Brain className="w-6 h-6" />,
    color: "from-purple-500/20 to-purple-500/5 border-purple-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(168,85,247,0.1)]",
    category: "tool",
    tags: ["BASH", "musculoskeletal", "simulation", "FAU", "open-source", "running"],
    featured: true,
    links: [
      { label: "GitHub Repository", url: "https://github.com/mad-lab-fau/BASH-Model", description: "Source code, documentation, and model files" },
      { label: "mad-lab FAU", url: "https://www.mad.tf.fau.de/", description: "Machine Learning and Data Analytics Lab at FAU" },
      { label: "Research Paper", url: "https://arxiv.org/search/?query=BASH+biomechanical+animated+skinned+human&searchtype=all", description: "Academic paper describing the BASH model methodology" },
    ],
  },
  {
    id: "ultralytics",
    name: "Ultralytics YOLO11",
    tagline: "State-of-the-Art Pose Estimation",
    description: "The YOLO11 pose model used in Apex Motion for real-time 17-keypoint body detection. Ultralytics provides the leading open-source computer vision framework for sports biomechanics analysis.",
    url: "https://docs.ultralytics.com/tasks/pose/",
    icon: <Zap className="w-6 h-6" />,
    color: "from-yellow-500/20 to-yellow-500/5 border-yellow-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(234,179,8,0.1)]",
    category: "tool",
    tags: ["YOLO11", "pose estimation", "keypoints", "computer vision", "real-time"],
    links: [
      { label: "YOLO11 Pose Docs", url: "https://docs.ultralytics.com/tasks/pose/", description: "Official documentation for YOLO11 pose estimation" },
      { label: "GitHub", url: "https://github.com/ultralytics/ultralytics", description: "Ultralytics YOLO open-source repository" },
      { label: "Model Zoo", url: "https://docs.ultralytics.com/models/", description: "All available YOLO model variants and benchmarks" },
    ],
  },
  {
    id: "mediapipe",
    name: "MediaPipe BlazePose",
    tagline: "33-Landmark Full-Body Pose Detection",
    description: "Google's MediaPipe BlazePose provides 33-landmark full-body pose detection used in Apex Motion for detailed biomechanical analysis. Runs in real-time on CPU with high accuracy for sports applications.",
    url: "https://developers.google.com/mediapipe/solutions/vision/pose_landmarker",
    icon: <Activity className="w-6 h-6" />,
    color: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(6,182,212,0.1)]",
    category: "tool",
    tags: ["MediaPipe", "BlazePose", "33 landmarks", "Google", "real-time"],
    links: [
      { label: "Pose Landmarker", url: "https://developers.google.com/mediapipe/solutions/vision/pose_landmarker", description: "MediaPipe Pose Landmarker API documentation" },
      { label: "GitHub", url: "https://github.com/google-ai-edge/mediapipe", description: "MediaPipe open-source repository" },
      { label: "Landmark Reference", url: "https://developers.google.com/mediapipe/solutions/vision/pose_landmarker#pose_landmarker_model", description: "33-landmark body model reference diagram" },
    ],
  },
  {
    id: "conedrill",
    name: "ConeDrill.com",
    tagline: "Agility Drill Library & Training Resource",
    description: "Comprehensive agility drill library covering cone drills, ladder drills, and sport-specific agility training. Inspiration for Apex Motion's cone drill tracking module with standardized drill types and timing protocols.",
    url: "https://www.conedrill.com",
    icon: <Dumbbell className="w-6 h-6" />,
    color: "from-indigo-500/20 to-indigo-500/5 border-indigo-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(99,102,241,0.1)]",
    category: "database",
    tags: ["cone drills", "agility", "5-10-5", "T-drill", "L-drill", "NFL combine"],
    links: [
      { label: "Drill Library", url: "https://www.conedrill.com", description: "Full library of cone and agility drills" },
      { label: "NFL Combine Drills", url: "https://www.conedrill.com", description: "Official NFL combine agility drill standards" },
    ],
  },
  {
    id: "jbm",
    name: "Journal of Biomechanics",
    tagline: "Elsevier Peer-Reviewed Research",
    description: "The premier peer-reviewed journal for biomechanics research, covering human movement analysis, sports mechanics, musculoskeletal modeling, and computational biomechanics.",
    url: "https://www.journals.elsevier.com/journal-of-biomechanics",
    icon: <FileText className="w-6 h-6" />,
    color: "from-teal-500/20 to-teal-500/5 border-teal-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(20,184,166,0.1)]",
    category: "journal",
    tags: ["biomechanics", "peer-reviewed", "Elsevier", "movement analysis", "musculoskeletal"],
    links: [
      { label: "Journal Homepage", url: "https://www.journals.elsevier.com/journal-of-biomechanics", description: "Journal of Biomechanics — Elsevier" },
      { label: "Sports Biomechanics Issues", url: "https://pubmed.ncbi.nlm.nih.gov/?term=journal+of+biomechanics+sports", description: "Sports-focused articles indexed on PubMed" },
    ],
  },
  {
    id: "ijspp",
    name: "Int. J. Sports Physiology & Performance",
    tagline: "Human Kinetics Peer-Reviewed Journal",
    description: "Leading journal for sports physiology and performance research, with strong focus on elite athlete biomechanics, training load, and performance optimization.",
    url: "https://journals.humankinetics.com/view/journals/ijspp/ijspp-overview.xml",
    icon: <BarChart2 className="w-6 h-6" />,
    color: "from-pink-500/20 to-pink-500/5 border-pink-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(236,72,153,0.1)]",
    category: "journal",
    tags: ["sports physiology", "performance", "elite athletes", "training load"],
    links: [
      { label: "Journal Homepage", url: "https://journals.humankinetics.com/view/journals/ijspp/ijspp-overview.xml", description: "IJSPP — Human Kinetics" },
    ],
  },
  {
    id: "youtube-biomech",
    name: "YouTube Biomechanics Channels",
    tagline: "Visual Learning for Movement Analysis",
    description: "Curated YouTube channels and playlists covering biomechanics education, running form analysis, strength coaching, and sports science — ideal for visual learners and coaches.",
    url: "https://www.youtube.com",
    icon: <Video className="w-6 h-6" />,
    color: "from-red-500/20 to-red-500/5 border-red-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(239,68,68,0.1)]",
    category: "education",
    tags: ["video", "visual learning", "coaching", "tutorials", "analysis"],
    links: [
      { label: "Running Form Analysis", url: "https://www.youtube.com/results?search_query=running+biomechanics+form+analysis", description: "Running technique and biomechanics video library" },
      { label: "Sprint Mechanics", url: "https://www.youtube.com/results?search_query=sprint+mechanics+biomechanics+coaching", description: "Sprint coaching and mechanics breakdowns" },
      { label: "Catching Technique", url: "https://www.youtube.com/results?search_query=catching+technique+football+biomechanics", description: "Football catching mechanics and drills" },
      { label: "Agility Drills", url: "https://www.youtube.com/results?search_query=agility+cone+drills+training+football", description: "Cone drill tutorials and agility training" },
      { label: "Pose Estimation Demo", url: "https://www.youtube.com/results?search_query=YOLO+pose+estimation+sports+analysis", description: "YOLO and MediaPipe pose estimation demos" },
    ],
  },
  {
    id: "nasm",
    name: "NASM",
    tagline: "National Academy of Sports Medicine",
    description: "Leading provider of evidence-based fitness certifications and continuing education. NASM's Optimum Performance Training (OPT) model is widely used for athletic development and injury prevention.",
    url: "https://www.nasm.org",
    icon: <Shield className="w-6 h-6" />,
    color: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/30",
    glow: "hover:shadow-[0_0_30px_rgba(16,185,129,0.1)]",
    category: "organization",
    tags: ["NASM", "OPT model", "CPT", "corrective exercise", "performance"],
    links: [
      { label: "NASM Homepage", url: "https://www.nasm.org", description: "National Academy of Sports Medicine" },
      { label: "Corrective Exercise", url: "https://www.nasm.org/certifications/certified-corrective-exercise-specialist", description: "NASM Corrective Exercise Specialist (CES)" },
      { label: "Performance Enhancement", url: "https://www.nasm.org/certifications/certified-performance-enhancement-specialist", description: "NASM Performance Enhancement Specialist (PES)" },
    ],
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  database: "Database",
  research: "Research",
  organization: "Organization",
  journal: "Journal",
  tool: "Technology",
  education: "Education",
};

const CATEGORY_COLORS: Record<string, string> = {
  database: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  research: "bg-green-500/20 text-green-400 border-green-500/30",
  organization: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  journal: "bg-teal-500/20 text-teal-400 border-teal-500/30",
  tool: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  education: "bg-red-500/20 text-red-400 border-red-500/30",
};

// ─── Hub Card ─────────────────────────────────────────────────────────────────

function HubCard({ hub }: { hub: ResourceHub }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`bg-gradient-to-b ${hub.color} rounded-2xl border overflow-hidden transition-all duration-300 ${hub.glow}`}>
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
              {hub.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                {hub.featured && <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />}
                <h3 className="text-white font-bold text-base">{hub.name}</h3>
              </div>
              <p className="text-gray-400 text-xs">{hub.tagline}</p>
            </div>
          </div>
          <Badge className={`text-xs border shrink-0 ${CATEGORY_COLORS[hub.category]}`}>
            {CATEGORY_LABELS[hub.category]}
          </Badge>
        </div>

        <p className="text-gray-400 text-xs leading-relaxed mb-4">{hub.description}</p>

        <div className="flex flex-wrap gap-1 mb-4">
          {hub.tags.slice(0, 5).map((tag) => (
            <span key={tag} className="text-gray-600 text-xs bg-white/3 px-2 py-0.5 rounded-full">#{tag}</span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={hub.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-white bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-1.5 rounded-lg transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Visit {hub.name}
          </a>
          {hub.links.length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors px-3 py-1.5"
            >
              {expanded ? "Hide" : `${hub.links.length} links`}
              <ChevronRight className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-90" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {/* Expanded links */}
      {expanded && hub.links.length > 0 && (
        <div className="border-t border-white/5 bg-black/20">
          <div className="p-4 grid grid-cols-1 gap-2">
            {hub.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-orange-400 mt-0.5 shrink-0 transition-colors" />
                <div className="min-w-0">
                  <p className="text-white text-xs font-medium group-hover:text-orange-400 transition-colors">{link.label}</p>
                  <p className="text-gray-500 text-xs leading-relaxed">{link.description}</p>
                </div>
                <ExternalLink className="w-3 h-3 text-gray-700 group-hover:text-orange-400 transition-colors shrink-0 mt-0.5" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const CATEGORIES = ["All", "Database", "Research", "Organization", "Journal", "Technology", "Education"] as const;

export default function Resources() {
  const [activeCategory, setActiveCategory] = useState<typeof CATEGORIES[number]>("All");
  const [search, setSearch] = useState("");

  const filtered = HUBS.filter((h) => {
    const matchCat =
      activeCategory === "All" ||
      CATEGORY_LABELS[h.category] === activeCategory;
    const matchSearch =
      !search ||
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.description.toLowerCase().includes(search.toLowerCase()) ||
      h.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  const featured = HUBS.filter((h) => h.featured);

  return (
    <div className="min-h-screen bg-[#060a0f] text-white">
      {/* Header */}
      <div className="relative border-b border-white/5 bg-gradient-to-b from-[#0d1117] to-[#060a0f]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,107,0,0.08),transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center gap-2 text-orange-400 text-sm font-medium mb-3">
            <Database className="w-4 h-4" />
            <span>PROFESSIONAL RESOURCES</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.05em" }}>
            BIOMECHANICS <span className="text-orange-500">RESOURCE HUB</span>
          </h1>
          <p className="text-gray-400 text-base max-w-2xl mb-6">
            Curated professional resources powering Apex Motion — from ExRx's exercise database and PubMed research to NSCA guidelines, ACSM standards, and the open-source tools behind our AI analysis engine.
          </p>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources..."
              className="w-full bg-[#0d1117] border border-white/10 hover:border-white/20 focus:border-orange-500/50 text-white placeholder-gray-500 text-sm py-2.5 pl-10 pr-4 rounded-xl focus:outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Resource Hubs", value: HUBS.length, icon: <Database className="w-4 h-4 text-orange-400" /> },
            { label: "Direct Links", value: HUBS.reduce((a, h) => a + h.links.length, 0), icon: <ExternalLink className="w-4 h-4 text-blue-400" /> },
            { label: "Categories", value: Object.keys(CATEGORY_LABELS).length, icon: <BookOpen className="w-4 h-4 text-green-400" /> },
            { label: "Featured", value: featured.length, icon: <Star className="w-4 h-4 text-yellow-400" /> },
          ].map((stat) => (
            <div key={stat.label} className="bg-[#0d1117] border border-white/8 rounded-xl p-4 flex items-center gap-3">
              {stat.icon}
              <div>
                <p className="text-white font-bold text-xl">{stat.value}</p>
                <p className="text-gray-500 text-xs">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 ${
                activeCategory === cat
                  ? "bg-orange-500/20 text-orange-400 border-orange-500/40"
                  : "bg-white/3 text-gray-400 border-white/10 hover:border-white/20"
              }`}
            >
              {cat}
            </button>
          ))}
          <span className="text-gray-600 text-xs ml-auto self-center">{filtered.length} resources</span>
        </div>

        {/* Featured section */}
        {activeCategory === "All" && !search && (
          <div className="mb-8">
            <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              Featured Resources
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featured.map((h) => <HubCard key={h.id} hub={h} />)}
            </div>
          </div>
        )}

        {/* All resources */}
        <div>
          <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-orange-400" />
            {activeCategory === "All" && !search ? "All Resources" : `${activeCategory !== "All" ? activeCategory : "Search"} Results`}
            <Badge className="bg-white/5 text-gray-400 border-white/10 text-xs">{filtered.length}</Badge>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((h) => <HubCard key={h.id} hub={h} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
