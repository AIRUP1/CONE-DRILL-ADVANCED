import { ExternalLink } from "lucide-react";

export const CONE_DRILL_BUILDER_URL = "https://conedrill.com";

/** Opens the Cone Drill Builder (conedrill.com) in a new tab. The site blocks iframes, so this is a link-out. */
export default function BuilderLink({ label = "Build this drill in Cone Drill Builder" }: { label?: string }) {
  return (
    <a
      href={CONE_DRILL_BUILDER_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 text-sm text-[oklch(0.72_0.22_35)] hover:underline"
    >
      <ExternalLink className="w-4 h-4" />
      {label}
    </a>
  );
}
