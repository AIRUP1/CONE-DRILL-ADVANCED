/**
 * Supabase Service -- Unified data layer for all Cone Drill Builder capabilities.
 *
 * Project: jeralidshbssjdbuwjpa.supabase.co
 *
 * Table mapping (using existing Supabase schema):
 * +---------------------+------------------+-----------------------------------------+
 * | App Feature         | Supabase Table   | Discriminator                           |
 * +---------------------+------------------+-----------------------------------------+
 * | Custom Drills       | documents        | metadata.type = 'cone_drill'            |
 * | Coach Documents     | documents        | metadata.type = 'coach_document'        |
 * | AI Chat Sessions    | documents        | metadata.type = 'ai_chat'               |
 * | Media Items         | media_logs       | type = 'cone_drill_media'               |
 * | Notifications Log   | messages         | direction = 'notification'              |
 * | Social Links        | social_posts     | status = 'active' | 'inactive'          |
 * +---------------------+------------------+-----------------------------------------+
 *
 * All records use a stable UUID derived from the user's open_id as the owner/tenant.
 */

import { createClient } from "@supabase/supabase-js";
import { createHash } from "crypto";

// -- Client --------------------------------------------------------------------

let _client: ReturnType<typeof createClient> | null = null;

export function getSupabase() {
  if (_client) return _client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_KEY must be set");
  _client = createClient(url, key, { auth: { persistSession: false } });
  return _client;
}

/** Derive a stable UUID v5-like from any string seed (e.g. user open_id). */
export function stableUUID(seed: string): string {
  const hash = createHash("sha256").update("conedrill:" + seed).digest("hex");
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    "4" + hash.slice(13, 16),
    (parseInt(hash[16], 16) & 0x3 | 0x8).toString(16) + hash.slice(17, 20),
    hash.slice(20, 32),
  ].join("-");
}

// -- Namespace UUIDs (fixed seeds for each feature) ----------------------------
export const NS = {
  DRILLS:    stableUUID("namespace:cone_drills"),
  DOCS:      stableUUID("namespace:coach_documents"),
  AI_CHAT:   stableUUID("namespace:ai_chat"),
  MEDIA:     stableUUID("namespace:media_items"),
  NOTIFS:    stableUUID("namespace:notifications"),
  SOCIAL:    stableUUID("namespace:social_links"),
};

// -- Types ---------------------------------------------------------------------

export interface DrillRecord {
  id: string;
  name: string;
  sport: string;
  description: string;
  cones: Array<{ id: string; x: number; y: number; label: string }>;
  paths: Array<{ from: string; to: string; type: string }>;
  tags: string[];
  difficulty: string;
  duration: number;
  createdAt: string;
  updatedAt: string;
}

export interface MediaRecord {
  id: string;
  fileName: string;
  fileType: "photo" | "video";
  url: string;
  storagePath: string;
  title: string;
  sport: string;
  drillName: string;
  tags: string[];
  fileSize: number;
  duration?: number;
  thumbnailUrl?: string;
  createdAt: string;
}

export interface DocumentRecord {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  fileUrl?: string;
  fileType?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  body: string;
  type: string;
  read: boolean;
  data?: Record<string, unknown>;
  createdAt: string;
}

export interface SocialLinkRecord {
  id: string;
  platform: string;
  url: string;
  label: string;
  icon?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AIChatSession {
  id: string;
  title: string;
  messages: Array<{
    role: "user" | "assistant";
    content: string;
    toolCalls?: Array<{ tool: string; input: Record<string, string>; result: string }>;
    timestamp: string;
  }>;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

// -- Helper: safe JSON parse ---------------------------------------------------

function safeJSON<T>(str: string | null | undefined, fallback: T): T {
  if (!str) return fallback;
  try { return JSON.parse(str) as T; } catch { return fallback; }
}

// ===============================================================================
// DRILLS -- stored in `documents` table
// ===============================================================================

export async function saveDrill(drill: Omit<DrillRecord, "id" | "createdAt" | "updatedAt">, ownerSeed: string, existingId?: string): Promise<string> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const now = new Date().toISOString();

  if (existingId) {
    const { error } = await sb.from("documents")
      .update({
        title: drill.name,
        content: JSON.stringify({ cones: drill.cones, paths: drill.paths }),
        metadata: { type: "cone_drill", sport: drill.sport, description: drill.description, tags: drill.tags, difficulty: drill.difficulty, duration: drill.duration, updated_at: now },
        updated_at: now,
      })
      .eq("id", existingId).eq("tenant_id", ownerUUID);
    if (error) throw new Error("Failed to update drill: " + error.message);
    return existingId;
  }

  const { data, error } = await sb.from("documents")
    .insert({
      tenant_id: ownerUUID,
      owner: ownerUUID,
      title: drill.name,
      content: JSON.stringify({ cones: drill.cones, paths: drill.paths }),
      metadata: { type: "cone_drill", sport: drill.sport, description: drill.description, tags: drill.tags, difficulty: drill.difficulty, duration: drill.duration, updated_at: now },
    })
    .select("id").single();
  if (error) throw new Error("Failed to save drill: " + error.message);
  return (data as any).id;
}

export async function listDrills(ownerSeed: string): Promise<DrillRecord[]> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data, error } = await sb.from("documents")
    .select("id, title, content, metadata, created_at, updated_at")
    .eq("tenant_id", ownerUUID)
    .eq("metadata->>type", "cone_drill")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("Failed to list drills: " + error.message);
  return (data || []).map((row: any) => {
    const body = safeJSON<any>(row.content, {});
    const meta = row.metadata as any || {};
    return {
      id: row.id, name: row.title, sport: meta.sport || "", description: meta.description || "",
      cones: body.cones || [], paths: body.paths || [], tags: meta.tags || [],
      difficulty: meta.difficulty || "beginner", duration: meta.duration || 0,
      createdAt: row.created_at, updatedAt: meta.updated_at || row.updated_at,
    };
  });
}

export async function deleteDrill(id: string, ownerSeed: string): Promise<void> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { error } = await sb.from("documents").delete().eq("id", id).eq("tenant_id", ownerUUID);
  if (error) throw new Error("Failed to delete drill: " + error.message);
}

// ===============================================================================
// MEDIA -- stored in `media_logs` table
// ===============================================================================

export async function saveMediaItem(media: Omit<MediaRecord, "id" | "createdAt">, ownerSeed: string): Promise<string> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data, error } = await sb.from("media_logs")
    .insert({
      user_id: ownerUUID,
      type: "cone_drill_media",
      provider: media.fileType,
      prompt: media.title,
      status: "ready",
      result_url: media.url,
      storage_path: media.storagePath,
      params: {
        fileName: media.fileName, sport: media.sport, drillName: media.drillName,
        tags: media.tags, fileSize: media.fileSize, duration: media.duration,
        thumbnailUrl: media.thumbnailUrl,
      },
    })
    .select("id").single();
  if (error) throw new Error("Failed to save media: " + error.message);
  return (data as any).id;
}

export async function listMediaItems(ownerSeed: string, filters?: { sport?: string; fileType?: string }): Promise<MediaRecord[]> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  let query = sb.from("media_logs")
    .select("id, created_at, type, provider, prompt, params, status, result_url, storage_path")
    .eq("user_id", ownerUUID)
    .eq("type", "cone_drill_media")
    .order("created_at", { ascending: false })
    .limit(200);
  if (filters?.fileType) query = query.eq("provider", filters.fileType);
  const { data, error } = await query;
  if (error) throw new Error("Failed to list media: " + error.message);
  return (data || []).map((row: any) => {
    const params = row.params as any || {};
    return {
      id: row.id, fileName: params.fileName || "", fileType: row.provider as "photo" | "video",
      url: row.result_url || "", storagePath: row.storage_path || "", title: row.prompt || "",
      sport: params.sport || "", drillName: params.drillName || "", tags: params.tags || [],
      fileSize: params.fileSize || 0, duration: params.duration, thumbnailUrl: params.thumbnailUrl,
      createdAt: row.created_at,
    };
  }).filter((m: MediaRecord) => !filters?.sport || m.sport === filters.sport);
}

export async function deleteMediaItem(id: string, ownerSeed: string): Promise<void> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { error } = await sb.from("media_logs").delete().eq("id", id).eq("user_id", ownerUUID);
  if (error) throw new Error("Failed to delete media: " + error.message);
}

export async function updateMediaItem(id: string, updates: Partial<Pick<MediaRecord, "title" | "sport" | "drillName" | "tags">>, ownerSeed: string): Promise<void> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  // Fetch existing params first
  const { data: existing, error: fetchErr } = await sb.from("media_logs").select("params, prompt").eq("id", id).eq("user_id", ownerUUID).single();
  if (fetchErr) throw new Error("Media not found");
  const params = (existing as any).params as any || {};
  const { error } = await sb.from("media_logs").update({
    prompt: updates.title ?? (existing as any).prompt,
    params: { ...params, sport: updates.sport ?? params.sport, drillName: updates.drillName ?? params.drillName, tags: updates.tags ?? params.tags },
  }).eq("id", id).eq("user_id", ownerUUID);
  if (error) throw new Error("Failed to update media: " + error.message);
}

// ===============================================================================
// DOCUMENTS -- stored in `documents` table with type='coach_document'
// ===============================================================================

export async function saveDocument(doc: Omit<DocumentRecord, "id" | "createdAt" | "updatedAt">, ownerSeed: string, existingId?: string): Promise<string> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const now = new Date().toISOString();
  if (existingId) {
    const { error } = await sb.from("documents").update({
      title: doc.title, content: doc.content,
      metadata: { type: "coach_document", category: doc.category, tags: doc.tags, fileUrl: doc.fileUrl, fileType: doc.fileType, updated_at: now },
      updated_at: now,
    }).eq("id", existingId).eq("tenant_id", ownerUUID);
    if (error) throw new Error("Failed to update document: " + error.message);
    return existingId;
  }
  const { data, error } = await sb.from("documents").insert({
    tenant_id: ownerUUID, owner: ownerUUID, title: doc.title, content: doc.content,
    metadata: { type: "coach_document", category: doc.category, tags: doc.tags, fileUrl: doc.fileUrl, fileType: doc.fileType, updated_at: now },
  }).select("id").single();
  if (error) throw new Error("Failed to save document: " + error.message);
  return (data as any).id;
}

export async function listDocuments(ownerSeed: string, category?: string): Promise<DocumentRecord[]> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  let query = sb.from("documents")
    .select("id, title, content, metadata, created_at, updated_at")
    .eq("tenant_id", ownerUUID).eq("metadata->>type", "coach_document")
    .order("updated_at", { ascending: false }).limit(100);
  const { data, error } = await query;
  if (error) throw new Error("Failed to list documents: " + error.message);
  return (data || []).map((row: any) => {
    const meta = row.metadata as any || {};
    return {
      id: row.id, title: row.title, content: row.content || "", category: meta.category || "general",
      tags: meta.tags || [], fileUrl: meta.fileUrl, fileType: meta.fileType,
      createdAt: row.created_at, updatedAt: meta.updated_at || row.updated_at,
    };
  }).filter((d: DocumentRecord) => !category || d.category === category);
}

export async function deleteDocument(id: string, ownerSeed: string): Promise<void> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { error } = await sb.from("documents").delete().eq("id", id).eq("tenant_id", ownerUUID);
  if (error) throw new Error("Failed to delete document: " + error.message);
}

// ===============================================================================
// NOTIFICATIONS -- stored in `messages` table
// ===============================================================================

export async function saveNotification(notif: Omit<NotificationRecord, "id" | "createdAt">, ownerSeed: string): Promise<string> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data, error } = await sb.from("messages").insert({
    business_number: ownerUUID,
    body: notif.body,
    direction: "notification",
    metadata: { title: notif.title, type: notif.type, read: notif.read, data: notif.data, owner: ownerUUID },
  }).select("id").single();
  if (error) throw new Error("Failed to save notification: " + error.message);
  return (data as any).id;
}

export async function listNotifications(ownerSeed: string): Promise<NotificationRecord[]> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data, error } = await sb.from("messages")
    .select("id, body, metadata, created_at")
    .eq("business_number", ownerUUID).eq("direction", "notification")
    .order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error("Failed to list notifications: " + error.message);
  return (data || []).map((row: any) => {
    const meta = row.metadata as any || {};
    return {
      id: row.id, title: meta.title || "", body: row.body || "", type: meta.type || "info",
      read: meta.read || false, data: meta.data, createdAt: row.created_at,
    };
  });
}

export async function markNotificationRead(id: string, ownerSeed: string): Promise<void> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data: existing } = await sb.from("messages").select("metadata").eq("id", id).eq("business_number", ownerUUID).single();
  if (!existing) return;
  const meta = (existing as any).metadata as any || {};
  await sb.from("messages").update({ metadata: { ...meta, read: true } }).eq("id", id);
}

// ===============================================================================
// SOCIAL LINKS -- stored in `social_posts` table
// ===============================================================================

export async function saveSocialLink(link: Omit<SocialLinkRecord, "id" | "createdAt" | "updatedAt">, ownerSeed: string, existingId?: string): Promise<string> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const now = new Date().toISOString();
  if (existingId) {
    const { error } = await sb.from("social_posts").update({
      platform: link.platform, status: link.active ? "active" : "inactive",
      payload: { url: link.url, label: link.label, icon: link.icon, updated_at: now },
      updated_at: now,
    }).eq("id", existingId).eq("user_id", ownerUUID);
    if (error) throw new Error("Failed to update social link: " + error.message);
    return existingId;
  }
  const { data, error } = await sb.from("social_posts").insert({
    user_id: ownerUUID, platform: link.platform,
    provider_post_id: "manual-" + Date.now(),
    status: link.active ? "active" : "inactive",
    payload: { url: link.url, label: link.label, icon: link.icon, created_at: now, updated_at: now },
  }).select("id").single();
  if (error) throw new Error("Failed to save social link: " + error.message);
  return (data as any).id;
}

export async function listSocialLinks(ownerSeed: string): Promise<SocialLinkRecord[]> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data, error } = await sb.from("social_posts")
    .select("id, platform, status, payload, created_at, updated_at")
    .eq("user_id", ownerUUID)
    .order("created_at", { ascending: true });
  if (error) throw new Error("Failed to list social links: " + error.message);
  return (data || []).map((row: any) => {
    const p = row.payload as any || {};
    return {
      id: row.id, platform: row.platform, url: p.url || "", label: p.label || row.platform,
      icon: p.icon, active: row.status === "active",
      createdAt: p.created_at || row.created_at, updatedAt: p.updated_at || row.updated_at,
    };
  });
}

export async function deleteSocialLink(id: string, ownerSeed: string): Promise<void> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { error } = await sb.from("social_posts").delete().eq("id", id).eq("user_id", ownerUUID);
  if (error) throw new Error("Failed to delete social link: " + error.message);
}

// ===============================================================================
// AI CHAT SESSIONS -- stored in `documents` table with type='ai_chat'
// ===============================================================================

export async function saveAIChatSession(session: { title: string; messages: AIChatSession["messages"] }, ownerSeed: string, existingId?: string | null): Promise<string> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const now = new Date().toISOString();
  if (existingId) {
    const { error } = await sb.from("documents").update({
      title: session.title, content: JSON.stringify(session.messages),
      metadata: { type: "ai_chat", message_count: session.messages.length, updated_at: now },
      updated_at: now,
    }).eq("id", existingId).eq("tenant_id", ownerUUID);
    if (error) throw new Error("Failed to update AI session: " + error.message);
    return existingId;
  }
  const { data, error } = await sb.from("documents").insert({
    tenant_id: ownerUUID, owner: ownerUUID, title: session.title,
    content: JSON.stringify(session.messages),
    metadata: { type: "ai_chat", message_count: session.messages.length, updated_at: now },
  }).select("id").single();
  if (error) throw new Error("Failed to create AI session: " + error.message);
  return (data as any).id;
}

export async function listAIChatSessions(ownerSeed: string): Promise<Omit<AIChatSession, "messages">[]> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data, error } = await sb.from("documents")
    .select("id, title, metadata, created_at, updated_at")
    .eq("tenant_id", ownerUUID).eq("metadata->>type", "ai_chat")
    .order("updated_at", { ascending: false }).limit(50);
  if (error) throw new Error("Failed to list AI sessions: " + error.message);
  return (data || []).map((row: any) => ({
    id: row.id, title: row.title,
    messageCount: (row.metadata as any)?.message_count ?? 0,
    createdAt: row.created_at, updatedAt: (row.metadata as any)?.updated_at || row.updated_at,
  }));
}

export async function getAIChatSession(id: string, ownerSeed: string): Promise<AIChatSession | null> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data, error } = await sb.from("documents")
    .select("id, title, content, metadata, created_at, updated_at")
    .eq("id", id).eq("tenant_id", ownerUUID).single();
  if (error || !data) return null;
  const row = data as any;
  return {
    id: row.id, title: row.title,
    messages: safeJSON(row.content, []),
    messageCount: (row.metadata as any)?.message_count ?? 0,
    createdAt: row.created_at, updatedAt: (row.metadata as any)?.updated_at || row.updated_at,
  };
}

export async function deleteAIChatSession(id: string, ownerSeed: string): Promise<void> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { error } = await sb.from("documents").delete().eq("id", id).eq("tenant_id", ownerUUID);
  if (error) throw new Error("Failed to delete AI session: " + error.message);
}

// ===============================================================================
// STATS -- aggregate counts across all features
// ===============================================================================

export async function getAppStats(ownerSeed: string) {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);

  const [drills, media, docs, notifs, social, aiSessions] = await Promise.all([
    sb.from("documents").select("id", { count: "exact", head: true }).eq("tenant_id", ownerUUID).eq("metadata->>type", "cone_drill"),
    sb.from("media_logs").select("id", { count: "exact", head: true }).eq("user_id", ownerUUID).eq("type", "cone_drill_media"),
    sb.from("documents").select("id", { count: "exact", head: true }).eq("tenant_id", ownerUUID).eq("metadata->>type", "coach_document"),
    sb.from("messages").select("id", { count: "exact", head: true }).eq("business_number", ownerUUID).eq("direction", "notification"),
    sb.from("social_posts").select("id", { count: "exact", head: true }).eq("user_id", ownerUUID),
    sb.from("documents").select("id", { count: "exact", head: true }).eq("tenant_id", ownerUUID).eq("metadata->>type", "ai_chat"),
  ]);

  return {
    customDrills: drills.count ?? 0,
    mediaItems: media.count ?? 0,
    documents: docs.count ?? 0,
    notifications: notifs.count ?? 0,
    socialLinks: social.count ?? 0,
    aiChatSessions: aiSessions.count ?? 0,
  };
}

// ===============================================================================
// HUDL IMPORTS -- stored in `documents` table with metadata.type = 'hudl_import'
// ===============================================================================

export interface HudlImportRecord {
  id: string;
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
  createdAt: string;
}

export async function saveHudlImport(
  item: Omit<HudlImportRecord, "id" | "createdAt">,
  ownerSeed: string
): Promise<string> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data, error } = await sb
    .from("documents")
    .insert({
      tenant_id: ownerUUID,
      owner: ownerUUID,
      title: item.title,
      content: item.description || item.title,
      metadata: {
        type: "hudl_import",
        hudlId: item.hudlId,
        hudlUrl: item.hudlUrl,
        itemType: item.itemType,
        thumbnailUrl: item.thumbnailUrl,
        videoUrl: item.videoUrl,
        athleteName: item.athleteName,
        teamName: item.teamName,
        sport: item.sport,
        duration: item.duration,
        uploadedAt: item.uploadedAt,
        tags: item.tags,
      },
      created_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error) throw new Error("Failed to save Hudl import: " + error.message);
  return (data as any).id;
}

export async function listHudlImports(
  ownerSeed: string,
  filters?: { sport?: string; itemType?: string }
): Promise<HudlImportRecord[]> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { data, error } = await sb
    .from("documents")
    .select("*")
    .eq("tenant_id", ownerUUID)
    .eq("metadata->>type", "hudl_import")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("Failed to list Hudl imports: " + error.message);

  let rows: HudlImportRecord[] = (data || []).map((row: any) => ({
    id: row.id,
    hudlId: row.metadata?.hudlId || "",
    hudlUrl: row.metadata?.hudlUrl || "",
    itemType: (row.metadata?.itemType || "video") as HudlImportRecord["itemType"],
    title: row.title,
    description: row.content !== row.title ? row.content : undefined,
    thumbnailUrl: row.metadata?.thumbnailUrl,
    videoUrl: row.metadata?.videoUrl,
    athleteName: row.metadata?.athleteName,
    teamName: row.metadata?.teamName,
    sport: row.metadata?.sport,
    duration: row.metadata?.duration,
    uploadedAt: row.metadata?.uploadedAt,
    tags: row.metadata?.tags || [],
    createdAt: row.created_at,
  }));

  if (filters?.sport) rows = rows.filter((r) => r.sport === filters.sport);
  if (filters?.itemType) rows = rows.filter((r) => r.itemType === filters.itemType);
  return rows;
}

export async function deleteHudlImport(id: string, ownerSeed: string): Promise<void> {
  const sb = getSupabase() as any;
  const ownerUUID = stableUUID(ownerSeed);
  const { error } = await sb
    .from("documents")
    .delete()
    .eq("id", id)
    .eq("tenant_id", ownerUUID)
    .eq("metadata->>type", "hudl_import");
  if (error) throw new Error("Failed to delete Hudl import: " + error.message);
}
