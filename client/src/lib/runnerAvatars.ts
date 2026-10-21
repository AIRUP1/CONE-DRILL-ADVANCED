export type RunnerAvatarId = "night-sentinel" | "solar-sprinter" | "crimson-scout" | "feral-sprinter" | "rebel-runner";

export type RunnerAvatar = {
  id: RunnerAvatarId;
  name: string;
  callSign: string;
  description: string;
  primary: string;
  secondary: string;
  accent: string;
  imageUrl?: string;
};

/**
 * Original, non-franchise runner archetypes. Their colors, silhouettes, and
 * cosmetic details are intentionally platform-owned rather than adaptations
 * of existing comic or film characters.
 */
export const RUNNER_AVATARS: RunnerAvatar[] = [
  {
    id: "night-sentinel",
    name: "Night Sentinel",
    callSign: "TACTICAL",
    description: "Stealth-black field runner with lime energy trim.",
    primary: "#1c2734",
    secondary: "#0a0f16",
    accent: "#AAFF00",
    imageUrl: "/manus-storage/night-sentinel_1fcd8179.png",
  },
  {
    id: "solar-sprinter",
    name: "Solar Sprinter",
    callSign: "EXPLOSIVE",
    description: "Cobalt and amber acceleration specialist.",
    primary: "#2563eb",
    secondary: "#f59e0b",
    accent: "#7dd3fc",
    imageUrl: "/manus-storage/solar-sprinter_e9d7630f.png",
  },
  {
    id: "crimson-scout",
    name: "Crimson Scout",
    callSign: "REACTIVE",
    description: "Crimson visor runner built for quick cuts.",
    primary: "#dc2626",
    secondary: "#171717",
    accent: "#fb7185",
    imageUrl: "/manus-storage/crimson-scout_2c4b7ff4.png",
  },
  {
    id: "feral-sprinter",
    name: "Feral Sprinter",
    callSign: "POWER",
    description: "Graphite athlete with electric amber accents.",
    primary: "#2b3440",
    secondary: "#f59e0b",
    accent: "#fbbf24",
    imageUrl: "/manus-storage/feral-sprinter_d0aae5ec.png",
  },
  {
    id: "rebel-runner",
    name: "Rebel Runner",
    callSign: "AGILITY",
    description: "Scarlet and black free-movement specialist.",
    primary: "#c81e4b",
    secondary: "#111827",
    accent: "#fb7185",
    imageUrl: "/manus-storage/rebel-runner_f26268e3.png",
  },
];

export const DEFAULT_RUNNER_AVATAR: RunnerAvatarId = "night-sentinel";

export function getRunnerAvatar(id: RunnerAvatarId | string | null | undefined): RunnerAvatar {
  return RUNNER_AVATARS.find((avatar) => avatar.id === id) ?? RUNNER_AVATARS[0];
}
