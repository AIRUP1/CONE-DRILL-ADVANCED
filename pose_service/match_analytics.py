"""
Sport-agnostic building blocks for the match-analytics pipeline (single fixed camera).

Covers the stages that do NOT need a trained model: court homography, player movement
stats, ball gap filling, hit/bounce detection, rally segmentation, physics-based ball
apex height. Detection/tracking (YOLO11 + ByteTrack), ball detection and the pose
model plug in upstream and feed these functions with arrays. Pure numpy + OpenCV so it
is unit-testable with synthetic data (see test_match_analytics.py).

Honest limits:
  * One camera cannot give 3D position on its own. Ground-plane position comes from the
    homography; height comes from flight-time physics between two ground contacts
    (apex = g*T^2/8, drag/spin ignored) or from a camera-parameter fit (not implemented).
  * Distances/speeds are only as good as the court size and the landmark clicks.
"""
from __future__ import annotations

from typing import List, Optional, Sequence, Tuple

import cv2
import numpy as np

G = 9.80665


# ── Court homography ────────────────────────────────────────────────────────
def homography_from_points(img_pts: Sequence[Sequence[float]], court_pts_m: Sequence[Sequence[float]]) -> Tuple[np.ndarray, float]:
    """Return (H image→court, reprojection RMSE in metres). Needs >=4 non-collinear pairs."""
    src = np.asarray(img_pts, dtype=np.float64)
    dst = np.asarray(court_pts_m, dtype=np.float64)
    if len(src) < 4 or len(src) != len(dst):
        raise ValueError("need >=4 matching image/court points")
    H, _ = cv2.findHomography(src, dst, 0)
    if H is None:
        raise ValueError("homography failed (points collinear?)")
    proj = to_court(H, src)
    rmse = float(np.sqrt(np.mean(np.sum((proj - dst) ** 2, axis=1))))
    return H, rmse


def to_court(H: np.ndarray, pts_px: np.ndarray) -> np.ndarray:
    """Map Nx2 image points on the court PLANE (feet, ground contact) to metres."""
    p = np.asarray(pts_px, dtype=np.float64).reshape(-1, 1, 2)
    return cv2.perspectiveTransform(p, H).reshape(-1, 2)


def in_court(xy_m: np.ndarray, length_m: float, width_m: float, margin_m: float = 0.5) -> np.ndarray:
    """Boolean mask: inside the playing surface (+margin). Use to drop players from neighbouring courts."""
    x, y = xy_m[:, 0], xy_m[:, 1]
    return (x >= -margin_m) & (x <= length_m + margin_m) & (y >= -margin_m) & (y <= width_m + margin_m)


# ── Player movement ─────────────────────────────────────────────────────────
def player_stats(xy_m: np.ndarray, fps: float, length_m: float, width_m: float, cell_m: float = 1.0, smooth_win: int = 5) -> dict:
    """Distance, mean/max speed and court-coverage heatmap for one player (court-plane metres)."""
    xy = np.asarray(xy_m, dtype=float)
    ok = ~np.isnan(xy).any(axis=1)
    if ok.sum() < 3:
        return {"distanceM": 0.0, "limits": ["fewer than 3 valid positions"]}
    idx = np.arange(len(xy))
    for k in (0, 1):
        xy[:, k] = np.interp(idx, idx[ok], xy[ok, k])
    if smooth_win > 1:
        ker = np.ones(smooth_win) / smooth_win
        xy = np.column_stack([np.convolve(np.pad(xy[:, k], smooth_win // 2, mode="edge"), ker, mode="valid") for k in (0, 1)])
    step = np.linalg.norm(np.diff(xy, axis=0), axis=1)
    speed = step * fps
    nx, ny = int(np.ceil(length_m / cell_m)), int(np.ceil(width_m / cell_m))
    heat, _, _ = np.histogram2d(xy[:, 0], xy[:, 1], bins=[nx, ny], range=[[0, length_m], [0, width_m]])
    return {
        "distanceM": round(float(step.sum()), 2),
        "meanSpeedMs": round(float(speed.mean()), 2),
        "maxSpeedMs": round(float(speed.max()), 2),
        "coveragePct": round(float((heat > 0).mean() * 100), 1),
        "heatmap": heat.tolist(),
        "limits": [],
    }


# ── Ball ─────────────────────────────────────────────────────────────────────
def fill_ball_gaps(xy: np.ndarray, max_gap: int = 6) -> np.ndarray:
    """Linear-interpolate NaN runs up to max_gap frames; longer gaps stay NaN."""
    out = np.asarray(xy, dtype=float).copy()
    n = len(out)
    i = 0
    while i < n:
        if np.isnan(out[i]).any():
            j = i
            while j < n and np.isnan(out[j]).any():
                j += 1
            if i > 0 and j < n and (j - i) <= max_gap:
                for k in (0, 1):
                    out[i:j, k] = np.interp(np.arange(i, j), [i - 1, j], [out[i - 1, k], out[j, k]])
            i = j
        else:
            i += 1
    return out


def detect_hits(ball_xy: np.ndarray, fps: float, min_turn_deg: float = 35.0, min_speed_px_s: float = 150.0, refractory_s: float = 0.15) -> List[int]:
    """Frame indices where the ball's direction changes sharply (racket/foot/hand contact candidates).
    Floor bounces also change direction, so combine with pose/proximity before calling it a 'hit'."""
    p = np.asarray(ball_xy, dtype=float)
    k = 2  # compare motion over +-k frames so a stalled/duplicated point at the turn doesn't hide the hit
    hits: List[int] = []
    last = -10**9
    for i in range(k, len(p) - k):
        a, b = p[i] - p[i - k], p[i + k] - p[i]
        if np.isnan(a).any() or np.isnan(b).any():
            continue
        na, nb = np.linalg.norm(a), np.linalg.norm(b)
        if max(na, nb) * fps / k < min_speed_px_s or na == 0 or nb == 0:
            continue
        ang = np.degrees(np.arccos(np.clip(np.dot(a, b) / (na * nb), -1, 1)))
        if ang >= min_turn_deg and i - last >= refractory_s * fps:
            hits.append(i)
            last = i
    return hits


def detect_bounces(ball_y_px: np.ndarray, fps: float, min_drop_px: float = 8.0, refractory_s: float = 0.12) -> List[int]:
    """Floor-bounce candidates = local maxima of image-y (ball lowest on screen) with a clear descent before."""
    y = np.asarray(ball_y_px, dtype=float)
    out: List[int] = []
    last = -10**9
    for i in range(2, len(y) - 2):
        if np.isnan(y[i - 2:i + 3]).any():
            continue
        if y[i] >= y[i - 1] and y[i] > y[i + 1] and (y[i] - y[i - 2]) >= min_drop_px and i - last >= refractory_s * fps:
            out.append(i)
            last = i
    return out


def apex_heights_from_contacts(contact_frames: Sequence[int], fps: float) -> List[dict]:
    """Height reached between two consecutive ground contacts: apex = g*T^2/8 (no drag/spin).
    A physics prior, not a measurement; padel walls/lets and drag-heavy shuttles break it."""
    out = []
    for a, b in zip(contact_frames[:-1], contact_frames[1:]):
        T = (b - a) / fps
        if 0.1 < T < 4.0:
            out.append({"startFrame": int(a), "endFrame": int(b), "flightS": round(T, 3), "apexM": round(G * T * T / 8, 2)})
    return out


# ── Rallies / plays ─────────────────────────────────────────────────────────
def segment_rallies(ball_visible: np.ndarray, fps: float, scene_cuts: Optional[Sequence[int]] = None, min_gap_s: float = 2.0, min_len_s: float = 1.0) -> List[Tuple[int, int]]:
    """Group frames into rallies: a rally ends when the ball is lost >= min_gap_s or a scene cut occurs."""
    vis = np.asarray(ball_visible, dtype=bool)
    cuts = set(scene_cuts or [])
    rallies: List[Tuple[int, int]] = []
    start: Optional[int] = None
    last_seen = -1
    gap = int(min_gap_s * fps)
    for i, v in enumerate(vis):
        if i in cuts and start is not None:
            rallies.append((start, last_seen)); start = None
        if v:
            if start is None:
                start = i
            last_seen = i
        elif start is not None and i - last_seen >= gap:
            rallies.append((start, last_seen)); start = None
    if start is not None:
        rallies.append((start, last_seen))
    return [(a, b) for a, b in rallies if (b - a) / fps >= min_len_s]


def detect_scene_cuts(frames_gray: Sequence[np.ndarray], thresh: float = 0.5) -> List[int]:
    """Histogram-difference cut detector (for highlight videos that jump between points)."""
    cuts, prev = [], None
    for i, f in enumerate(frames_gray):
        h = cv2.calcHist([f], [0], None, [32], [0, 256]).ravel()
        h /= max(h.sum(), 1)
        if prev is not None and 0.5 * np.abs(h - prev).sum() > thresh:
            cuts.append(i)
        prev = h
    return cuts


# ── Shot classification (rule baseline for racket sports) ───────────────────
def classify_shot(wrist_xy: Tuple[float, float], head_y: float, hip_center_x: float, dominant_hand: str, player_court_x_m: float, net_x_m: float, near_net_m: float = 3.0, first_hit_of_rally: bool = False) -> str:
    """Heuristic baseline using pose + court position. Image y grows downward.
    Replace with a trained classifier; this exists so the pipeline runs end-to-end."""
    wx, wy = wrist_xy
    if first_hit_of_rally and wy < head_y:
        return "serve"
    if wy < head_y:
        return "overhead"
    if abs(player_court_x_m - net_x_m) <= near_net_m:
        return "volley"
    right_side = wx > hip_center_x
    return "forehand" if (right_side == (dominant_hand == "right")) else "backhand"
