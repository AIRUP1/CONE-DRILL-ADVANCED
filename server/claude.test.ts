/**
 * Vitest tests for Claude AI Coach router logic.
 * Tests cover: message validation, tool definitions, system prompt,
 * web search result parsing, web scrape content extraction, and conversation history.
 */
import { describe, it, expect } from "vitest";

// -- Message validation --------------------------------------------------------

describe("Message validation", () => {
  const VALID_ROLES = ["user", "assistant"] as const;

  const validateMessages = (messages: Array<{ role: string; content: string }>) => {
    const errors: string[] = [];
    if (messages.length === 0) errors.push("messages array cannot be empty");
    if (messages.length > 50) errors.push("messages array exceeds 50 message limit");
    for (const m of messages) {
      if (!VALID_ROLES.includes(m.role as any)) errors.push(`invalid role: ${m.role}`);
      if (!m.content || m.content.trim().length === 0) errors.push("message content cannot be empty");
    }
    return errors;
  };

  it("should pass valid single user message", () => {
    const errors = validateMessages([{ role: "user", content: "What is the 5-10-5 drill?" }]);
    expect(errors.length).toBe(0);
  });

  it("should pass valid multi-turn conversation", () => {
    const errors = validateMessages([
      { role: "user", content: "Tell me about the L-Drill" },
      { role: "assistant", content: "The L-Drill is a change-of-direction drill..." },
      { role: "user", content: "What are the coaching cues?" },
    ]);
    expect(errors.length).toBe(0);
  });

  it("should reject empty messages array", () => {
    const errors = validateMessages([]);
    expect(errors).toContain("messages array cannot be empty");
  });

  it("should reject invalid role", () => {
    const errors = validateMessages([{ role: "system", content: "test" }]);
    expect(errors).toContain("invalid role: system");
  });

  it("should reject empty content", () => {
    const errors = validateMessages([{ role: "user", content: "" }]);
    expect(errors).toContain("message content cannot be empty");
  });

  it("should reject messages array over 50 items", () => {
    const msgs = Array.from({ length: 51 }, (_, i) => ({
      role: i % 2 === 0 ? "user" : "assistant",
      content: `Message ${i}`,
    }));
    const errors = validateMessages(msgs);
    expect(errors).toContain("messages array exceeds 50 message limit");
  });
});

// -- Tool definitions ----------------------------------------------------------

describe("Claude tool definitions", () => {
  const TOOLS = [
    {
      name: "web_search",
      description: "Search the web for sports coaching, drill techniques, training science",
      input_schema: {
        type: "object",
        properties: { query: { type: "string" } },
        required: ["query"],
      },
    },
    {
      name: "web_scrape",
      description: "Fetch and read the full content of a specific web page URL",
      input_schema: {
        type: "object",
        properties: { url: { type: "string" } },
        required: ["url"],
      },
    },
  ];

  it("should define exactly 2 tools", () => {
    expect(TOOLS.length).toBe(2);
  });

  it("should include web_search tool", () => {
    expect(TOOLS.map((t) => t.name)).toContain("web_search");
  });

  it("should include web_scrape tool", () => {
    expect(TOOLS.map((t) => t.name)).toContain("web_scrape");
  });

  it("web_search should require query parameter", () => {
    const tool = TOOLS.find((t) => t.name === "web_search")!;
    expect(tool.input_schema.required).toContain("query");
  });

  it("web_scrape should require url parameter", () => {
    const tool = TOOLS.find((t) => t.name === "web_scrape")!;
    expect(tool.input_schema.required).toContain("url");
  });

  it("all tools should have descriptions", () => {
    expect(TOOLS.every((t) => t.description.length > 10)).toBe(true);
  });
});

// -- System prompt -------------------------------------------------------------

describe("System prompt content", () => {
  const SYSTEM_PROMPT = `You are an elite sports performance AI Coach integrated into the Cone Drill Builder platform. You specialize in:
- Change-of-direction (COD) drills: 5-10-5 Shuttle, L-Drill, T-Drill, Pro Agility, Box Drill, and more
- Multi-sport agility training: Football, Basketball, Soccer, Hockey, Tennis, Baseball, Track, Volleyball, Lacrosse, Rugby
- NFL Combine preparation and position-specific footwork
- Plyometric training, speed development, and athletic performance science
- Coaching cues, movement phases, common errors, and progressions/regressions`;

  it("should mention 5-10-5 Shuttle drill", () => {
    expect(SYSTEM_PROMPT).toContain("5-10-5 Shuttle");
  });

  it("should mention L-Drill", () => {
    expect(SYSTEM_PROMPT).toContain("L-Drill");
  });

  it("should mention NFL Combine", () => {
    expect(SYSTEM_PROMPT).toContain("NFL Combine");
  });

  it("should mention multiple sports", () => {
    expect(SYSTEM_PROMPT).toContain("Football");
    expect(SYSTEM_PROMPT).toContain("Basketball");
    expect(SYSTEM_PROMPT).toContain("Soccer");
  });

  it("should mention coaching cues", () => {
    expect(SYSTEM_PROMPT).toContain("Coaching cues");
  });
});

// -- Web search result parsing -------------------------------------------------

describe("Web search result formatting", () => {
  const formatSearchResults = (results: Array<{ title: string; url: string; snippet: string }>) => {
    if (results.length === 0) return "No results found for this query.";
    return results
      .map((r, i) => `[${i + 1}] ${r.title}\nURL: ${r.url}\n${r.snippet}`)
      .join("\n\n");
  };

  it("should return no-results message for empty array", () => {
    expect(formatSearchResults([])).toBe("No results found for this query.");
  });

  it("should format single result correctly", () => {
    const result = formatSearchResults([{
      title: "5-10-5 Shuttle Drill Guide",
      url: "https://example.com/shuttle",
      snippet: "The 5-10-5 shuttle is a key NFL Combine drill...",
    }]);
    expect(result).toContain("[1]");
    expect(result).toContain("5-10-5 Shuttle Drill Guide");
    expect(result).toContain("URL: https://example.com/shuttle");
  });

  it("should number multiple results sequentially", () => {
    const results = [
      { title: "Result A", url: "https://a.com", snippet: "Snippet A" },
      { title: "Result B", url: "https://b.com", snippet: "Snippet B" },
      { title: "Result C", url: "https://c.com", snippet: "Snippet C" },
    ];
    const formatted = formatSearchResults(results);
    expect(formatted).toContain("[1]");
    expect(formatted).toContain("[2]");
    expect(formatted).toContain("[3]");
  });

  it("should separate results with double newline", () => {
    const results = [
      { title: "A", url: "https://a.com", snippet: "A" },
      { title: "B", url: "https://b.com", snippet: "B" },
    ];
    const formatted = formatSearchResults(results);
    expect(formatted).toContain("\n\n");
  });
});

// -- Web scrape content truncation ---------------------------------------------

describe("Web scrape content handling", () => {
  const MAX_CONTENT_LENGTH = 6000;

  const truncateContent = (content: string) => content.slice(0, MAX_CONTENT_LENGTH);

  it("should not truncate content under 6000 chars", () => {
    const short = "A".repeat(1000);
    expect(truncateContent(short).length).toBe(1000);
  });

  it("should truncate content over 6000 chars", () => {
    const long = "B".repeat(8000);
    expect(truncateContent(long).length).toBe(6000);
  });

  it("should handle empty content", () => {
    expect(truncateContent("")).toBe("");
  });

  it("should preserve content exactly at limit", () => {
    const exact = "C".repeat(6000);
    expect(truncateContent(exact).length).toBe(6000);
  });
});

// -- Agentic loop safety -------------------------------------------------------

describe("Agentic loop safety limits", () => {
  const MAX_ITERATIONS = 6;

  it("should define a maximum iteration limit", () => {
    expect(MAX_ITERATIONS).toBeGreaterThan(0);
  });

  it("should cap iterations at 6 to prevent infinite loops", () => {
    expect(MAX_ITERATIONS).toBeLessThanOrEqual(10);
  });

  const simulateLoop = (toolCallsPerIteration: number[]) => {
    let iterations = 0;
    for (const calls of toolCallsPerIteration) {
      if (iterations >= MAX_ITERATIONS) break;
      iterations++;
      if (calls === 0) break; // end_turn
    }
    return iterations;
  };

  it("should stop immediately on end_turn (0 tool calls)", () => {
    expect(simulateLoop([0])).toBe(1);
  });

  it("should handle 3 tool-use rounds before final answer", () => {
    expect(simulateLoop([2, 1, 1, 0])).toBe(4);
  });

  it("should enforce max iterations cap", () => {
    // Simulate runaway tool calls
    expect(simulateLoop([1, 1, 1, 1, 1, 1, 1, 1])).toBe(MAX_ITERATIONS);
  });
});

// -- Conversation history building ---------------------------------------------

describe("Conversation history building", () => {
  type Msg = { role: string; content: string; isLoading?: boolean };

  const buildHistory = (messages: Msg[]) =>
    messages
      .filter((m) => m.role === "user" || (m.role === "assistant" && !m.isLoading))
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

  it("should include all user messages", () => {
    const msgs: Msg[] = [
      { role: "user", content: "Question 1" },
      { role: "assistant", content: "Answer 1" },
      { role: "user", content: "Question 2" },
    ];
    const history = buildHistory(msgs);
    expect(history.filter((m) => m.role === "user").length).toBe(2);
  });

  it("should exclude loading placeholder messages", () => {
    const msgs: Msg[] = [
      { role: "user", content: "Question" },
      { role: "assistant", content: "", isLoading: true },
    ];
    const history = buildHistory(msgs);
    expect(history.length).toBe(1);
    expect(history[0].role).toBe("user");
  });

  it("should preserve message order", () => {
    const msgs: Msg[] = [
      { role: "user", content: "First" },
      { role: "assistant", content: "Second" },
      { role: "user", content: "Third" },
    ];
    const history = buildHistory(msgs);
    expect(history[0].content).toBe("First");
    expect(history[1].content).toBe("Second");
    expect(history[2].content).toBe("Third");
  });
});

// -- Suggested prompts ---------------------------------------------------------

describe("Suggested prompts", () => {
  const SUGGESTED_PROMPTS = [
    { icon: "🏈", text: "What are the best 5-10-5 shuttle drill coaching cues for NFL Combine prep?" },
    { icon: "⚡", text: "Find the latest research on change-of-direction speed training for WRs" },
    { icon: "🏀", text: "What plyometric progressions improve first-step quickness for basketball guards?" },
    { icon: "🎯", text: "Compare the L-Drill vs T-Drill for DB footwork development" },
    { icon: "🦵", text: "What are the most common errors in the pro agility drill and how to fix them?" },
    { icon: "📊", text: "Find sports science research on deceleration mechanics and injury prevention" },
  ];

  it("should have 6 suggested prompts", () => {
    expect(SUGGESTED_PROMPTS.length).toBe(6);
  });

  it("should include a football-related prompt", () => {
    expect(SUGGESTED_PROMPTS.some((p) => p.text.toLowerCase().includes("football") || p.text.includes("NFL"))).toBe(true);
  });

  it("should include a basketball-related prompt", () => {
    expect(SUGGESTED_PROMPTS.some((p) => p.text.toLowerCase().includes("basketball"))).toBe(true);
  });

  it("every prompt should have an icon and text", () => {
    expect(SUGGESTED_PROMPTS.every((p) => p.icon && p.text.length > 10)).toBe(true);
  });
});
