/**
 * AI Coach -- Cone Drill Builder
 * Claude claude-3-5-sonnet powered sports performance assistant with live web browsing.
 * Coaches can ask drill questions; Claude searches the web and returns cited answers.
 */
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Bot, User, Globe, Search, FileText, Trash2,
  ChevronLeft, Loader2, Zap, RefreshCw, Copy, Check,
  ChevronDown, ChevronUp, ExternalLink, Sparkles, Brain,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";

// -- Types ---------------------------------------------------------------------

type Role = "user" | "assistant" | "system";

interface Message {
  id: string;
  role: Role;
  content: string;
  toolCalls?: Array<{ tool: string; input: Record<string, string>; result: string }>;
  isLoading?: boolean;
  timestamp: Date;
}

// -- Suggested prompts ---------------------------------------------------------

const SUGGESTED_PROMPTS = [
  { icon: "🏈", text: "What are the best 5-10-5 shuttle drill coaching cues for NFL Combine prep?" },
  { icon: "⚡", text: "Find the latest research on change-of-direction speed training for WRs" },
  { icon: "🏀", text: "What plyometric progressions improve first-step quickness for basketball guards?" },
  { icon: "🎯", text: "Compare the L-Drill vs T-Drill for DB footwork development" },
  { icon: "🦵", text: "What are the most common errors in the pro agility drill and how to fix them?" },
  { icon: "📊", text: "Find sports science research on deceleration mechanics and injury prevention" },
];

// -- Helpers -------------------------------------------------------------------

function genId() {
  return Math.random().toString(36).slice(2, 10);
}

function formatTime(d: Date) {
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Simple markdown-ish renderer (bold, inline code, links, line breaks)
function renderMarkdown(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    // Headings
    if (line.startsWith("### ")) return <h3 key={i} className="text-base font-bold text-white mt-3 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-lg font-bold text-white mt-4 mb-1">{line.slice(3)}</h2>;
    if (line.startsWith("# ")) return <h1 key={i} className="text-xl font-bold text-white mt-4 mb-2">{line.slice(2)}</h1>;
    // Bullet points
    if (line.startsWith("- ") || line.startsWith("* ")) {
      return (
        <div key={i} className="flex gap-2 my-0.5">
          <span className="text-emerald-400 mt-1 shrink-0">*</span>
          <span>{inlineFormat(line.slice(2))}</span>
        </div>
      );
    }
    // Numbered list
    if (/^\d+\.\s/.test(line)) {
      const [num, ...rest] = line.split(". ");
      return (
        <div key={i} className="flex gap-2 my-0.5">
          <span className="text-emerald-400 shrink-0 font-mono text-sm">{num}.</span>
          <span>{inlineFormat(rest.join(". "))}</span>
        </div>
      );
    }
    // Empty line -> spacer
    if (line.trim() === "") return <div key={i} className="h-2" />;
    // Normal paragraph
    return <p key={i} className="my-0.5 leading-relaxed">{inlineFormat(line)}</p>;
  });
}

function inlineFormat(text: string) {
  // Split on bold (**text**), inline code (`code`), and URLs
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)]+)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="font-bold text-white">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={i} className="px-1 py-0.5 rounded bg-white/10 text-emerald-300 font-mono text-sm">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith("http")) {
      const domain = (() => { try { return new URL(part).hostname; } catch { return part.slice(0, 30); } })();
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 text-sky-400 hover:text-sky-300 underline underline-offset-2 transition-colors">
          {domain}<ExternalLink size={10} className="inline" />
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

// -- Component -----------------------------------------------------------------

export default function AICoach() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [enableWebSearch, setEnableWebSearch] = useState(true);
  const [expandedTools, setExpandedTools] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const chatMutation = trpc.claude.chat.useMutation({
    onError: (err) => {
      setMessages((prev) => prev.filter((m) => !m.isLoading));
      toast.error(`AI error: ${err.message}`);
    },
  });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  const sendMessage = useCallback(async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content) return;
    setInput("");

    const userMsg: Message = { id: genId(), role: "user", content, timestamp: new Date() };
    const loadingMsg: Message = { id: genId(), role: "assistant", content: "", isLoading: true, timestamp: new Date() };

    setMessages((prev) => [...prev, userMsg, loadingMsg]);

    // Build conversation history for API (exclude loading placeholder)
    const history = [...messages, userMsg]
      .filter((m) => m.role === "user" || (m.role === "assistant" && !m.isLoading))
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

    try {
      const result = await chatMutation.mutateAsync({
        messages: history,
        enableWebSearch,
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.isLoading
            ? { ...m, content: result.response, toolCalls: result.toolCalls, isLoading: false }
            : m
        )
      );
    } catch {
      // error handled by onError
    }
  }, [input, messages, enableWebSearch, chatMutation]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const copyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const clearChat = () => {
    setMessages([]);
    toast.success("Chat cleared");
  };

  const toggleToolExpand = (id: string) => {
    setExpandedTools((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-screen bg-[#080d16] text-white overflow-hidden">
      {/* -- Header -- */}
      <header className="shrink-0 border-b border-white/10 bg-[#0a0f1a]/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/simulator">
            <button className="flex items-center gap-1.5 text-sm text-white/60 hover:text-white transition-colors">
              <ChevronLeft size={16} />
              Simulator
            </button>
          </Link>

          <div className="flex items-center gap-2 flex-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shrink-0">
              <Brain size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight leading-none">AI Coach</h1>
              <p className="text-[10px] text-white/40 leading-none mt-0.5">Claude claude-3-5-sonnet . Web Research</p>
            </div>
          </div>

          {/* Web search toggle */}
          <button
            onClick={() => setEnableWebSearch((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border
              ${enableWebSearch
                ? "bg-sky-500/15 border-sky-500/40 text-sky-300"
                : "bg-white/5 border-white/10 text-white/40"}`}
          >
            <Globe size={12} />
            Web {enableWebSearch ? "ON" : "OFF"}
          </button>

          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
              title="Clear chat"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </header>

      {/* -- Messages -- */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {/* Welcome / empty state */}
          <AnimatePresence>
            {isEmpty && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center gap-6 py-12"
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center shadow-2xl shadow-purple-900/50">
                  <Sparkles size={36} className="text-white" />
                </div>
                <div className="text-center">
                  <h2 className="text-2xl font-bold mb-2">AI Drill Coach</h2>
                  <p className="text-white/50 max-w-md text-sm leading-relaxed">
                    Powered by Claude claude-3-5-sonnet with live web browsing. Ask about drills, training science,
                    coaching cues, or anything sports performance -- I'll research the web for you.
                  </p>
                </div>

                {/* Capability badges */}
                <div className="flex flex-wrap gap-2 justify-center">
                  {[
                    { icon: <Brain size={12} />, label: "Claude claude-3-5-sonnet", color: "violet" },
                    { icon: <Globe size={12} />, label: "Live Web Search", color: "sky" },
                    { icon: <FileText size={12} />, label: "Page Reading", color: "emerald" },
                    { icon: <Zap size={12} />, label: "Instant Answers", color: "amber" },
                  ].map(({ icon, label, color }) => (
                    <span key={label} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium
                      bg-${color}-500/10 border border-${color}-500/20 text-${color}-300`}>
                      {icon}{label}
                    </span>
                  ))}
                </div>

                {/* Suggested prompts */}
                <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p.text}
                      onClick={() => sendMessage(p.text)}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-left text-sm text-white/70 hover:text-white transition-all group"
                    >
                      <span className="text-base shrink-0">{p.icon}</span>
                      <span className="leading-snug">{p.text}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Message list */}
          <div className="space-y-6">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                expandedTools={expandedTools}
                onToggleTool={toggleToolExpand}
                onCopy={copyMessage}
                copiedId={copiedId}
              />
            ))}
          </div>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* -- Input bar -- */}
      <div className="shrink-0 border-t border-white/10 bg-[#0a0f1a]/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className={`flex gap-3 items-end rounded-2xl border transition-all p-3
            ${chatMutation.isPending
              ? "border-violet-500/40 bg-violet-500/5"
              : "border-white/15 bg-white/5 focus-within:border-violet-500/50 focus-within:bg-violet-500/5"}`}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about drills, training science, coaching cues… (Enter to send, Shift+Enter for newline)"
              rows={1}
              disabled={chatMutation.isPending}
              className="flex-1 bg-transparent text-sm text-white placeholder-white/30 focus:outline-none resize-none leading-relaxed"
              style={{ minHeight: "24px" }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || chatMutation.isPending}
              className="shrink-0 w-9 h-9 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:bg-white/10 disabled:text-white/30 text-white flex items-center justify-center transition-all"
            >
              {chatMutation.isPending
                ? <Loader2 size={16} className="animate-spin" />
                : <Send size={16} />}
            </button>
          </div>
          <p className="text-[10px] text-white/25 text-center mt-2">
            Claude may make mistakes. Verify important coaching decisions with certified professionals.
          </p>
        </div>
      </div>
    </div>
  );
}

// -- MessageBubble -------------------------------------------------------------

function MessageBubble({
  msg,
  expandedTools,
  onToggleTool,
  onCopy,
  copiedId,
}: {
  msg: Message;
  expandedTools: Set<string>;
  onToggleTool: (id: string) => void;
  onCopy: (id: string, content: string) => void;
  copiedId: string | null;
}) {
  const isUser = msg.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center
        ${isUser
          ? "bg-gradient-to-br from-emerald-500 to-teal-600"
          : "bg-gradient-to-br from-violet-600 to-purple-800"}`}>
        {isUser ? <User size={14} className="text-white" /> : <Bot size={14} className="text-white" />}
      </div>

      <div className={`flex flex-col gap-2 max-w-[85%] ${isUser ? "items-end" : "items-start"}`}>
        {/* Tool calls indicator */}
        {!isUser && msg.toolCalls && msg.toolCalls.length > 0 && (
          <div className="w-full space-y-1.5">
            {msg.toolCalls.map((tc, i) => {
              const toolKey = `${msg.id}-${i}`;
              const isExpanded = expandedTools.has(toolKey);
              const isSearch = tc.tool === "web_search";
              return (
                <div key={toolKey} className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
                  <button
                    onClick={() => onToggleTool(toolKey)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/60 hover:text-white/80 transition-colors"
                  >
                    {isSearch
                      ? <Search size={12} className="text-sky-400 shrink-0" />
                      : <FileText size={12} className="text-emerald-400 shrink-0" />}
                    <span className="flex-1 text-left truncate">
                      {isSearch ? `Searched: "${tc.input.query}"` : `Read: ${tc.input.url?.slice(0, 60)}…`}
                    </span>
                    {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>
                  {isExpanded && (
                    <div className="px-3 pb-3 text-xs text-white/40 font-mono leading-relaxed border-t border-white/10 pt-2 max-h-40 overflow-y-auto">
                      {tc.result}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Message bubble */}
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed
          ${isUser
            ? "bg-emerald-600/20 border border-emerald-500/30 text-white"
            : "bg-white/5 border border-white/10 text-white/90"}`}>
          {msg.isLoading ? (
            <div className="flex items-center gap-2 text-white/50">
              <Loader2 size={14} className="animate-spin text-violet-400" />
              <span className="text-xs">
                {msg.toolCalls && msg.toolCalls.length > 0
                  ? "Analyzing research…"
                  : "Thinking…"}
              </span>
            </div>
          ) : isUser ? (
            <p>{msg.content}</p>
          ) : (
            <div className="prose-sm">{renderMarkdown(msg.content)}</div>
          )}
        </div>

        {/* Footer: time + copy */}
        {!msg.isLoading && (
          <div className={`flex items-center gap-2 px-1 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
            <span className="text-[10px] text-white/25">{formatTime(msg.timestamp)}</span>
            {!isUser && (
              <button
                onClick={() => onCopy(msg.id, msg.content)}
                className="p-1 rounded hover:bg-white/10 text-white/25 hover:text-white/60 transition-colors"
                title="Copy response"
              >
                {copiedId === msg.id ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
