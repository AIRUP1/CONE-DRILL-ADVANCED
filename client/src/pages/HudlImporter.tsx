/**
 * HudlImporter -- Cone Drill Builder
 * Import Hudl highlight clips and game film into the Cone Drill Builder library.
 *
 * Modes:
 *  1. Share Link Parser -- paste any public Hudl URL to extract metadata
 *  2. Authenticated Library Scrape -- log in to Hudl to scrape your full library
 *  3. Saved Imports -- browse and manage all Hudl imports saved to Supabase
 */
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Video, Link2, Search, Download, Trash2, ChevronLeft,
  ExternalLink, Film, Play, Clock, Tag, User, Users,
  CheckCircle, AlertCircle, Loader2, Database, Lock, Globe,
  RefreshCw, Filter, BarChart2,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";

// -- Types --------------------------------------------------------------------

type TabType = "parse" | "scrape" | "library";

interface ScrapedItem {
  hudlId: string;
  hudlUrl: string;
  itemType: "video" | "highlight" | "profile_clip";
  title: string;
  description?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  athleteName?: string;
  teamName?: string;
  sport?: string;
  duration?: number;
  uploadedAt?: string;
  tags: string[];
  rawMeta: Record<string, string>;
}

// -- Helpers ------------------------------------------------------------------

function formatDuration(seconds?: number) {
  if (!seconds) return null;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const SPORT_COLORS: Record<string, string> = {
  football: "bg-amber-500/20 text-amber-300",
  basketball: "bg-orange-500/20 text-orange-300",
  soccer: "bg-green-500/20 text-green-300",
  hockey: "bg-sky-500/20 text-sky-300",
  baseball: "bg-red-500/20 text-red-300",
  lacrosse: "bg-purple-500/20 text-purple-300",
  volleyball: "bg-pink-500/20 text-pink-300",
  track: "bg-yellow-500/20 text-yellow-300",
};

function SportBadge({ sport }: { sport?: string }) {
  if (!sport) return null;
  const cls = SPORT_COLORS[sport.toLowerCase()] || "bg-white/10 text-white/60";
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${cls}`}>
      {sport}
    </span>
  );
}

// -- ItemCard -----------------------------------------------------------------

function ItemCard({
  item,
  onImport,
  onDelete,
  isImporting,
  isImported,
  isSaved,
}: {
  item: ScrapedItem | any;
  onImport?: () => void;
  onDelete?: () => void;
  isImporting?: boolean;
  isImported?: boolean;
  isSaved?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-all"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-black/40">
        {item.thumbnailUrl ? (
          <img
            src={item.thumbnailUrl}
            alt={item.title}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Film size={32} className="text-white/20" />
          </div>
        )}
        {/* Type badge */}
        <div className="absolute top-2 left-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            item.itemType === "highlight"
              ? "bg-yellow-500/80 text-black"
              : "bg-blue-500/80 text-white"
          }`}>
            {item.itemType === "highlight" ? "Highlight" : "Video"}
          </span>
        </div>
        {/* Duration */}
        {item.duration && (
          <div className="absolute bottom-2 right-2 bg-black/70 px-1.5 py-0.5 rounded text-xs text-white">
            {formatDuration(item.duration)}
          </div>
        )}
        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/30">
          <a
            href={item.hudlUrl || item.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/90 rounded-full p-3 hover:bg-white transition-colors"
            data-no-drag
          >
            <Play size={18} className="text-black" />
          </a>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <h3 className="font-semibold text-sm text-white line-clamp-2 leading-snug">
          {item.title}
        </h3>

        <div className="flex flex-wrap gap-1.5 items-center">
          <SportBadge sport={item.sport} />
          {item.athleteName && (
            <span className="flex items-center gap-1 text-xs text-white/50">
              <User size={10} /> {item.athleteName}
            </span>
          )}
          {item.teamName && (
            <span className="flex items-center gap-1 text-xs text-white/50">
              <Users size={10} /> {item.teamName}
            </span>
          )}
        </div>

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.tags.slice(0, 3).map((tag: string) => (
              <span key={tag} className="px-1.5 py-0.5 rounded bg-white/5 text-white/40 text-xs">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          {onImport && (
            <button
              onClick={onImport}
              disabled={isImporting || isImported}
              data-no-drag
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isImported
                  ? "bg-green-500/20 text-green-400 cursor-default"
                  : isImporting
                  ? "bg-white/10 text-white/40 cursor-wait"
                  : "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300"
              }`}
            >
              {isImported ? (
                <><CheckCircle size={12} /> Saved</>
              ) : isImporting ? (
                <><Loader2 size={12} className="animate-spin" /> Saving…</>
              ) : (
                <><Download size={12} /> Import</>
              )}
            </button>
          )}
          <a
            href={item.hudlUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-no-drag
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-colors"
          >
            <ExternalLink size={14} />
          </a>
          {onDelete && (
            <button
              onClick={onDelete}
              data-no-drag
              className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// -- Main Component ------------------------------------------------------------

export default function HudlImporter() {
  const [activeTab, setActiveTab] = useState<TabType>("parse");

  // -- Parse tab state --
  const [shareUrl, setShareUrl] = useState("");
  const [parsedItem, setParsedItem] = useState<ScrapedItem | null>(null);
  const [parsedImported, setParsedImported] = useState(false);

  // -- Scrape tab state --
  const [scrapeEmail, setScrapeEmail] = useState("");
  const [scrapePassword, setScrapePassword] = useState("");
  const [scrapeTargetUrl, setScrapeTargetUrl] = useState("");
  const [scrapedItems, setScrapedItems] = useState<ScrapedItem[]>([]);
  const [importedIds, setImportedIds] = useState<Set<string>>(new Set());
  const [importingId, setImportingId] = useState<string | null>(null);

  // -- Library tab state --
  const [sportFilter, setSportFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // -- tRPC --
  const utils = trpc.useUtils();

  const parseMutation = trpc.hudl.parseShareLink.useMutation({
    onSuccess: (res) => {
      setParsedItem(res.item as ScrapedItem);
      setParsedImported(false);
      toast.success("Hudl link parsed successfully!");
    },
    onError: (err) => toast.error(err.message),
  });

  const scrapeMutation = trpc.hudl.scrapeLibrary.useMutation({
    onSuccess: (res) => {
      setScrapedItems(res.items as ScrapedItem[]);
      setImportedIds(new Set());
      toast.success(`Found ${res.count} videos in your Hudl library`);
    },
    onError: (err) => toast.error(err.message),
  });

  const saveMutation = trpc.hudl.saveImport.useMutation({
    onSuccess: () => {
      utils.hudl.listImports.invalidate();
      toast.success("Saved to Supabase library!");
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = trpc.hudl.deleteImport.useMutation({
    onSuccess: () => {
      utils.hudl.listImports.invalidate();
      setDeleteId(null);
      toast.success("Import deleted");
    },
    onError: (err) => toast.error(err.message),
  });

  const testMutation = trpc.hudl.testConnection.useMutation({
    onSuccess: (res) => toast.success(`Browser OK: ${res.title}`),
    onError: (err) => toast.error(err.message),
  });

  const { data: libraryData, isLoading: libraryLoading, refetch: refetchLibrary } =
    trpc.hudl.listImports.useQuery({
      sport: sportFilter !== "all" ? sportFilter : undefined,
      itemType: typeFilter !== "all" ? (typeFilter as any) : undefined,
    });

  // -- Handlers --

  const handleParse = useCallback(() => {
    if (!shareUrl.trim()) return;
    setParsedItem(null);
    parseMutation.mutate({ url: shareUrl.trim() });
  }, [shareUrl, parseMutation]);

  const handleImportParsed = useCallback(async () => {
    if (!parsedItem) return;
    await saveMutation.mutateAsync({ item: parsedItem });
    setParsedImported(true);
  }, [parsedItem, saveMutation]);

  const handleScrape = useCallback(() => {
    if (!scrapeEmail || !scrapePassword) {
      toast.error("Please enter your Hudl email and password");
      return;
    }
    setScrapedItems([]);
    scrapeMutation.mutate({
      email: scrapeEmail,
      password: scrapePassword,
      targetUrl: scrapeTargetUrl || undefined,
    });
  }, [scrapeEmail, scrapePassword, scrapeTargetUrl, scrapeMutation]);

  const handleImportScraped = useCallback(async (item: ScrapedItem) => {
    setImportingId(item.hudlId);
    try {
      await saveMutation.mutateAsync({ item });
      setImportedIds((prev) => { const next = new Set(Array.from(prev)); next.add(item.hudlId); return next; });
    } finally {
      setImportingId(null);
    }
  }, [saveMutation]);

  // -- Render ----------------------------------------------------------------

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: "parse", label: "Share Link", icon: <Link2 size={14} /> },
    { id: "scrape", label: "My Library", icon: <Lock size={14} /> },
    { id: "library", label: "Saved Imports", icon: <Database size={14} /> },
  ];

  return (
    <div className="min-h-screen bg-[#0a0f1a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0f1a]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/simulator">
            <button className="flex items-center gap-1.5 text-sm text-white/60 hover:text-white transition-colors" data-no-drag>
              <ChevronLeft size={16} /> Simulator
            </button>
          </Link>
          <div className="flex items-center gap-2 flex-1">
            <div className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center">
              <Video size={14} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-none">Hudl Importer</h1>
              <p className="text-xs text-white/40 mt-0.5">Import game film & highlights to Supabase</p>
            </div>
          </div>

          {/* Stats */}
          <div className="hidden sm:flex items-center gap-3 text-xs text-white/40">
            <span className="flex items-center gap-1">
              <Database size={11} className="text-orange-400" />
              {libraryData?.total ?? 0} saved
            </span>
          </div>

          {/* Test browser button */}
          <button
            onClick={() => testMutation.mutate()}
            disabled={testMutation.isPending}
            data-no-drag
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/60 hover:text-white transition-colors"
          >
            {testMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : <Globe size={12} />}
            Test Browser
          </button>
        </div>

        {/* Tabs */}
        <div className="max-w-6xl mx-auto px-4 pb-0 flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              data-no-drag
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-orange-400 text-orange-300"
                  : "border-transparent text-white/50 hover:text-white"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {/* -- Parse Share Link Tab -- */}
          {activeTab === "parse" && (
            <motion.div
              key="parse"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h2 className="text-lg font-bold mb-1">Parse Hudl Share Link</h2>
                <p className="text-sm text-white/50 mb-4">
                  Paste any public Hudl video or highlight URL to extract metadata and save it to your Supabase library.
                </p>

                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <Link2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type="url"
                      value={shareUrl}
                      onChange={(e) => setShareUrl(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleParse()}
                      placeholder="https://www.hudl.com/video/3/..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-orange-400/50 transition-colors"
                    />
                  </div>
                  <button
                    onClick={handleParse}
                    disabled={parseMutation.isPending || !shareUrl.trim()}
                    data-no-drag
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm transition-colors"
                  >
                    {parseMutation.isPending ? (
                      <><Loader2 size={14} className="animate-spin" /> Parsing…</>
                    ) : (
                      <><Search size={14} /> Parse</>
                    )}
                  </button>
                </div>

                {/* Example URLs */}
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="text-xs text-white/30">Example formats:</span>
                  <span className="text-xs text-white/30 font-mono">hudl.com/video/3/...</span>
                  <span className="text-xs text-white/30 font-mono">hudl.com/athlete/.../highlights/...</span>
                </div>
              </div>

              {/* Parsed Result */}
              {parsedItem && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/5 border border-orange-400/20 rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-orange-300 flex items-center gap-2">
                      <CheckCircle size={16} /> Parsed Successfully
                    </h3>
                    <button
                      onClick={handleImportParsed}
                      disabled={saveMutation.isPending || parsedImported}
                      data-no-drag
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        parsedImported
                          ? "bg-green-500/20 text-green-400"
                          : "bg-orange-500 hover:bg-orange-400 text-white"
                      }`}
                    >
                      {parsedImported ? (
                        <><CheckCircle size={14} /> Saved to Supabase</>
                      ) : saveMutation.isPending ? (
                        <><Loader2 size={14} className="animate-spin" /> Saving…</>
                      ) : (
                        <><Download size={14} /> Save to Supabase</>
                      )}
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="max-w-xs">
                      <ItemCard item={parsedItem} />
                    </div>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="text-white/40">Title</span>
                        <p className="text-white font-medium mt-0.5">{parsedItem.title}</p>
                      </div>
                      {parsedItem.description && (
                        <div>
                          <span className="text-white/40">Description</span>
                          <p className="text-white/70 mt-0.5 text-xs leading-relaxed line-clamp-3">{parsedItem.description}</p>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="text-white/40">Type</span>
                          <p className="text-white capitalize mt-0.5">{parsedItem.itemType}</p>
                        </div>
                        {parsedItem.sport && (
                          <div>
                            <span className="text-white/40">Sport</span>
                            <p className="text-white capitalize mt-0.5">{parsedItem.sport}</p>
                          </div>
                        )}
                        {parsedItem.duration && (
                          <div>
                            <span className="text-white/40">Duration</span>
                            <p className="text-white mt-0.5">{formatDuration(parsedItem.duration)}</p>
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="text-white/40">Hudl URL</span>
                        <a
                          href={parsedItem.hudlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-orange-400 hover:text-orange-300 text-xs mt-0.5 break-all"
                        >
                          {parsedItem.hudlUrl.slice(0, 60)}…
                          <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* -- Authenticated Scrape Tab -- */}
          {activeTab === "scrape" && (
            <motion.div
              key="scrape"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h2 className="text-lg font-bold mb-1 flex items-center gap-2">
                  <Lock size={16} className="text-orange-400" /> Authenticated Library Scrape
                </h2>
                <p className="text-sm text-white/50 mb-1">
                  Log in to your Hudl account to scrape your full video library. Credentials are used only for this session and are never stored.
                </p>
                <div className="flex items-center gap-2 mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <AlertCircle size={14} className="text-amber-400 shrink-0" />
                  <p className="text-xs text-amber-300">
                    Your Hudl credentials are sent to the server only to authenticate the headless browser session. They are not saved to any database.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="text-xs text-white/50 mb-1 block">Hudl Email</label>
                    <input
                      type="email"
                      value={scrapeEmail}
                      onChange={(e) => setScrapeEmail(e.target.value)}
                      placeholder="coach@team.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-orange-400/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-white/50 mb-1 block">Hudl Password</label>
                    <input
                      type="password"
                      value={scrapePassword}
                      onChange={(e) => setScrapePassword(e.target.value)}
                      placeholder="********"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-orange-400/50 transition-colors"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="text-xs text-white/50 mb-1 block">
                    Target URL <span className="text-white/30">(optional -- defaults to your home library)</span>
                  </label>
                  <input
                    type="url"
                    value={scrapeTargetUrl}
                    onChange={(e) => setScrapeTargetUrl(e.target.value)}
                    placeholder="https://www.hudl.com/team/... (optional)"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-orange-400/50 transition-colors"
                  />
                </div>

                <button
                  onClick={handleScrape}
                  disabled={scrapeMutation.isPending}
                  data-no-drag
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-medium text-sm transition-colors"
                >
                  {scrapeMutation.isPending ? (
                    <><Loader2 size={14} className="animate-spin" /> Scraping Library…</>
                  ) : (
                    <><Film size={14} /> Scrape My Library</>
                  )}
                </button>
              </div>

              {/* Scraped Results */}
              {scrapedItems.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-white">
                      Found {scrapedItems.length} videos
                    </h3>
                    <button
                      onClick={async () => {
                        for (const item of scrapedItems) {
                          if (!importedIds.has(item.hudlId)) {
                            await handleImportScraped(item);
                          }
                        }
                      }}
                      data-no-drag
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 text-sm font-medium transition-colors"
                    >
                      <Download size={14} /> Import All
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {scrapedItems.map((item) => (
                      <ItemCard
                        key={item.hudlId}
                        item={item}
                        onImport={() => handleImportScraped(item)}
                        isImporting={importingId === item.hudlId}
                        isImported={importedIds.has(item.hudlId)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {scrapedItems.length === 0 && !scrapeMutation.isPending && scrapeMutation.isSuccess && (
                <div className="text-center py-12 text-white/40">
                  <Film size={40} className="mx-auto mb-3 opacity-30" />
                  <p>No videos found. Try a different target URL or check your credentials.</p>
                </div>
              )}
            </motion.div>
          )}

          {/* -- Saved Library Tab -- */}
          {activeTab === "library" && (
            <motion.div
              key="library"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Filters */}
              <div className="flex flex-wrap gap-3 items-center">
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                  <Filter size={14} className="text-white/40" />
                  <select
                    value={sportFilter}
                    onChange={(e) => setSportFilter(e.target.value)}
                    className="bg-transparent text-sm text-white/70 focus:outline-none"
                  >
                    <option value="all">All Sports</option>
                    {["football", "basketball", "soccer", "hockey", "baseball", "lacrosse", "volleyball", "track"].map((s) => (
                      <option key={s} value={s} className="bg-[#0a0f1a] capitalize">{s}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                  <Video size={14} className="text-white/40" />
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="bg-transparent text-sm text-white/70 focus:outline-none"
                  >
                    <option value="all">All Types</option>
                    <option value="video" className="bg-[#0a0f1a]">Video</option>
                    <option value="highlight" className="bg-[#0a0f1a]">Highlight</option>
                  </select>
                </div>
                <button
                  onClick={() => refetchLibrary()}
                  data-no-drag
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white text-sm transition-colors"
                >
                  <RefreshCw size={14} /> Refresh
                </button>
                <span className="text-sm text-white/40 ml-auto">
                  {libraryData?.total ?? 0} imports
                </span>
              </div>

              {/* Grid */}
              {libraryLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 size={28} className="animate-spin text-orange-400" />
                </div>
              ) : !libraryData?.items.length ? (
                <div className="text-center py-16 text-white/40">
                  <Database size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="text-lg font-medium mb-1">No Hudl imports yet</p>
                  <p className="text-sm">Use the Share Link or My Library tabs to import Hudl videos.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {libraryData.items.map((item: any) => (
                    <ItemCard
                      key={item.id}
                      item={{
                        ...item,
                        hudlUrl: item.hudlUrl || item.metadata?.hudlUrl || "#",
                      }}
                      isSaved
                      onDelete={() => setDeleteId(item.id)}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {deleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1a2035] border border-white/10 rounded-2xl p-6 max-w-sm w-full mx-4"
            >
              <h3 className="font-bold text-lg mb-2">Delete Import?</h3>
              <p className="text-white/60 text-sm mb-5">
                This will remove the Hudl import from your Supabase library. The original Hudl video is not affected.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  data-no-drag
                  className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate({ id: deleteId })}
                  disabled={deleteMutation.isPending}
                  data-no-drag
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 disabled:opacity-50 text-white text-sm font-medium transition-colors"
                >
                  {deleteMutation.isPending ? "Deleting…" : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
