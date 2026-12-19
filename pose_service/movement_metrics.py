"""
Apex Motion — movement metrics (pure numpy, no model dependencies).

Turns per-frame pose tracks into the numbers a coach actually reads for
straight-line sprints and NFL Combine style drills:

  * sprint     : split times at calibrated distances, peak speed, step frequency
  * cod        : cuts (heading change), braking/exit speed, per-segment times
  * vertical   : flight-time jump height  h = g * t^2 / 8
  * broad jump : takeoff -> landing horizontal distance

Every function returns None / a "limits" list instead of guessing when its
inputs are missing. Real-world units (m, m/s, in) ONLY appear when the caller
supplies a pixel->metre calibration. Without it we report timing and angles
only, matching the app's "Not measurable from this capture" rule.

Image coordinates: x to the right, y DOWN (OpenCV). "Up" is therefore -y.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Optional, Sequence

import numpy as np

G = 9.80665  # m/s^2
M_PER_YARD = 0.9144
IN_PER_M = 39.3701

# COCO-17 indices used here
L_HIP, R_HIP = 11, 12
L_ANKLE, R_ANKLE = 15, 16


# ── small helpers ─────────────────────────────────────────────────────────────

def smooth(values: Sequence[float], window: int = 5) -> np.ndarray:
    """Centered moving average that keeps the array length and edge values sane."""
    v = np.asarray(values, dtype=float)
    if window <= 1 or v.size < 3:
        return v
    window = min(window, v.size if v.size % 2 else v.size - 1)
    if window < 3:
        return v
    pad = window // 2
    padded = np.pad(v, (pad, pad), mode="edge")
    kernel = np.ones(window) / window
    return np.convolve(padded, kernel, mode="valid")


def fill_gaps(values: Sequence[float]) -> np.ndarray:
    """Linear-interpolate NaNs (low-confidence frames). All-NaN input stays NaN."""
    v = np.asarray(values, dtype=float)
    mask = np.isnan(v)
    if not mask.any() or mask.all():
        return v
    idx = np.arange(v.size)
    v[mask] = np.interp(idx[mask], idx[~mask], v[~mask])
    return v


def hip_center(kpts_xy, kpts_conf, min_conf: float = 0.3):
    """Mid-hip (x, y) or (nan, nan) when either hip is unreliable."""
    if kpts_conf[L_HIP] < min_conf or kpts_conf[R_HIP] < min_conf:
        return math.nan, math.nan
    return (
        (kpts_xy[L_HIP][0] + kpts_xy[R_HIP][0]) / 2.0,
        (kpts_xy[L_HIP][1] + kpts_xy[R_HIP][1]) / 2.0,
    )


@dataclass
class Calibration:
    """pixels-per-metre in the plane of motion. None => no real-world units."""
    px_per_m: Optional[float] = None
    camera_is_static: bool = True  # panning broadcast footage invalidates px->m

    @property
    def usable(self) -> bool:
        return bool(self.px_per_m) and self.px_per_m > 0 and self.camera_is_static


def _limits_for(cal: Calibration, fps: float, n: int) -> list[str]:
    out: list[str] = []
    if not cal.px_per_m:
        out.append("No distance calibration supplied: speed, distance and jump height are not measurable; timing and angles only.")
    elif not cal.camera_is_static:
        out.append("Camera pans/zooms (broadcast footage): pixel->metre scale is invalid, so speed and distance are suppressed.")
    if fps < 59:
        out.append(f"Frame rate {fps:.0f} fps: contact/flight timing resolution is {1000 / fps:.0f} ms per frame (use >=120 fps for ground-contact work).")
    if n < 10:
        out.append("Fewer than 10 usable frames in the tracked window.")
    return out


# ── sprint / straight-line ───────────────────────────────────────────────────

def sprint_metrics(
    times_s: Sequence[float],
    hip_x_px: Sequence[float],
    ankle_diff_y_px: Sequence[float],
    cal: Calibration,
    fps: float,
    split_yards: Sequence[float] = (10, 20, 40),
) -> dict:
    """
    times_s          frame timestamps
    hip_x_px         mid-hip x per frame (athlete runs along x; sign is auto-detected)
    ankle_diff_y_px  left_ankle_y - right_ankle_y per frame, for step counting
    """
    t = np.asarray(times_s, dtype=float)
    x = smooth(fill_gaps(hip_x_px), 5)
    out: dict = {"limits": _limits_for(cal, fps, len(t))}
    if len(t) < 3 or np.isnan(x).all():
        out["limits"].append("Insufficient tracked frames for sprint metrics.")
        return out

    direction = 1.0 if x[-1] >= x[0] else -1.0
    run_px = (x - x[0]) * direction

    # step frequency from alternating-foot crossings (works for side-on views)
    d = smooth(fill_gaps(ankle_diff_y_px), 3)
    d = d - np.nanmean(d)
    crossings = int(np.sum(np.diff(np.sign(d)) != 0))
    dur = float(t[-1] - t[0])
    out["steps"] = crossings
    out["stepFrequencyHz"] = round(crossings / dur, 2) if dur > 0 else None

    if cal.usable:
        run_m = run_px / cal.px_per_m
        v = np.gradient(smooth(run_m, 5), t)
        out["distanceM"] = round(float(run_m[-1]), 2)
        out["peakSpeedMs"] = round(float(np.nanmax(v)), 2)
        out["meanSpeedMs"] = round(float(run_m[-1] / dur), 2) if dur > 0 else None
        if out["stepFrequencyHz"] and out["meanSpeedMs"]:
            # step length is only meaningful once speed is calibrated
            out["meanStepLengthM"] = round(out["meanSpeedMs"] / out["stepFrequencyHz"], 2)
        splits = {}
        for yd in split_yards:
            target = yd * M_PER_YARD
            hit = np.where(run_m >= target)[0]
            if hit.size and hit[0] > 0:
                i = hit[0]
                # linear interpolate between frames i-1 and i
                frac = (target - run_m[i - 1]) / max(run_m[i] - run_m[i - 1], 1e-9)
                splits[f"{yd:g}yd"] = round(float(t[i - 1] + frac * (t[i] - t[i - 1]) - t[0]), 3)
        out["splitsS"] = splits
        out["splitsNote"] = "Splits are measured from first tracked frame, not from the gun/first movement."
    return out


# ── change of direction ──────────────────────────────────────────────────────

def cod_metrics(
    times_s: Sequence[float],
    hip_x_px: Sequence[float],
    hip_y_px: Sequence[float],
    cal: Calibration,
    fps: float,
    min_cut_deg: float = 45.0,
    min_speed_frac: float = 0.15,
) -> dict:
    """
    Detects cuts as sustained heading changes of the hip-centre path, then
    reports speed into / out of each cut. Heading on a single side-on camera is
    only valid for motion across the image plane; overhead or behind-the-athlete
    views give true heading. Both are labelled in `limits`.
    """
    t = np.asarray(times_s, dtype=float)
    x = smooth(fill_gaps(hip_x_px), 5)
    y = smooth(fill_gaps(hip_y_px), 5)
    out: dict = {"limits": _limits_for(cal, fps, len(t)), "cuts": []}
    if len(t) < 8:
        return out
    dx, dy = np.gradient(x, t), np.gradient(y, t)
    speed_px = np.hypot(dx, dy)
    vmax = float(np.nanmax(speed_px)) or 1.0
    moving = speed_px > vmax * min_speed_frac
    heading = np.degrees(np.arctan2(dy, dx))
    heading = np.where(moving, heading, np.nan)
    heading = fill_gaps(heading)

    # cut = heading change over a ~0.25 s window exceeding threshold
    w = max(2, int(round(0.125 * fps)))
    i = w
    while i < len(t) - w:
        a, b = heading[i - w], heading[i + w]
        delta = abs((b - a + 180) % 360 - 180)
        if delta >= min_cut_deg:
            # threshold crossed on the leading edge: scan on for the peak heading change
            best_i, best_delta = i, delta
            for j in range(i, min(i + 2 * w, len(t) - w)):
                dj = abs((heading[j + w] - heading[j - w] + 180) % 360 - 180)
                if dj > best_delta:
                    best_i, best_delta = j, dj
            i, delta = best_i, best_delta
            # take the local minimum of speed within the window as the plant frame
            seg = speed_px[i - w : i + w + 1]
            p = i - w + int(np.argmin(seg))
            cut = {
                "tPlantS": round(float(t[p] - t[0]), 3),
                "headingChangeDeg": round(float(delta), 1),
                "plantSpeedRatio": round(float(speed_px[p] / vmax), 2),  # unitless, always valid
            }
            if cal.usable:
                cut["entrySpeedMs"] = round(float(speed_px[max(p - w, 0)] / cal.px_per_m), 2)
                cut["exitSpeedMs"] = round(float(speed_px[min(p + w, len(t) - 1)] / cal.px_per_m), 2)
            out["cuts"].append(cut)
            i = p + 2 * w  # skip past this cut
        else:
            i += 1

    out["totalTimeS"] = round(float(t[-1] - t[0]), 3)
    out["cutCount"] = len(out["cuts"])
    out["limits"].append("Cut detection uses the hip-centre path; side-on single camera under-reads cuts that travel toward/away from the lens.")
    return out


# ── vertical jump ────────────────────────────────────────────────────────────

def vertical_jump_metrics(
    times_s: Sequence[float],
    ankle_y_px: Sequence[float],
    cal: Calibration,
    fps: float,
    lift_px_frac: float = 0.35,
) -> dict:
    """
    Flight-time method: h = g * t_flight^2 / 8. Needs no pixel scale, only a
    reliable takeoff and landing frame, so it is valid on uncalibrated footage.
    A pixel-displacement height (hip rise) is added only when calibrated.

    ankle_y_px  lower of the two ankles per frame (max y, i.e. lowest foot).
    Takeoff = first frame the foot rises above `lift_px_frac` of total rise.
    """
    t = np.asarray(times_s, dtype=float)
    y = smooth(fill_gaps(ankle_y_px), 3)
    out: dict = {"limits": _limits_for(cal, fps, len(t))}
    # this one does not need calibration; drop that generic note
    out["limits"] = [m for m in out["limits"] if not m.startswith("No distance calibration")]
    if len(t) < 8 or np.isnan(y).all():
        out["limits"].append("Insufficient frames to detect takeoff/landing.")
        return out

    ground = float(np.percentile(y, 90))        # large y = low in image = on the ground
    apex = float(np.min(y))
    rise = ground - apex
    if rise < 1.0:
        out["limits"].append("No clear airborne phase detected.")
        return out

    thresh = ground - lift_px_frac * 0.15 * rise  # small lift off the floor => airborne
    airborne = y < thresh
    idx = np.where(airborne)[0]
    if idx.size == 0:
        out["limits"].append("No clear airborne phase detected.")
        return out
    # longest contiguous airborne run
    runs = np.split(idx, np.where(np.diff(idx) != 1)[0] + 1)
    run = max(runs, key=len)
    t_off, t_land = t[run[0]], t[run[-1]]
    flight = float(t_land - t_off)
    # first/last airborne frames are quantised: widen by up to one frame each side
    flight_lo = max(flight - 1.0 / fps, 0.0)
    flight_hi = flight + 1.0 / fps
    h = G * flight ** 2 / 8.0
    out.update({
        "takeoffS": round(float(t_off - t[0]), 3),
        "landingS": round(float(t_land - t[0]), 3),
        "flightTimeS": round(flight, 3),
        "jumpHeightIn": round(h * IN_PER_M, 1),
        "jumpHeightRangeIn": [round(G * flight_lo ** 2 / 8 * IN_PER_M, 1), round(G * flight_hi ** 2 / 8 * IN_PER_M, 1)],
        "method": "flight-time (h = g*t^2/8)",
    })
    if cal.usable:
        out["footRiseIn"] = round(rise / cal.px_per_m * IN_PER_M, 1)
    out["limits"].append("Flight-time height assumes the athlete lands in the same body position as takeoff (tucked landings over-read).")
    out["limits"].append("NFL Combine vertical is scored on a Vertec reach, not flight time; expect small differences vs the official number.")
    return out


# ── broad jump ───────────────────────────────────────────────────────────────

def broad_jump_metrics(
    times_s: Sequence[float],
    heel_x_px: Sequence[float],
    ankle_y_px: Sequence[float],
    cal: Calibration,
    fps: float,
) -> dict:
    """
    Distance = landing heel x - takeoff toe/heel x, in the plane of motion.
    Needs calibration (a known length in frame, e.g. a 2 m tape/cone gap, or a
    measured line on the turf). Without it, only flight time is reported.
    """
    t = np.asarray(times_s, dtype=float)
    x = smooth(fill_gaps(heel_x_px), 3)
    y = smooth(fill_gaps(ankle_y_px), 3)
    out: dict = {"limits": _limits_for(cal, fps, len(t))}
    if len(t) < 8:
        return out
    ground = float(np.percentile(y, 90))
    rise = ground - float(np.min(y))
    if rise < 1.0:
        out["limits"].append("No clear airborne phase detected.")
        return out
    air = np.where(y < ground - 0.15 * rise)[0]
    if air.size == 0:
        out["limits"].append("No clear airborne phase detected.")
        return out
    runs = np.split(air, np.where(np.diff(air) != 1)[0] + 1)
    run = max(runs, key=len)
    i_off, i_land = int(run[0]), int(run[-1])
    out["flightTimeS"] = round(float(t[i_land] - t[i_off]), 3)
    direction = 1.0 if x[-1] >= x[0] else -1.0
    dist_px = (x[min(i_land + 2, len(x) - 1)] - x[max(i_off - 1, 0)]) * direction
    if cal.usable:
        d_in = dist_px / cal.px_per_m * IN_PER_M
        out["distanceIn"] = round(float(d_in), 1)
        out["distanceFtIn"] = f"{int(d_in // 12)}'{d_in % 12:.0f}\""
    out["limits"].append("Landing measured at first heel contact; the official mark is the rearmost body part (falls/hand-downs lower it).")
    return out


# ── dispatcher ───────────────────────────────────────────────────────────────

@dataclass
class Track:
    """Per-frame pose track produced by the pose service."""
    times_s: list = field(default_factory=list)
    hip_x: list = field(default_factory=list)
    hip_y: list = field(default_factory=list)
    ankle_diff_y: list = field(default_factory=list)   # L_ankle_y - R_ankle_y
    lowest_ankle_y: list = field(default_factory=list)  # max(L_ankle_y, R_ankle_y)
    heel_x: list = field(default_factory=list)          # rear-most ankle x along motion


MOVEMENT_KINDS = {"sprint", "cod", "vertical", "broad"}


def compute(kind: str, track: Track, cal: Calibration, fps: float) -> dict:
    if kind == "sprint":
        return sprint_metrics(track.times_s, track.hip_x, track.ankle_diff_y, cal, fps)
    if kind == "cod":
        return cod_metrics(track.times_s, track.hip_x, track.hip_y, cal, fps)
    if kind == "vertical":
        return vertical_jump_metrics(track.times_s, track.lowest_ankle_y, cal, fps)
    if kind == "broad":
        return broad_jump_metrics(track.times_s, track.heel_x, track.lowest_ankle_y, cal, fps)
    raise ValueError(f"unknown movement kind: {kind}")
