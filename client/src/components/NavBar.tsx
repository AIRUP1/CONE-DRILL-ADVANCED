import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useLocation } from "wouter";
import { CONE_DRILL_BUILDER_URL } from "@/components/BuilderLink";
import { Activity, BookOpen, ExternalLink, Brain, ChevronDown, Database, Dumbbell, FlaskConical, History, LogOut, PlaySquare, Upload, Users, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/analyze", label: "Analyze", icon: Upload },
  { href: "/multi-analysis", label: "Multi-Analysis", icon: Users },
  { href: "/cone-drills", label: "Cone Drills", icon: Dumbbell },
  { href: "/training-videos", label: "Videos", icon: PlaySquare },
  { href: "/biomechanics-search", label: "Research", icon: Brain },
  { href: "/principles", label: "Principles", icon: Brain },
  { href: "/resources", label: "Resources", icon: BookOpen },
  { href: "/history", label: "History", icon: History },
];

const moreLinks = [
  { href: "/exrx", label: "ExRx Database", icon: Database, desc: "2,100+ exercises with biomechanics" },
  { href: "/biomechanics", label: "Sport Biomechanics", icon: FlaskConical, desc: "Movement phases & joint mechanics" },
];

export default function NavBar() {
  const { user, isAuthenticated, loading } = useAuth();
  const [location] = useLocation();
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Signed out successfully");
      window.location.href = "/";
    },
  });

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
      {/* Top accent line */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[oklch(0.72_0.22_35)] to-transparent opacity-60" />

      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/">
          <div className="flex items-center gap-2.5 cursor-pointer group">
            <div className="relative w-8 h-8 flex items-center justify-center">
              <div className="absolute inset-0 rounded-lg bg-[oklch(0.72_0.22_35)] opacity-20 group-hover:opacity-30 transition-opacity" />
              <div className="absolute inset-0 rounded-lg border border-[oklch(0.72_0.22_35/0.5)]" />
              <Activity className="w-4 h-4 text-[oklch(0.72_0.22_35)] relative z-10" />
            </div>
            <div>
              <span className="font-display text-lg tracking-widest text-foreground">
                APEX
              </span>
              <span className="font-display text-lg tracking-widest text-[oklch(0.72_0.22_35)]">
                MOTION
              </span>
            </div>
          </div>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer",
                  location === href
                    ? "bg-[oklch(0.72_0.22_35/0.15)] text-[oklch(0.72_0.22_35)] border border-[oklch(0.72_0.22_35/0.3)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </div>
            </Link>
          ))}
          <a
            href={CONE_DRILL_BUILDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 text-muted-foreground hover:text-foreground hover:bg-white/5"
          >
            <ExternalLink className="w-4 h-4" />
            Builder
          </a>
          {/* More dropdown for ExRx + Biomechanics */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer",
                  moreLinks.some((l) => l.href === location)
                    ? "bg-[oklch(0.72_0.22_35/0.15)] text-[oklch(0.72_0.22_35)] border border-[oklch(0.72_0.22_35/0.3)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                <Database className="w-4 h-4" />
                Science
                <ChevronDown className="w-3 h-3" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 bg-[oklch(0.10_0.015_260)] border-[oklch(0.18_0.02_260)]"
            >
              {moreLinks.map(({ href, label, icon: Icon, desc }) => (
                <DropdownMenuItem key={href} asChild>
                  <Link href={href}>
                    <div className="flex items-start gap-3 py-1">
                      <Icon className="w-4 h-4 mt-0.5 shrink-0 text-cyan-400" />
                      <div>
                        <p className="text-sm font-medium">{label}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Auth */}
        <div className="flex items-center gap-3">
          {loading ? (
            <div className="w-8 h-8 rounded-full bg-surface-2 animate-pulse" />
          ) : isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 h-9 px-3 hover:bg-white/5 border border-transparent hover:border-white/10"
                >
                  <Avatar className="w-7 h-7">
                    <AvatarFallback className="bg-[oklch(0.72_0.22_35/0.2)] text-[oklch(0.72_0.22_35)] text-xs font-bold">
                      {(user.name ?? user.email ?? "U").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium text-foreground hidden sm:block">
                    {user.name ?? user.email ?? "Athlete"}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 bg-[oklch(0.10_0.015_260)] border-[oklch(0.18_0.02_260)]"
              >
                <div className="px-3 py-2">
                  <p className="text-xs text-muted-foreground">Signed in as</p>
                  <p className="text-sm font-medium truncate">{user.name ?? user.email}</p>
                </div>
                <DropdownMenuSeparator className="bg-[oklch(0.18_0.02_260)]" />
                <DropdownMenuItem asChild>
                  <Link href="/history">
                    <History className="w-4 h-4 mr-2" />
                    My Analyses
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[oklch(0.18_0.02_260)]" />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => logout.mutate()}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              size="sm"
              className="bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-semibold px-5 glow-orange"
              onClick={() => (window.location.href = getLoginUrl())}
            >
              <Zap className="w-3.5 h-3.5 mr-1.5" />
              Sign In
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
