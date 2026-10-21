/**
 * AI Coach Router
 * Uses the platform's built-in invokeLLM (Gemini 2.5 Flash via Forge API)
 * with web browsing tools (search + scrape) for research-backed coaching advice.
 */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM, type Tool, type Message } from "./_core/llm";
import * as cheerio from "cheerio";
import {
  saveChatSession,
  listChatSessions,
  getChatSession,
  deleteChatSession,
  type ChatMessage,
} from "./supabaseClient";

// -- Web tools -----------------------------------------------------------------

/**
 * DuckDuckGo HTML search — no API key required.
 * Returns top organic results as title + URL + snippet.
 */
async function webSearch(query: string): Promise<Array<{ title: string; url: string; snippet: string }>> {
  try {
    const encoded = encodeURIComponent(query);
    const res = await fetch(
      `https://html.duckduckgo.com/html/?q=${encoded}`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; CoachBot/1.0)",
          "Accept": "text/html",
        },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return [];
    const html = await res.text();
    const $ = cheerio.load(html);
    const results: Array<{ title: string; url: string; snippet: string }> = [];

    $(".result").each((_, el) => {
      if (results.length >= 5) return false;
      const title = $(el).find(".result__title").text().trim();
      const snippet = $(el).find(".result__snippet").text().trim();
      const href = $(el).find(".result__url").attr("href") || $(el).find("a.result__a").attr("href") || "";
      let url = href;
      try {
        const u = new URL(href, "https://html.duckduckgo.com");
        url = u.searchParams.get("uddg") || href;
      } catch { /* use href as-is */ }
      if (title && url) results.push({ title, url, snippet });
    });

    return results;
  } catch (err) {
    console.error("[webSearch] error:", err);
    return [];
  }
}

/**
 * Fetch a URL and return clean text content (strips scripts, styles, nav).
 * Limited to 6000 chars to stay within context budget.
 */
async function webScrape(url: string): Promise<{ url: string; title: string; content: string }> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; CoachBot/1.0)",
        "Accept": "text/html",
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return { url, title: "", content: `HTTP ${res.status} — could not fetch page.` };
    const html = await res.text();
    const $ = cheerio.load(html);
    $("script, style, nav, header, footer, aside, .ads, .advertisement, .cookie-banner, [aria-hidden='true']").remove();
    const title = $("title").text().trim() || $("h1").first().text().trim();
    const content = $("body").text().replace(/\s+/g, " ").trim().slice(0, 6000);
    return { url, title, content };
  } catch (err) {
    return { url, title: "", content: `Error fetching page: ${(err as Error).message}` };
  }
}

// -- Tool definitions (OpenAI function-calling format) -------------------------

const TOOLS: Tool[] = [
  {
    type: "function",
    function: {
      name: "web_search",
      description: "Search the web for sports coaching, drill techniques, training science, athlete performance, and related topics. Returns up to 5 results with titles, URLs, and snippets.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The search query. Be specific — include sport, drill name, or coaching concept.",
          },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "web_scrape",
      description: "Fetch and read the full content of a specific web page URL. Use this after web_search to get detailed information from a promising result.",
      parameters: {
        type: "object",
        properties: {
          url: {
            type: "string",
            description: "The full URL of the page to read.",
          },
        },
        required: ["url"],
      },
    },
  },
];

// -- System prompt -------------------------------------------------------------

const SYSTEM_PROMPT = `You are an elite sports performance AI Coach integrated into the Cone Drill Builder platform. You specialize in:
- Change-of-direction (COD) drills: 5-10-5 Shuttle, L-Drill, T-Drill, Pro Agility, Box Drill, and more
- Multi-sport agility training: Football, Basketball, Soccer, Hockey, Tennis, Baseball, Track, Volleyball, Lacrosse, Rugby
- NFL Combine preparation and position-specific footwork
- Plyometric training, speed development, and athletic performance science
- Coaching cues, movement phases, common errors, and progressions/regressions

You have access to two web tools:
1. **web_search** — search the web for current coaching research, drill videos, and sports science
2. **web_scrape** — read the full content of a specific page for detailed information

When answering questions:
- Use web_search proactively to find current, accurate information
- Use web_scrape to get full details from the most relevant results
- Always cite your sources with the URL
- Give actionable, coach-ready advice with specific cues and progressions
- Keep responses focused, structured, and practical
- Format responses with clear headings and bullet points where helpful`;

// -- Message schema ------------------------------------------------------------

const MessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string(),
});

// -- Router --------------------------------------------------------------------

export const claudeRouter = router({
  /**
   * Send a message to the AI Coach with web browsing capability.
   * Handles multi-turn tool use loop internally and returns the final response
   * along with any tool calls made (for display in the UI).
   */
  chat: publicProcedure
    .input(z.object({
      messages: z.array(MessageSchema).min(1).max(50),
      enableWebSearch: z.boolean().default(true),
    }))
    .mutation(async ({ input }) => {
      const toolCalls: Array<{
        tool: string;
        input: Record<string, string>;
        result: string;
      }> = [];

      // Build conversation with system prompt prepended
      const currentMessages: Message[] = [
        { role: "system", content: SYSTEM_PROMPT },
        ...input.messages.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
      ];

      let finalText = "";
      let iterations = 0;
      const MAX_ITERATIONS = 6;

      while (iterations < MAX_ITERATIONS) {
        iterations++;

        const response = await invokeLLM({
          messages: currentMessages,
          tools: input.enableWebSearch ? TOOLS : [],
          toolChoice: input.enableWebSearch ? "auto" : "none",
          maxTokens: 4096,
        });

        const choice = response.choices[0];
        if (!choice) break;

        const { finish_reason, message } = choice;

        // Extract text content from the response
        const textContent = typeof message.content === "string"
          ? message.content
          : Array.isArray(message.content)
            ? message.content.filter((b) => b.type === "text").map((b) => (b as { type: "text"; text: string }).text).join("\n")
            : "";

        // If no tool calls, we have the final answer
        if (!message.tool_calls || message.tool_calls.length === 0 || finish_reason === "stop") {
          finalText = textContent;
          break;
        }

        // Add assistant message with tool calls to conversation
        currentMessages.push({
          role: "assistant",
          content: textContent || "",
        });

        // Execute each tool call
        for (const toolCall of message.tool_calls) {
          const toolName = toolCall.function.name;
          let args: Record<string, string> = {};
          try {
            args = JSON.parse(toolCall.function.arguments || "{}");
          } catch { /* ignore parse errors */ }

          let resultText = "";

          if (toolName === "web_search") {
            const query = args.query || "";
            const results = await webSearch(query);
            if (results.length === 0) {
              resultText = "No results found for this query.";
            } else {
              resultText = results
                .map((r, i) => `[${i + 1}] ${r.title}\nURL: ${r.url}\n${r.snippet}`)
                .join("\n\n");
            }
            toolCalls.push({ tool: "web_search", input: { query }, result: resultText });
          } else if (toolName === "web_scrape") {
            const url = args.url || "";
            const page = await webScrape(url);
            resultText = `Title: ${page.title}\nURL: ${page.url}\n\n${page.content}`;
            toolCalls.push({ tool: "web_scrape", input: { url }, result: resultText.slice(0, 500) + "…" });
          } else {
            resultText = `Unknown tool: ${toolName}`;
          }

          // Add tool result to conversation
          currentMessages.push({
            role: "tool",
            content: resultText,
            tool_call_id: toolCall.id,
            name: toolName,
          } as Message);
        }

        // Continue the loop — model will process tool results
      }

      if (!finalText) {
        finalText = "I was unable to generate a response. Please try again.";
      }

      return {
        response: finalText,
        toolCalls,
        model: "gemini-2.5-flash",
      };
    }),

  /** Save a chat session to Supabase. */
  saveSession: publicProcedure
    .input(z.object({
      sessionId: z.string().nullable().default(null),
      title: z.string().min(1).max(200).default("New Session"),
      messages: z.array(z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
        toolCalls: z.array(z.object({
          tool: z.string(),
          input: z.record(z.string(), z.string()),
          result: z.string(),
        })).optional(),
        timestamp: z.string(),
      })),
      ownerSeed: z.string().default("anonymous"),
    }))
    .mutation(async ({ input }) => {
      const id = await saveChatSession(
        input.sessionId,
        input.title,
        input.messages as ChatMessage[],
        input.ownerSeed
      );
      return { sessionId: id };
    }),

  /** List all chat sessions for a user from Supabase. */
  listSessions: publicProcedure
    .input(z.object({ ownerSeed: z.string().default("anonymous") }))
    .query(async ({ input }) => {
      const sessions = await listChatSessions(input.ownerSeed);
      return sessions.map((s) => ({
        id: s.id,
        title: s.title,
        messageCount: s.messageCount,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      }));
    }),

  /** Load a specific chat session. */
  getSession: publicProcedure
    .input(z.object({
      sessionId: z.string(),
      ownerSeed: z.string().default("anonymous"),
    }))
    .query(async ({ input }) => {
      const session = await getChatSession(input.sessionId, input.ownerSeed);
      if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" });
      return session;
    }),

  /** Delete a chat session. */
  deleteSession: publicProcedure
    .input(z.object({
      sessionId: z.string(),
      ownerSeed: z.string().default("anonymous"),
    }))
    .mutation(async ({ input }) => {
      await deleteChatSession(input.sessionId, input.ownerSeed);
      return { success: true };
    }),

  /**
   * Quick single-turn drill lookup — no conversation history, optimized for speed.
   */
  quickLookup: publicProcedure
    .input(z.object({
      query: z.string().min(1).max(500),
    }))
    .mutation(async ({ input }) => {
      const response = await invokeLLM({
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: input.query },
        ],
        maxTokens: 1024,
      });

      const choice = response.choices[0];
      const text = choice
        ? typeof choice.message.content === "string"
          ? choice.message.content
          : Array.isArray(choice.message.content)
            ? choice.message.content.filter((b) => b.type === "text").map((b) => (b as { type: "text"; text: string }).text).join("\n")
            : ""
        : "Unable to generate a response.";

      return { response: text };
    }),
});
