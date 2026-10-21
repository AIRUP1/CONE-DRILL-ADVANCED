// ============================================================
// Share Link Utility
// Encodes the current drill builder state into a compact URL
// and decodes it back on load. Uses URL search params + base64.
// ============================================================

import type { LandscapeType } from "@/components/FieldLandscape";
import type { EquipmentType } from "@/lib/equipmentData";

export interface ShareState {
  drillId?: string;
  landscape?: LandscapeType;
  equipment?: EquipmentType[];
  speed?: number;
  showPath?: boolean;
  showLabels?: boolean;
}

/**
 * Encode state into a shareable URL string
 */
export function encodeShareState(state: ShareState): string {
  const params = new URLSearchParams();

  if (state.drillId) params.set("d", state.drillId);
  if (state.landscape) params.set("l", state.landscape);
  if (state.equipment && state.equipment.length > 0) params.set("e", state.equipment.join(","));
  if (state.speed !== undefined && state.speed !== 1) params.set("s", String(state.speed));
  if (state.showPath === false) params.set("p", "0");
  if (state.showLabels === false) params.set("lb", "0");

  const base = window.location.origin + window.location.pathname;
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

/**
 * Decode state from current URL search params
 */
export function decodeShareState(): ShareState {
  const params = new URLSearchParams(window.location.search);
  const state: ShareState = {};

  const d = params.get("d");
  if (d) state.drillId = d;

  const l = params.get("l");
  if (l) state.landscape = l as LandscapeType;

  const e = params.get("e");
  if (e) state.equipment = e.split(",") as EquipmentType[];

  const s = params.get("s");
  if (s) state.speed = parseFloat(s);

  const p = params.get("p");
  if (p === "0") state.showPath = false;

  const lb = params.get("lb");
  if (lb === "0") state.showLabels = false;

  return state;
}

/**
 * Check if the current URL has any share state params
 */
export function hasShareParams(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.has("d") || params.has("l") || params.has("e");
}

/**
 * Clear share params from URL without reload
 */
export function clearShareParams(): void {
  const url = window.location.origin + window.location.pathname;
  window.history.replaceState({}, "", url);
}
