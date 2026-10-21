/**
 * NotificationBell -- floating bell icon with unread badge and dropdown panel.
 * Shows personal + broadcast notifications, allows marking read and deleting.
 * Includes a "New Notification" form for creating custom alerts.
 */
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, BellRing, X, Check, CheckCheck, Plus, ChevronRight,
  Megaphone, Dumbbell, Video, FileText, Trophy, AlertTriangle, Info,
  Trash2, ExternalLink
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

// -- Types ---------------------------------------------------------------------

type NotifType =
  | "drill_reminder"
  | "training_alert"
  | "team_announcement"
  | "video_ready"
  | "document_shared"
  | "achievement"
  | "system";

const TYPE_META: Record<NotifType, { icon: React.ReactNode; color: string; label: string }> = {
  drill_reminder:    { icon: <Dumbbell size={14} />,    color: "text-emerald-400",  label: "Drill Reminder" },
  training_alert:   { icon: <AlertTriangle size={14} />, color: "text-amber-400",   label: "Training Alert" },
  team_announcement:{ icon: <Megaphone size={14} />,    color: "text-blue-400",     label: "Announcement" },
  video_ready:      { icon: <Video size={14} />,        color: "text-purple-400",   label: "Video Ready" },
  document_shared:  { icon: <FileText size={14} />,     color: "text-cyan-400",     label: "Document" },
  achievement:      { icon: <Trophy size={14} />,       color: "text-yellow-400",   label: "Achievement" },
  system:           { icon: <Info size={14} />,         color: "text-slate-400",    label: "System" },
};

const TYPE_BG: Record<NotifType, string> = {
  drill_reminder:    "bg-emerald-500/10 border-emerald-500/20",
  training_alert:   "bg-amber-500/10 border-amber-500/20",
  team_announcement:"bg-blue-500/10 border-blue-500/20",
  video_ready:      "bg-purple-500/10 border-purple-500/20",
  document_shared:  "bg-cyan-500/10 border-cyan-500/20",
  achievement:      "bg-yellow-500/10 border-yellow-500/20",
  system:           "bg-slate-500/10 border-slate-500/20",
};

function timeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

// -- Create Notification Form --------------------------------------------------

function CreateNotifForm({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<NotifType>("drill_reminder");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkLabel, setLinkLabel] = useState("");

  const utils = trpc.useUtils();
  const create = trpc.notifications.create.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
      toast.success("Notification created!");
      onClose();
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    create.mutate({
      type,
      title: title.trim(),
      message: message.trim(),
      linkUrl: linkUrl.trim() || undefined,
      linkLabel: linkLabel.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-bold text-[#b0ff4b] uppercase tracking-wider">New Notification</span>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-white">
          <X size={14} />
        </button>
      </div>

      {/* Type selector */}
      <div className="grid grid-cols-4 gap-1">
        {(Object.keys(TYPE_META) as NotifType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`flex flex-col items-center gap-0.5 p-1.5 rounded text-[10px] border transition-all ${
              type === t
                ? "border-[#b0ff4b]/60 bg-[#b0ff4b]/10 text-[#b0ff4b]"
                : "border-white/10 bg-white/5 text-gray-400 hover:border-white/20"
            }`}
          >
            <span className={type === t ? "text-[#b0ff4b]" : TYPE_META[t].color}>
              {TYPE_META[t].icon}
            </span>
            <span className="leading-tight text-center">{TYPE_META[t].label.split(" ")[0]}</span>
          </button>
        ))}
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Notification title *"
        maxLength={255}
        required
        className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#b0ff4b]/50"
      />

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Message body *"
        rows={2}
        required
        className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#b0ff4b]/50 resize-none"
      />

      <div className="grid grid-cols-2 gap-2">
        <input
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          placeholder="Link URL (optional)"
          className="bg-white/5 border border-white/10 rounded px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#b0ff4b]/50"
        />
        <input
          value={linkLabel}
          onChange={(e) => setLinkLabel(e.target.value)}
          placeholder="Link label (optional)"
          className="bg-white/5 border border-white/10 rounded px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#b0ff4b]/50"
        />
      </div>

      <button
        type="submit"
        disabled={create.isPending || !title.trim() || !message.trim()}
        className="w-full bg-[#b0ff4b] text-black font-bold text-sm py-2 rounded hover:bg-[#c8ff6b] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {create.isPending ? "Sending…" : "Send Notification"}
      </button>
    </form>
  );
}

// -- Notification Item ---------------------------------------------------------

function NotifItem({
  notif,
  onMarkRead,
  onDelete,
}: {
  notif: {
    id: number;
    type: string;
    title: string;
    message: string;
    isRead: number;
    linkUrl?: string | null;
    linkLabel?: string | null;
    createdAt: Date | string;
    isBroadcast: number;
  };
  onMarkRead: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  const [, navigate] = useLocation();
  const meta = TYPE_META[notif.type as NotifType] ?? TYPE_META.system;
  const bg = TYPE_BG[notif.type as NotifType] ?? TYPE_BG.system;
  const isUnread = notif.isRead === 0;

  return (
    <div
      className={`relative p-3 border rounded-lg transition-all ${bg} ${
        isUnread ? "opacity-100" : "opacity-60"
      }`}
    >
      {/* Unread dot */}
      {isUnread && (
        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#b0ff4b] animate-pulse" />
      )}

      <div className="flex items-start gap-2 pr-4">
        <span className={`mt-0.5 flex-shrink-0 ${meta.color}`}>{meta.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className={`text-[10px] font-bold uppercase tracking-wide ${meta.color}`}>
              {meta.label}
            </span>
            {notif.isBroadcast === 1 && (
              <span className="text-[9px] bg-blue-500/20 text-blue-400 border border-blue-500/30 px-1 rounded">
                BROADCAST
              </span>
            )}
            <span className="text-[10px] text-gray-500 ml-auto">{timeAgo(notif.createdAt)}</span>
          </div>
          <p className="text-sm font-semibold text-white leading-tight">{notif.title}</p>
          <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{notif.message}</p>

          {notif.linkUrl && (
            <button
              onClick={() => {
                if (notif.linkUrl!.startsWith("/")) {
                  navigate(notif.linkUrl!);
                } else {
                  window.open(notif.linkUrl!, "_blank");
                }
                if (isUnread) onMarkRead(notif.id);
              }}
              className="mt-1.5 flex items-center gap-1 text-xs text-[#b0ff4b] hover:text-[#c8ff6b] transition-colors"
            >
              <ChevronRight size={10} />
              {notif.linkLabel ?? "View"}
              {!notif.linkUrl.startsWith("/") && <ExternalLink size={9} />}
            </button>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 mt-2 pt-2 border-t border-white/5">
        {isUnread && (
          <button
            onClick={() => onMarkRead(notif.id)}
            className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-emerald-400 transition-colors"
          >
            <Check size={10} /> Mark read
          </button>
        )}
        <button
          onClick={() => onDelete(notif.id)}
          className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-red-400 transition-colors ml-auto"
        >
          <Trash2 size={10} /> Delete
        </button>
      </div>
    </div>
  );
}

// -- Main Bell Component -------------------------------------------------------

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const utils = trpc.useUtils();

  // Auth guard -- only poll when the user is authenticated to prevent redirect loops
  const { data: meData } = trpc.auth.me.useQuery(undefined, { retry: false });
  const isAuthenticated = !!meData; // auth.me returns the user object directly (or null)

  const { data: countData } = trpc.notifications.unreadCount.useQuery(undefined, {
    enabled: isAuthenticated,
    refetchInterval: isAuthenticated ? 30000 : false,
  });

  const { data: notifList, isLoading } = trpc.notifications.list.useQuery(
    { limit: 50, unreadOnly },
    { enabled: isAuthenticated && open }
  );

  const markRead = trpc.notifications.markRead.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    },
  });

  const markAllRead = trpc.notifications.markRead.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
      toast.success("All notifications marked as read");
    },
  });

  const deleteNotif = trpc.notifications.delete.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
        setShowCreate(false);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const unreadCount = countData?.count ?? 0;
  const notifications = notifList ?? [];

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={() => { setOpen(!open); setShowCreate(false); }}
        className={`relative flex items-center justify-center w-9 h-9 rounded-lg border transition-all ${
          open
            ? "bg-[#b0ff4b]/10 border-[#b0ff4b]/40 text-[#b0ff4b]"
            : "bg-white/5 border-white/10 text-gray-300 hover:text-white hover:border-white/20"
        }`}
        title="Notifications"
      >
        {unreadCount > 0 ? (
          <BellRing size={16} className="animate-[wiggle_1s_ease-in-out_infinite]" />
        ) : (
          <Bell size={16} />
        )}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 flex items-center justify-center rounded-full bg-[#b0ff4b] text-black text-[9px] font-black px-0.5">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-11 w-80 max-h-[520px] bg-[#0d1117] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Bell size={14} className="text-[#b0ff4b]" />
                <span className="text-sm font-bold text-white">Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-xs bg-[#b0ff4b]/20 text-[#b0ff4b] border border-[#b0ff4b]/30 px-1.5 py-0.5 rounded-full font-bold">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllRead.mutate({})}
                    className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-emerald-400 transition-colors px-1.5 py-1 rounded"
                    title="Mark all as read"
                  >
                    <CheckCheck size={12} />
                    All read
                  </button>
                )}
                <button
                  onClick={() => { setShowCreate(!showCreate); }}
                  className={`flex items-center gap-1 text-[10px] px-1.5 py-1 rounded transition-colors ${
                    showCreate
                      ? "bg-[#b0ff4b]/10 text-[#b0ff4b]"
                      : "text-gray-400 hover:text-white"
                  }`}
                  title="Create notification"
                >
                  <Plus size={12} />
                  New
                </button>
              </div>
            </div>

            {/* Create form */}
            <AnimatePresence>
              {showCreate && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-b border-white/10 overflow-hidden flex-shrink-0"
                >
                  <CreateNotifForm onClose={() => setShowCreate(false)} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Filter tabs */}
            <div className="flex gap-1 px-3 py-2 border-b border-white/5 flex-shrink-0">
              <button
                onClick={() => setUnreadOnly(false)}
                className={`text-xs px-2 py-0.5 rounded transition-colors ${
                  !unreadOnly ? "bg-white/10 text-white" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setUnreadOnly(true)}
                className={`text-xs px-2 py-0.5 rounded transition-colors ${
                  unreadOnly ? "bg-white/10 text-white" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                Unread {unreadCount > 0 && `(${unreadCount})`}
              </button>
            </div>

            {/* Notification list */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {isLoading ? (
                <div className="flex items-center justify-center py-8 text-gray-500 text-sm">
                  Loading…
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                  <Bell size={28} className="text-gray-600" />
                  <p className="text-sm text-gray-500">
                    {unreadOnly ? "No unread notifications" : "No notifications yet"}
                  </p>
                  <button
                    onClick={() => setShowCreate(true)}
                    className="text-xs text-[#b0ff4b] hover:underline"
                  >
                    Create your first notification &rarr;
                  </button>
                </div>
              ) : (
                notifications.map((n) => (
                  <NotifItem
                    key={n.id}
                    notif={n}
                    onMarkRead={(id) => markRead.mutate({ id })}
                    onDelete={(id) => deleteNotif.mutate({ id })}
                  />
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="px-4 py-2 border-t border-white/10 flex-shrink-0">
                <p className="text-[10px] text-gray-600 text-center">
                  {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
                  {unreadCount > 0 ? ` . ${unreadCount} unread` : " . all read"}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
