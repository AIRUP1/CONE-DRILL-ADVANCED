/**
 * Supabase Dashboard -- unified view of all Supabase-backed capabilities.
 * Shows stats, custom drills, AI chat sessions, documents, social links,
 * notifications, and media items -- all sourced from Supabase.
 */
import { useState, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { toast } from "sonner";
import {
  Database, Dumbbell, Image, FileText, Bell, Link2,
  MessageSquare, RefreshCw, Trash2, Plus, ChevronRight,
  CheckCircle2, Circle, ExternalLink, Wifi, WifiOff,
  BarChart3, Clock, Tag, Globe,
} from "lucide-react";

// -- helpers -------------------------------------------------------------------

const OWNER_SEED = "anonymous"; // In a real app this would come from auth context

function fmtDate(iso: string) {
  try { return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); }
  catch { return iso; }
}

function fmtSize(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1024 / 1024).toFixed(1) + " MB";
}

// -- types ---------------------------------------------------------------------

type ActiveTab = "overview" | "drills" | "media" | "documents" | "social" | "notifications" | "ai";

// -- StatCard -----------------------------------------------------------------

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: string }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-xs text-gray-400">{label}</p>
      </div>
    </div>
  );
}

// -- Main Component -------------------------------------------------------------

export default function SupabaseDashboard() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [ownerSeed] = useState(OWNER_SEED);

  // -- Queries ------------------------------------------------------------------

  const ping = trpc.sb.ping.useQuery(undefined, { refetchInterval: 30000 });
  const stats = trpc.sb.stats.useQuery({ ownerSeed });
  const drills = trpc.sb.drills.list.useQuery({ ownerSeed }, { enabled: activeTab === "drills" || activeTab === "overview" });
  const media = trpc.sb.media.list.useQuery({ ownerSeed }, { enabled: activeTab === "media" });
  const docs = trpc.sb.documents.list.useQuery({ ownerSeed }, { enabled: activeTab === "documents" });
  const social = trpc.sb.social.list.useQuery({ ownerSeed }, { enabled: activeTab === "social" });
  const notifs = trpc.sb.notifications.list.useQuery({ ownerSeed }, { enabled: activeTab === "notifications" });
  const aiSessions = trpc.sb.ai.listSessions.useQuery({ ownerSeed }, { enabled: activeTab === "ai" });

  // -- Mutations -----------------------------------------------------------------

  const utils = trpc.useUtils();

  const deleteDrill = trpc.sb.drills.delete.useMutation({
    onSuccess: () => { utils.sb.drills.list.invalidate(); utils.sb.stats.invalidate(); toast.success("Drill deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const deleteMedia = trpc.sb.media.delete.useMutation({
    onSuccess: () => { utils.sb.media.list.invalidate(); utils.sb.stats.invalidate(); toast.success("Media deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const deleteDoc = trpc.sb.documents.delete.useMutation({
    onSuccess: () => { utils.sb.documents.list.invalidate(); utils.sb.stats.invalidate(); toast.success("Document deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const deleteSocial = trpc.sb.social.delete.useMutation({
    onSuccess: () => { utils.sb.social.list.invalidate(); utils.sb.stats.invalidate(); toast.success("Link deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const markRead = trpc.sb.notifications.markRead.useMutation({
    onSuccess: () => utils.sb.notifications.list.invalidate(),
  });

  const deleteAI = trpc.sb.ai.deleteSession.useMutation({
    onSuccess: () => { utils.sb.ai.listSessions.invalidate(); utils.sb.stats.invalidate(); toast.success("Session deleted"); },
    onError: (e) => toast.error(e.message),
  });

  // -- Save test drill -----------------------------------------------------------

  const saveDrill = trpc.sb.drills.save.useMutation({
    onSuccess: () => { utils.sb.drills.list.invalidate(); utils.sb.stats.invalidate(); toast.success("Test drill saved to Supabase!"); },
    onError: (e) => toast.error(e.message),
  });

  const addTestDrill = useCallback(() => {
    saveDrill.mutate({
      name: "Test Drill " + Date.now().toString().slice(-4),
      sport: "Football", description: "A test drill saved to Supabase",
      cones: [{ id: "a", x: 0, y: 0, label: "Start" }, { id: "b", x: 100, y: 0, label: "End" }],
      paths: [{ from: "a", to: "b", type: "sprint" }],
      tags: ["test", "supabase"], difficulty: "beginner", duration: 30,
      ownerSeed,
    });
  }, [saveDrill, ownerSeed]);

  // -- Tabs ----------------------------------------------------------------------

  const TABS: { id: ActiveTab; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "drills", label: "Drills", icon: Dumbbell },
    { id: "media", label: "Media", icon: Image },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "social", label: "Social Links", icon: Link2 },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "ai", label: "AI Sessions", icon: MessageSquare },
  ];

  const isConnected = ping.data?.ok === true;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
              <Database className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h1 className="font-bold text-white text-sm">Supabase Dashboard</h1>
              <p className="text-xs text-gray-400">jeralidshbssjdbuwjpa.supabase.co</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Connection status */}
            <div className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-full ${isConnected ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
              {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {ping.isLoading ? "Checking..." : isConnected ? "Connected" : "Disconnected"}
            </div>
            <Link href="/">
              <button className="text-xs text-gray-400 hover:text-white transition-colors">&larr; Back</button>
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto pb-0">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* -- OVERVIEW TAB -- */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold mb-1">All Capabilities in Supabase</h2>
              <p className="text-sm text-gray-400">Every app feature is now backed by Supabase at <code className="text-emerald-400">jeralidshbssjdbuwjpa.supabase.co</code></p>
            </div>

            {/* Stats grid */}
            {stats.isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-4 animate-pulse h-20" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <StatCard icon={Dumbbell} label="Custom Drills" value={stats.data?.customDrills ?? 0} color="bg-blue-500" />
                <StatCard icon={Image} label="Media Items" value={stats.data?.mediaItems ?? 0} color="bg-purple-500" />
                <StatCard icon={FileText} label="Documents" value={stats.data?.documents ?? 0} color="bg-orange-500" />
                <StatCard icon={Bell} label="Notifications" value={stats.data?.notifications ?? 0} color="bg-yellow-500" />
                <StatCard icon={Link2} label="Social Links" value={stats.data?.socialLinks ?? 0} color="bg-pink-500" />
                <StatCard icon={MessageSquare} label="AI Sessions" value={stats.data?.aiChatSessions ?? 0} color="bg-emerald-500" />
              </div>
            )}

            {/* Architecture diagram */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><Database className="w-4 h-4 text-emerald-400" /> Supabase Table Mapping</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { feature: "Custom Drills", table: "documents", discriminator: "metadata.type = 'cone_drill'", color: "text-blue-400" },
                  { feature: "Media Items", table: "media_logs", discriminator: "type = 'cone_drill_media'", color: "text-purple-400" },
                  { feature: "Coach Documents", table: "documents", discriminator: "metadata.type = 'coach_document'", color: "text-orange-400" },
                  { feature: "AI Chat Sessions", table: "documents", discriminator: "metadata.type = 'ai_chat'", color: "text-emerald-400" },
                  { feature: "Notifications", table: "messages", discriminator: "direction = 'notification'", color: "text-yellow-400" },
                  { feature: "Social Links", table: "social_posts", discriminator: "status = 'active'", color: "text-pink-400" },
                ].map(item => (
                  <div key={item.feature} className="bg-gray-800/50 rounded-lg p-3">
                    <p className={`text-sm font-medium ${item.color}`}>{item.feature}</p>
                    <p className="text-xs text-gray-300 mt-0.5"><span>&rarr;</span> <code className="text-gray-200">{item.table}</code></p>
                    <p className="text-xs text-gray-500 mt-0.5">{item.discriminator}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent drills */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2"><Dumbbell className="w-4 h-4 text-blue-400" /> Recent Custom Drills</h3>
                <button
                  onClick={addTestDrill}
                  disabled={saveDrill.isPending}
                  className="flex items-center gap-1.5 text-xs bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                >
                  <Plus className="w-3 h-3" />
                  {saveDrill.isPending ? "Saving..." : "Add Test Drill"}
                </button>
              </div>
              {drills.isLoading ? (
                <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-10 bg-gray-800 rounded animate-pulse" />)}</div>
              ) : drills.data?.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No custom drills saved yet. Click "Add Test Drill" to try it out.</p>
              ) : (
                <div className="space-y-2">
                  {(drills.data ?? []).slice(0, 5).map(drill => (
                    <div key={drill.id} className="flex items-center justify-between bg-gray-800/50 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Dumbbell className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-sm text-white">{drill.name}</span>
                        <span className="text-xs text-gray-500">{drill.sport}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">{fmtDate(drill.createdAt)}</span>
                        <button onClick={() => deleteDrill.mutate({ id: drill.id, ownerSeed })} className="text-gray-600 hover:text-red-400 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {(drills.data?.length ?? 0) > 5 && (
                    <button onClick={() => setActiveTab("drills")} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                      View all {drills.data?.length} drills <ChevronRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* -- DRILLS TAB -- */}
        {activeTab === "drills" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Custom Drills in Supabase</h2>
              <button onClick={addTestDrill} disabled={saveDrill.isPending} className="flex items-center gap-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50">
                <Plus className="w-4 h-4" />
                {saveDrill.isPending ? "Saving..." : "Add Test Drill"}
              </button>
            </div>
            {drills.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 bg-gray-900 rounded-xl animate-pulse" />)}</div>
            ) : drills.data?.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <Dumbbell className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No custom drills saved yet.</p>
                <p className="text-sm mt-1">Save drills from the Simulator to see them here.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {(drills.data ?? []).map(drill => (
                  <div key={drill.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-white">{drill.name}</span>
                        <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full">{drill.sport || "General"}</span>
                        <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full capitalize">{drill.difficulty}</span>
                      </div>
                      {drill.description && <p className="text-sm text-gray-400 truncate">{drill.description}</p>}
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span>{drill.cones.length} cones</span>
                        <span>{drill.paths.length} paths</span>
                        {drill.duration > 0 && <span>{drill.duration}s</span>}
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{fmtDate(drill.createdAt)}</span>
                      </div>
                      {drill.tags.length > 0 && (
                        <div className="flex gap-1 mt-1.5 flex-wrap">
                          {drill.tags.map(tag => <span key={tag} className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">{tag}</span>)}
                        </div>
                      )}
                    </div>
                    <button onClick={() => deleteDrill.mutate({ id: drill.id, ownerSeed })} className="ml-3 text-gray-600 hover:text-red-400 transition-colors flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* -- MEDIA TAB -- */}
        {activeTab === "media" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Media Items in Supabase</h2>
              <Link href="/media-gallery">
                <button className="flex items-center gap-1.5 text-sm bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 px-4 py-2 rounded-lg transition-colors">
                  <ExternalLink className="w-4 h-4" /> Open Gallery
                </button>
              </Link>
            </div>
            {media.isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-square bg-gray-900 rounded-xl animate-pulse" />)}</div>
            ) : media.data?.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <Image className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No media items synced to Supabase yet.</p>
                <p className="text-sm mt-1">Upload photos/videos in the Media Gallery to sync them here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(media.data ?? []).map(item => (
                  <div key={item.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden group">
                    <div className="aspect-square bg-gray-800 flex items-center justify-center relative">
                      {item.fileType === "photo" ? (
                        <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-gray-500">
                          <Image className="w-8 h-8" />
                          <span className="text-xs">Video</span>
                        </div>
                      )}
                      <button
                        onClick={() => deleteMedia.mutate({ id: item.id, ownerSeed })}
                        className="absolute top-2 right-2 bg-black/60 text-gray-400 hover:text-red-400 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="p-2">
                      <p className="text-xs font-medium text-white truncate">{item.title}</p>
                      <p className="text-xs text-gray-500">{item.sport || "--"} . {fmtSize(item.fileSize)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* -- DOCUMENTS TAB -- */}
        {activeTab === "documents" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Coach Documents in Supabase</h2>
              <Link href="/documents">
                <button className="flex items-center gap-1.5 text-sm bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 px-4 py-2 rounded-lg transition-colors">
                  <ExternalLink className="w-4 h-4" /> Open Documents
                </button>
              </Link>
            </div>
            {docs.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 bg-gray-900 rounded-xl animate-pulse" />)}</div>
            ) : docs.data?.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No documents saved to Supabase yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {(docs.data ?? []).map(doc => (
                  <div key={doc.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <FileText className="w-4 h-4 text-orange-400 flex-shrink-0" />
                        <span className="font-medium text-white truncate">{doc.title}</span>
                        <span className="text-xs bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded-full flex-shrink-0">{doc.category}</span>
                      </div>
                      {doc.content && <p className="text-sm text-gray-400 truncate ml-6">{doc.content.slice(0, 100)}</p>}
                      <p className="text-xs text-gray-500 ml-6 mt-1">{fmtDate(doc.createdAt)}</p>
                    </div>
                    <button onClick={() => deleteDoc.mutate({ id: doc.id, ownerSeed })} className="ml-3 text-gray-600 hover:text-red-400 transition-colors flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* -- SOCIAL TAB -- */}
        {activeTab === "social" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Social Links in Supabase</h2>
            {social.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-14 bg-gray-900 rounded-xl animate-pulse" />)}</div>
            ) : social.data?.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <Link2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No social links saved to Supabase yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {(social.data ?? []).map(link => (
                  <div key={link.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Globe className="w-4 h-4 text-pink-400" />
                      <div>
                        <p className="text-sm font-medium text-white">{link.label || link.platform}</p>
                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-xs text-gray-400 hover:text-pink-400 transition-colors truncate max-w-xs block">{link.url}</a>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${link.active ? "bg-emerald-500/10 text-emerald-400" : "bg-gray-800 text-gray-500"}`}>{link.active ? "Active" : "Inactive"}</span>
                      <button onClick={() => deleteSocial.mutate({ id: link.id, ownerSeed })} className="text-gray-600 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* -- NOTIFICATIONS TAB -- */}
        {activeTab === "notifications" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Notifications Log in Supabase</h2>
            {notifs.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-gray-900 rounded-xl animate-pulse" />)}</div>
            ) : notifs.data?.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No notifications logged to Supabase yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {(notifs.data ?? []).map(notif => (
                  <div key={notif.id} className={`bg-gray-900 border rounded-xl p-4 flex items-start justify-between ${notif.read ? "border-gray-800 opacity-60" : "border-yellow-500/30"}`}>
                    <div className="flex items-start gap-3">
                      {notif.read ? <CheckCircle2 className="w-4 h-4 text-gray-600 mt-0.5" /> : <Circle className="w-4 h-4 text-yellow-400 mt-0.5" />}
                      <div>
                        <p className="text-sm font-medium text-white">{notif.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{notif.body}</p>
                        <p className="text-xs text-gray-500 mt-1">{fmtDate(notif.createdAt)}</p>
                      </div>
                    </div>
                    {!notif.read && (
                      <button onClick={() => markRead.mutate({ id: notif.id, ownerSeed })} className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors flex-shrink-0">
                        Mark read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* -- AI SESSIONS TAB -- */}
        {activeTab === "ai" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">AI Chat Sessions in Supabase</h2>
              <Link href="/ai-coach">
                <button className="flex items-center gap-1.5 text-sm bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 px-4 py-2 rounded-lg transition-colors">
                  <ExternalLink className="w-4 h-4" /> Open AI Coach
                </button>
              </Link>
            </div>
            {aiSessions.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-gray-900 rounded-xl animate-pulse" />)}</div>
            ) : aiSessions.data?.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No AI chat sessions saved yet.</p>
                <p className="text-sm mt-1">Start a conversation in the AI Coach to save sessions here.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {(aiSessions.data ?? []).map(session => (
                  <div key={session.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-4 h-4 text-emerald-400" />
                      <div>
                        <p className="text-sm font-medium text-white">{session.title}</p>
                        <p className="text-xs text-gray-500">{session.messageCount} messages . {fmtDate(session.updatedAt)}</p>
                      </div>
                    </div>
                    <button onClick={() => deleteAI.mutate({ id: session.id, ownerSeed })} className="text-gray-600 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
