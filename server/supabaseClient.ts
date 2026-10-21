/**
 * Supabase client -- server-side only.
 * Uses the service role key for full DB access.
 * Project: jeralidshbssjdbuwjpa.supabase.co
 *
 * Existing tables used:
 *   documents -- id(uuid), tenant_id(uuid), owner(uuid), title(text),
 *               content(text), metadata(jsonb), embedding, created_at, updated_at
 *
 * We repurpose the `documents` table for AI chat sessions:
 *   tenant_id  = deterministic UUID derived from user open_id (or a fixed "anonymous" UUID)
 *   owner      = same UUID (required field)
 *   title      = session name
 *   content    = JSON array of {role, content, toolCalls?, timestamp}
 *   metadata   = { type: 'ai_chat', message_count, sport?, updated_at }
 */
import { createClient } from "@supabase/supabase-js";

let _client: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient() {
  if (_client) return _client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_KEY must be set");
  _client = createClient(url, key, { auth: { persistSession: false } });
  return _client;
}

// -- Types ---------------------------------------------------------------------

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  toolCalls?: Array<{ tool: string; input: Record<string, string>; result: string }>;
  timestamp: string; // ISO string
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

// -- Helpers -------------------------------------------------------------------

/**
 * Derive a stable UUID from a string (open_id or "anonymous").
 * Uses a simple deterministic mapping so the same user always maps to the same UUID.
 */
export function stableUUID(seed: string): string {
  // Simple hash -> UUID v4 format (not cryptographically secure, just stable)
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (Math.imul(31, hash) + seed.charCodeAt(i)) | 0;
  }
  const h = Math.abs(hash).toString(16).padStart(8, "0");
  const h2 = Math.abs(hash * 2654435761).toString(16).padStart(8, "0");
  return `${h.slice(0, 8)}-${h2.slice(0, 4)}-4${h2.slice(5, 8)}-8${h.slice(1, 4)}-${h2}${h.slice(0, 4)}`;
}

// -- CRUD operations -----------------------------------------------------------

/** Save or update a chat session in Supabase documents table. */
export async function saveChatSession(
  sessionId: string | null,
  title: string,
  messages: ChatMessage[],
  ownerSeed: string
): Promise<string> {
  const supabase = getSupabaseClient();
  const ownerUUID = stableUUID(ownerSeed);
  const now = new Date().toISOString();

  if (sessionId) {
    // Update existing session
    const { error } = await (supabase
      .from("documents") as any)
      .update({
        title,
        content: JSON.stringify(messages),
        metadata: { type: "ai_chat", message_count: messages.length, updated_at: now },
        updated_at: now,
      })
      .eq("id", sessionId)
      .eq("tenant_id", ownerUUID);

    if (error) throw new Error(`Failed to update session: ${error.message}`);
    return sessionId;
  } else {
    // Create new session
    const { data, error } = await (supabase
      .from("documents") as any)
      .insert({
        tenant_id: ownerUUID,
        owner: ownerUUID,
        title,
        content: JSON.stringify(messages),
        metadata: { type: "ai_chat", message_count: messages.length, updated_at: now },
      })
      .select("id")
      .single();

    if (error) throw new Error(`Failed to create session: ${error.message}`);
    return (data as any).id as string;
  }
}

/** Load all chat sessions for a user (most recent first). */
export async function listChatSessions(ownerSeed: string): Promise<ChatSession[]> {
  const supabase = getSupabaseClient();
  const ownerUUID = stableUUID(ownerSeed);

  const { data, error } = await supabase
    .from("documents")
    .select("id, title, content, metadata, created_at, updated_at")
    .eq("tenant_id", ownerUUID)
    .eq("metadata->>type", "ai_chat")
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) throw new Error(`Failed to list sessions: ${error.message}`);

  return (data || []).map((row: any) => {
    let messages: ChatMessage[] = [];
    try { messages = JSON.parse(row.content || "[]"); } catch { /* ignore */ }
    return {
      id: row.id as string,
      title: row.title as string,
      messages,
      messageCount: (row.metadata as any)?.message_count ?? messages.length,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  });
}

/** Load a single chat session by ID. */
export async function getChatSession(sessionId: string, ownerSeed: string): Promise<ChatSession | null> {
  const supabase = getSupabaseClient();
  const ownerUUID = stableUUID(ownerSeed);

  const { data, error } = await supabase
    .from("documents")
    .select("id, title, content, metadata, created_at, updated_at")
    .eq("id", sessionId)
    .eq("tenant_id", ownerUUID)
    .single();

  if (error || !data) return null;
  const row = data as any;

  let messages: ChatMessage[] = [];
  try { messages = JSON.parse(row.content || "[]"); } catch { /* ignore */ }

  return {
    id: row.id as string,
    title: row.title as string,
    messages,
    messageCount: (row.metadata as any)?.message_count ?? messages.length,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

/** Delete a chat session. */
export async function deleteChatSession(sessionId: string, ownerSeed: string): Promise<void> {
  const supabase = getSupabaseClient();
  const ownerUUID = stableUUID(ownerSeed);

  const { error } = await supabase
    .from("documents")
    .delete()
    .eq("id", sessionId)
    .eq("tenant_id", ownerUUID);

  if (error) throw new Error(`Failed to delete session: ${error.message}`);
}
