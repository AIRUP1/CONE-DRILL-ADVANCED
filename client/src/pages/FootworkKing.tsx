// ============================================================
// FootworkKing -- Rischad Whitfield Integration Page
// Features:
//   * Coach profile card with philosophy
//   * Position-filtered video library (YouTube embeds)
//   * Drill cards linked to simulator
//   * "Footwork King Method" movement principles
// ============================================================

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  Play, ExternalLink, ChevronLeft, Star, Users, Youtube,
  Zap, Target, TrendingUp, Award, BookOpen, ArrowRight
} from "lucide-react";
import {
  FK_COACH,
  FK_VIDEOS,
  FK_POSITIONS,
  FK_POSITION_ICONS,
  FK_POSITION_COLORS,
  type FKPosition,
  type FKVideo,
} from "@/lib/footworkKingData";

// -- Video Card -----------------------------------------------
function VideoCard({ video, onPlay }: { video: FKVideo; onPlay: (v: FKVideo) => void }) {
  const color = FK_POSITION_COLORS[video.position];
  const icon = FK_POSITION_ICONS[video.position];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-[#0d1a0d] border border-white/8 rounded-xl overflow-hidden cursor-pointer hover:border-white/20 transition-all duration-300"
      onClick={() => onPlay(video)}
    >
      {/* Thumbnail area */}
      <div
        className="relative w-full aspect-video flex items-center justify-center overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${color}18, #0d1a0d)` }}
      >
        {/* YouTube thumbnail */}
        <img
          src={`https://img.youtube.com/vi/${video.youtubeId}/mqdefault.jpg`}
          alt={video.title}
          className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        {/* Play button overlay */}
        <div className="relative z-10 w-12 h-12 rounded-full bg-black/60 border-2 border-white/40 flex items-center justify-center group-hover:bg-red-600/80 group-hover:border-red-400 transition-all duration-300">
          <Play size={20} fill="white" className="text-white ml-1" />
        </div>
        {/* Duration badge */}
        {video.duration && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            {video.duration}
          </span>
        )}
        {/* Views badge */}
        {video.views && (
          <span className="absolute bottom-2 left-2 bg-black/80 text-white/70 text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1">
            <Users size={9} /> {video.views}
          </span>
        )}
      </div>

      {/* Card body */}
      <div className="p-3">
        {/* Position badge */}
        <div className="flex items-center gap-2 mb-2">
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: color + "22", color, border: `1px solid ${color}44` }}
          >
            {icon} {video.position}
          </span>
        </div>
        <h3 className="text-white text-xs font-semibold leading-tight line-clamp-2 mb-2 group-hover:text-[#aaff00] transition-colors">
          {video.title}
        </h3>
        {/* Focal points */}
        {video.focalPoints.slice(0, 2).map((fp, i) => (
          <div key={i} className="flex items-start gap-1.5 mb-1">
            <div className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ background: color }} />
            <span className="text-[10px] text-gray-400 leading-tight">{fp}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// -- Video Modal ----------------------------------------------
function VideoModal({ video, onClose }: { video: FKVideo; onClose: () => void }) {
  const color = FK_POSITION_COLORS[video.position];
  const isPlaylist = video.youtubeId.startsWith("PL");
  const embedUrl = isPlaylist
    ? `https://www.youtube.com/embed/videoseries?list=${video.youtubeId}&autoplay=1`
    : `https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-4xl bg-[#0d1a0d] rounded-2xl overflow-hidden border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Video embed */}
        <div className="relative w-full aspect-video bg-black">
          <iframe
            src={embedUrl}
            title={video.title}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        {/* Info bar */}
        <div className="p-4 flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: color + "22", color, border: `1px solid ${color}44` }}
              >
                {FK_POSITION_ICONS[video.position]} {video.position}
              </span>
              {video.views && (
                <span className="text-[10px] text-gray-500 flex items-center gap-1">
                  <Users size={9} /> {video.views} views
                </span>
              )}
            </div>
            <h2 className="text-white font-bold text-sm leading-tight mb-2">{video.title}</h2>
            <p className="text-gray-400 text-xs leading-relaxed">{video.description}</p>
          </div>
          <div className="flex flex-col gap-2 flex-shrink-0">
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[11px] text-red-400 hover:text-red-300 transition-colors"
            >
              <Youtube size={13} /> Watch on YouTube
            </a>
            <button
              onClick={onClose}
              className="text-[11px] text-gray-500 hover:text-white transition-colors"
            >
              ✕ Close
            </button>
          </div>
        </div>
        {/* Focal points */}
        {video.focalPoints.length > 0 && (
          <div className="px-4 pb-4 flex flex-wrap gap-2">
            {video.focalPoints.map((fp, i) => (
              <span key={i} className="text-[10px] bg-white/5 text-gray-300 px-2 py-1 rounded-full border border-white/10">
                🔑 {fp}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

// -- Main Page ------------------------------------------------
export default function FootworkKing() {
  const [, navigate] = useLocation();
  const [activePosition, setActivePosition] = useState<FKPosition>("All Positions");
  const [activeVideo, setActiveVideo] = useState<FKVideo | null>(null);
  const [showPhilosophy, setShowPhilosophy] = useState(false);

  const filteredVideos =
    activePosition === "All Positions"
      ? FK_VIDEOS
      : FK_VIDEOS.filter((v) => v.position === activePosition || v.position === "All Positions");

  return (
    <div className="min-h-screen bg-[#050d05] text-white">
      <AnimatePresence>
        {activeVideo && (
          <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
        )}
      </AnimatePresence>

      {/* -- Top Nav ------------------------------------------- */}
      <nav className="sticky top-0 z-30 bg-[#050d05]/95 backdrop-blur-md border-b border-white/8 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/simulator")}
            className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm"
          >
            <ChevronLeft size={16} /> Simulator
          </button>
          <span className="text-white/20">|</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#aaff00]/20 border border-[#aaff00]/40 flex items-center justify-center text-sm">
              👑
            </div>
            <span className="font-bold text-sm text-white">Footwork King</span>
            <span className="text-[10px] text-[#aaff00] bg-[#aaff00]/10 px-2 py-0.5 rounded-full border border-[#aaff00]/30">
              Rischad Whitfield
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={FK_COACH.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-red-400 hover:text-red-300 transition-colors text-xs font-semibold"
          >
            <Youtube size={14} /> {FK_COACH.subscribers} subscribers
          </a>
          <button
            onClick={() => navigate("/drills")}
            className="text-xs text-gray-400 hover:text-white transition-colors flex items-center gap-1"
          >
            <BookOpen size={13} /> Drill Intel
          </button>
        </div>
      </nav>

      {/* -- Hero Banner --------------------------------------- */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0d1a0d] via-[#050d05] to-[#0a1a0a] border-b border-white/8">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute border border-[#aaff00]"
              style={{
                left: `${i * 14}%`,
                top: 0,
                bottom: 0,
                width: "1px",
              }}
            />
          ))}
        </div>

        <div className="relative max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center gap-8">
          {/* Coach avatar */}
          <div className="flex-shrink-0">
            <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-2 border-[#aaff00]/40 shadow-lg shadow-[#aaff00]/10">
              <img
                src={`https://img.youtube.com/vi/t4l4kSdb_dY/mqdefault.jpg`}
                alt="Rischad Whitfield"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-2 left-0 right-0 text-center text-[9px] font-bold text-[#aaff00]">
                👑 FOOTWORK KING
              </div>
            </div>
          </div>

          {/* Coach info */}
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center gap-2 justify-center md:justify-start mb-1">
              <Star size={14} className="text-[#aaff00]" fill="#aaff00" />
              <span className="text-[#aaff00] text-xs font-bold tracking-widest uppercase">
                NFL Movement Specialist
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white mb-1">
              {FK_COACH.name}
            </h1>
            <p className="text-[#aaff00] font-bold text-lg mb-3">"{FK_COACH.tagline}"</p>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xl mb-4">
              {FK_COACH.bio}
            </p>

            {/* Stats row */}
            <div className="flex flex-wrap gap-4 justify-center md:justify-start mb-4">
              {[
                { icon: <Youtube size={14} />, value: FK_COACH.subscribers, label: "Subscribers", color: "#ef4444" },
                { icon: <Play size={14} />, value: `${FK_VIDEOS.length}`, label: "Videos Curated", color: "#aaff00" },
                { icon: <Users size={14} />, value: "NFL+", label: "Athletes Trained", color: "#3b82f6" },
                { icon: <Award size={14} />, value: "9", label: "Positions Covered", color: "#a855f7" },
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div style={{ color: s.color }}>{s.icon}</div>
                  <div>
                    <div className="text-white font-bold text-sm">{s.value}</div>
                    <div className="text-gray-500 text-[10px]">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <a
                href={FK_COACH.channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors"
              >
                <Youtube size={15} /> Subscribe on YouTube
              </a>
              <a
                href={FK_COACH.nflFeature}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white/8 hover:bg-white/15 text-white text-sm font-semibold px-4 py-2 rounded-lg border border-white/15 transition-colors"
              >
                <ExternalLink size={14} /> NFL.com Feature
              </a>
              <button
                onClick={() => setShowPhilosophy(!showPhilosophy)}
                className="flex items-center gap-2 bg-[#aaff00]/10 hover:bg-[#aaff00]/20 text-[#aaff00] text-sm font-semibold px-4 py-2 rounded-lg border border-[#aaff00]/30 transition-colors"
              >
                <Zap size={14} /> {showPhilosophy ? "Hide" : "View"} Method
              </button>
            </div>
          </div>
        </div>

        {/* Philosophy panel */}
        <AnimatePresence>
          {showPhilosophy && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/8"
            >
              <div className="max-w-6xl mx-auto px-6 py-6">
                <h3 className="text-[#aaff00] font-bold text-sm mb-4 flex items-center gap-2">
                  <Target size={14} /> The Footwork King Method -- Core Principles
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {FK_COACH.philosophy.map((p, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 bg-[#aaff00]/5 border border-[#aaff00]/15 rounded-lg p-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-[#aaff00]/20 flex items-center justify-center text-[#aaff00] font-bold text-xs flex-shrink-0">
                        {i + 1}
                      </div>
                      <p className="text-gray-300 text-xs leading-relaxed">{p}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* -- Main Content --------------------------------------- */}
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Section header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-white font-black text-xl flex items-center gap-2">
              <Youtube size={20} className="text-red-500" />
              Video Library
            </h2>
            <p className="text-gray-500 text-xs mt-0.5">
              Curated from @Footwork_King -- {FK_VIDEOS.length} videos across {FK_POSITIONS.length - 1} positions
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <TrendingUp size={12} />
            <span>{filteredVideos.length} videos shown</span>
          </div>
        </div>

        {/* Position filter pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {FK_POSITIONS.map((pos) => {
            const color = FK_POSITION_COLORS[pos];
            const icon = FK_POSITION_ICONS[pos];
            const count = pos === "All Positions"
              ? FK_VIDEOS.length
              : FK_VIDEOS.filter((v) => v.position === pos).length;
            const isActive = activePosition === pos;

            return (
              <button
                key={pos}
                onClick={() => setActivePosition(pos)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200"
                style={
                  isActive
                    ? { background: color + "30", color, border: `1px solid ${color}80` }
                    : { background: "transparent", color: "#6b7280", border: "1px solid rgba(255,255,255,0.1)" }
                }
              >
                <span>{icon}</span>
                <span>{pos}</span>
                <span
                  className="text-[9px] px-1 rounded-full"
                  style={isActive ? { background: color + "40" } : { background: "rgba(255,255,255,0.08)" }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Video grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredVideos.map((video) => (
              <VideoCard key={video.id} video={video} onPlay={setActiveVideo} />
            ))}
          </AnimatePresence>
        </div>

        {/* Empty state */}
        {filteredVideos.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <Youtube size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No videos found for {activePosition}</p>
          </div>
        )}

        {/* CTA to simulator */}
        <div className="mt-12 bg-gradient-to-r from-[#aaff00]/10 to-[#22c55e]/5 border border-[#aaff00]/20 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-white font-bold text-lg mb-1">
              Apply the Footwork King Method
            </h3>
            <p className="text-gray-400 text-sm">
              Load any drill from the library and simulate the movements on the live field canvas.
            </p>
          </div>
          <button
            onClick={() => navigate("/simulator")}
            className="flex items-center gap-2 bg-[#aaff00] hover:bg-[#bbff33] text-black font-black text-sm px-6 py-3 rounded-xl transition-colors flex-shrink-0"
          >
            Open Simulator <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
