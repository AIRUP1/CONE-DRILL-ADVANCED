"""
American-football analytics building blocks (model-free; detection/tracking feed these arrays).

Coordinates follow the public NFL player-tracking convention so outputs can be compared
with open data: x along the field 0–120 yd (end zones included, goal lines at 10 and 110),
y across 0–53.333 yd, speed s in yd/s, acceleration a in yd/s², dis in yd per frame.
Column names (x, y, s, a, dis, dir, event) match the Kaggle "NFL Big Data Bowl" files; the
ANGLE convention for `dir` is ours (0° = +x, counter-clockwise) and is NOT verified to match
theirs — convert before comparing.

Honest limits: single-camera tracking of 22 players with occlusion is the hard part and is
not here. These functions assume tracks are already in field yards (via a homography).
"""
from __future__ import annotations

from typing import Dict, List, Optional, Sequence, Tuple

import numpy as np

YD_M = 0.9144
FIELD_LEN_YD = 120.0
FIELD_WID_YD = 160.0 / 3.0  # 53.333
GOAL_LINE_YD = (10.0, 110.0)
YD_S_TO_MPH = 3600.0 / 1760.0  # 2.0455
# hash marks: distance from nearest sideline (yards). NFL 70 ft 9 in; college 60 ft.
HASH_FROM_SIDELINE_YD = {"nfl": 70.75 / 3.0, "college": 20.0}


def field_landmarks(level: str = "nfl") -> List[Tuple[str, float, float]]:
    """Known field-plane points (name, x_yd, y_yd) for homography: every 5-yd line × sidelines + both hashes."""
    h = HASH_FROM_SIDELINE_YD[level]
    out: List[Tuple[str, float, float]] = []
    for x in range(10, 111, 5):
        for name, y in (("sideline_L", 0.0), ("hash_L", h), ("hash_R", FIELD_WID_YD - h), ("sideline_R", FIELD_WID_YD)):
            out.append((f"{x}yd_{name}", float(x), y))
    return out


def tracking_rows(xy_yd: np.ndarray, fps: float, smooth_win: int = 5) -> Dict[str, np.ndarray]:
    """x, y, s, a, dis, dir for one player (arrays per frame). dir: degrees, 0 = +x, counter-clockwise."""
    xy = np.asarray(xy_yd, dtype=float)
    if smooth_win > 1:
        ker = np.ones(smooth_win) / smooth_win
        pad = smooth_win // 2
        xy = np.column_stack([np.convolve(np.pad(xy[:, k], pad, mode="edge"), ker, mode="valid") for k in (0, 1)])
    d = np.diff(xy, axis=0, prepend=xy[:1])
    dis = np.linalg.norm(d, axis=1)
    s = dis * fps
    a = np.gradient(s) * fps
    ang = (np.degrees(np.arctan2(d[:, 1], d[:, 0])) + 360) % 360
    return {"x": xy[:, 0], "y": xy[:, 1], "s": s, "a": a, "dis": dis, "dir": ang}


def detect_snap(speeds: np.ndarray, fps: float, quiet_thresh: float = 0.8, burst_thresh: float = 2.0, quiet_s: float = 0.7) -> Optional[int]:
    """speeds: (frames, players) yd/s. Snap = first frame where the median speed jumps above
    burst_thresh after at least quiet_s of median speed below quiet_thresh (set-position stillness).
    Returns frame index or None. A broadcast cut or pre-snap motion can fool it; confirm with ball/QB cues."""
    med = np.nanmedian(np.asarray(speeds, float), axis=1)
    need = int(quiet_s * fps)
    quiet = 0
    for i, v in enumerate(med):
        if v < quiet_thresh:
            quiet += 1
        else:
            if v >= burst_thresh and quiet >= need:
                return i
            quiet = 0
    return None


def detect_whistle(speeds: np.ndarray, snap: int, fps: float, stop_thresh: float = 1.0, stop_s: float = 1.5) -> Optional[int]:
    """Play end = first frame after the snap (+1 s) where median speed stays below stop_thresh for stop_s."""
    med = np.nanmedian(np.asarray(speeds, float), axis=1)
    need = int(stop_s * fps)
    run = 0
    for i in range(snap + int(fps), len(med)):
        run = run + 1 if med[i] < stop_thresh else 0
        if run >= need:
            return i - need + 1
    return None


def pre_snap_motion(speeds: np.ndarray, snap: int, fps: float, thresh: float = 1.5, window_s: float = 2.0) -> List[int]:
    """Indices of players whose speed exceeds thresh in the window before the snap."""
    w = max(1, int(window_s * fps))
    seg = np.asarray(speeds, float)[max(0, snap - w):snap]
    return [int(j) for j in np.where(np.nanmax(seg, axis=0) >= thresh)[0]] if len(seg) else []


def player_play_metrics(rows: Dict[str, np.ndarray], fps: float, start: int, end: int) -> dict:
    s, a, dis = rows["s"][start:end + 1], rows["a"][start:end + 1], rows["dis"][start:end + 1]
    if len(s) < 3:
        return {"limits": ["play too short"]}
    i_max = int(np.argmax(s))
    return {
        "distanceYd": round(float(dis.sum()), 1),
        "maxSpeedYdS": round(float(s.max()), 2),
        "maxSpeedMph": round(float(s.max() * YD_S_TO_MPH), 1),
        "timeToMaxS": round(i_max / fps, 2),
        "maxAccelYdS2": round(float(a.max()), 2),
        "maxDecelYdS2": round(float(a.min()), 2),
        "limits": [],
    }


def split_times(x_yd: np.ndarray, fps: float, start: int, marks_yd: Sequence[float] = (10, 20, 40), direction: int = 1) -> Dict[str, Optional[float]]:
    """Time from `start` to first reaching each distance along x (a combine-style 40 or a deep route).
    direction=+1 runs toward higher x."""
    x = np.asarray(x_yd, float)
    d = (x[start:] - x[start]) * direction
    out: Dict[str, Optional[float]] = {}
    for m in marks_yd:
        idx = np.where(d >= m)[0]
        out[f"{m}yd"] = round(float(idx[0] / fps), 2) if len(idx) else None
    return out


def separation(target_xy: np.ndarray, defenders_xy: np.ndarray) -> np.ndarray:
    """Per-frame distance (yd) from target (frames,2) to the nearest defender (frames,k,2)."""
    t = np.asarray(target_xy, float)[:, None, :]
    d = np.linalg.norm(np.asarray(defenders_xy, float) - t, axis=2)
    return np.nanmin(d, axis=1)


def route_summary(xy_yd: np.ndarray, los_x: float, direction: int = 1, min_break_deg: float = 45.0, fps: float = 10.0) -> dict:
    """Depth downfield from the line of scrimmage, lateral movement, and the largest heading change (the break)."""
    p = np.asarray(xy_yd, float)
    depth = (p[:, 0] - los_x) * direction
    v = np.diff(p, axis=0)
    k = max(2, int(0.3 * fps))
    best, at = 0.0, None
    for i in range(k, len(p) - k):
        a, b = p[i] - p[i - k], p[i + k] - p[i]
        na, nb = np.linalg.norm(a), np.linalg.norm(b)
        if na < 1e-6 or nb < 1e-6:
            continue
        ang = float(np.degrees(np.arccos(np.clip(np.dot(a, b) / (na * nb), -1, 1))))
        if ang > best:
            best, at = ang, i
    return {
        "maxDepthYd": round(float(depth.max()), 1),
        "lateralRangeYd": round(float(p[:, 1].max() - p[:, 1].min()), 1),
        "breakAngleDeg": round(best, 0),
        "breakFrame": at if best >= min_break_deg else None,
    }


def alignment_summary(offense_xy: np.ndarray, qb_idx: int, los_x: float, direction: int = 1, wide_yd: float = 10.0) -> dict:
    """Rule-based pre-snap alignment counts (NOT named formations): on-line, backfield, QB depth, wide receivers.
    offense_xy: (11,2) at the snap; los_x: x of the line of scrimmage."""
    o = np.asarray(offense_xy, float)
    depth = (o[:, 0] - los_x) * direction  # negative = behind the line
    cy = FIELD_WID_YD / 2
    on_line = int(np.sum(np.abs(depth) <= 1.0))
    backfield = int(np.sum((depth < -1.0)))
    wide = int(np.sum(np.abs(o[:, 1] - cy) >= wide_yd + 6.0))
    qb_depth = float(-depth[qb_idx])
    return {
        "onLine": on_line,
        "backfield": backfield,
        "wideAligned": wide,
        "qbDepthYd": round(qb_depth, 1),
        "qbUnder": qb_depth <= 1.5,
        "shotgunLike": qb_depth >= 3.0,
    }
