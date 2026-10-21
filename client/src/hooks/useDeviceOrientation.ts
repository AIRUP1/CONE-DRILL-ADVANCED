import { useState, useEffect, useCallback } from "react";

export type Orientation = "portrait" | "landscape";

export interface DeviceInfo {
  orientation: Orientation;
  isLandscape: boolean;
  isPortrait: boolean;
  isMobile: boolean;       // width < 768px
  isTablet: boolean;       // 768px <= width < 1024px
  isDesktop: boolean;      // width >= 1024px
  isTouchDevice: boolean;
  screenWidth: number;
  screenHeight: number;
  isSmallLandscape: boolean; // landscape phone (height < 500px)
}

function getDeviceInfo(): DeviceInfo {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const orientation: Orientation = w >= h ? "landscape" : "portrait";
  const isTouchDevice =
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0;

  return {
    orientation,
    isLandscape: orientation === "landscape",
    isPortrait: orientation === "portrait",
    isMobile: w < 768,
    isTablet: w >= 768 && w < 1024,
    isDesktop: w >= 1024,
    isTouchDevice,
    screenWidth: w,
    screenHeight: h,
    isSmallLandscape: orientation === "landscape" && h < 500,
  };
}

export function useDeviceOrientation(): DeviceInfo {
  const [info, setInfo] = useState<DeviceInfo>(getDeviceInfo);

  const update = useCallback(() => {
    setInfo(getDeviceInfo());
  }, []);

  useEffect(() => {
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);

    // Screen Orientation API (modern browsers)
    if (screen.orientation) {
      screen.orientation.addEventListener("change", update);
    }

    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      if (screen.orientation) {
        screen.orientation.removeEventListener("change", update);
      }
    };
  }, [update]);

  return info;
}
