import { useCallback, useEffect, useState } from "react";
import type { ConePosition } from "@/lib/drillData";
import type { EquipmentType } from "@/lib/equipmentData";
import type { PlacedEquipment } from "@/components/FieldEquipmentPlacer";
import type { LandscapeType } from "@/components/FieldLandscape";

export const STORAGE_KEY = "cone-drill-builder.saved-setups.v1";

export interface SavedDrillSetup {
  id: string;
  createdAt: number;
  label: string;
  mode: "library" | "custom";
  drillId: string | null;
  customCones: ConePosition[];
  landscape: LandscapeType;
  activeEquipment: EquipmentType[];
  placedEquipment: PlacedEquipment[];
}

export function parseSavedSetups(serialized: string | null): SavedDrillSetup[] {
  try {
    const parsed = serialized ? JSON.parse(serialized) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function prependSavedSetup(
  savedSetups: SavedDrillSetup[],
  setup: Omit<SavedDrillSetup, "id" | "createdAt">,
  id: string,
  createdAt: number,
) {
  return [{ ...setup, id, createdAt }, ...savedSetups].slice(0, 25);
}

function loadSavedSetups(): SavedDrillSetup[] {
  return parseSavedSetups(window.localStorage.getItem(STORAGE_KEY));
}

export function useSavedDrillSetups() {
  const [savedSetups, setSavedSetups] = useState<SavedDrillSetup[]>([]);

  useEffect(() => {
    setSavedSetups(loadSavedSetups());
  }, []);

  const persist = useCallback((next: SavedDrillSetup[]) => {
    setSavedSetups(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The app remains usable when browser storage is unavailable or full.
    }
  }, []);

  const saveSetup = useCallback((setup: Omit<SavedDrillSetup, "id" | "createdAt">) => {
    const next = prependSavedSetup(
      savedSetups,
      setup,
      `setup-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      Date.now(),
    );
    persist(next);
  }, [persist, savedSetups]);

  const removeSetup = useCallback((id: string) => {
    persist(savedSetups.filter((setup) => setup.id !== id));
  }, [persist, savedSetups]);

  return { savedSetups, saveSetup, removeSetup };
}
