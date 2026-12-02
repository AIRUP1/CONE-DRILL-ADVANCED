"""
Apex Motion — frame / video upscaling.

What upscaling does and does NOT do (surfaced to the user in the UI):
  * It helps the pose detector find small / distant athletes (broadcast track
    footage, wide NFL Combine shots) and makes overlays readable.
  * It does NOT add real motion information. Frame rate, motion blur and true
    detail are unchanged, so contact-time and flight-time accuracy are still
    limited by the SOURCE fps. Never claim sub-frame timing from upscaled video.

Backends, best first:
  1. OpenCV dnn_superres (EDSR / ESPCN / FSRCNN) if SR_MODEL_PATH + SR_MODEL_NAME
     + SR_SCALE are set and opencv-contrib is installed.
  2. Lanczos4 resize + mild unsharp mask (always available).
Video: ffmpeg lanczos + unsharp (no per-frame python loop), original audio dropped.
"""
from __future__ import annotations

import os
import shutil
import subprocess
from typing import Optional, Tuple

import cv2
import numpy as np

_sr = None
_sr_tried = False


def _load_sr():
    """Lazy-load dnn_superres once. Returns (sr, scale) or (None, 1)."""
    global _sr, _sr_tried
    if _sr_tried:
        return (_sr, int(os.environ.get("SR_SCALE", "2"))) if _sr else (None, 1)
    _sr_tried = True
    path, name = os.environ.get("SR_MODEL_PATH"), os.environ.get("SR_MODEL_NAME")
    if not (path and name and os.path.exists(path)):
        return None, 1
    try:
        sr = cv2.dnn_superres.DnnSuperResImpl_create()
        sr.readModel(path)
        scale = int(os.environ.get("SR_SCALE", "2"))
        sr.setModel(name.lower(), scale)
        _sr = sr
        return sr, scale
    except Exception as exc:  # opencv-contrib missing or bad model
        print(f"[Upscale] dnn_superres unavailable ({exc}); using Lanczos")
        return None, 1


def needs_upscale(width: int, height: int, min_short_side: int = 720) -> bool:
    return min(width, height) < min_short_side


def upscale_frame(frame_bgr: np.ndarray, target_short_side: int = 1080) -> Tuple[np.ndarray, dict]:
    """Upscale to ~target_short_side (never downscale). Returns (frame, info)."""
    h, w = frame_bgr.shape[:2]
    short = min(h, w)
    info = {"applied": False, "method": None, "scale": 1.0, "srcSize": [w, h], "outSize": [w, h]}
    if short >= target_short_side:
        return frame_bgr, info

    sr, sr_scale = _load_sr()
    if sr is not None:
        out = sr.upsample(frame_bgr)
        method = f"dnn_superres x{sr_scale}"
    else:
        scale = target_short_side / short
        out = cv2.resize(frame_bgr, None, fx=scale, fy=scale, interpolation=cv2.INTER_LANCZOS4)
        blur = cv2.GaussianBlur(out, (0, 0), 1.2)
        out = cv2.addWeighted(out, 1.35, blur, -0.35, 0)  # mild unsharp
        method = "lanczos4+unsharp"
    oh, ow = out.shape[:2]
    info.update({"applied": True, "method": method, "scale": round(ow / w, 3), "outSize": [ow, oh]})
    return out, info


def upscale_video_file(src: str, dst: str, scale: int = 2, max_short_side: int = 2160) -> dict:
    """ffmpeg upscale to a new mp4. Raises RuntimeError if ffmpeg is missing/fails."""
    if not shutil.which("ffmpeg"):
        raise RuntimeError("ffmpeg not found on PATH")
    cap = cv2.VideoCapture(src)
    w, h = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    cap.release()
    if min(w, h) * scale > max_short_side:
        scale = max(1, max_short_side // max(min(w, h), 1))
    if scale <= 1:
        shutil.copyfile(src, dst)
        return {"applied": False, "reason": "already at/above max resolution", "fps": fps}
    vf = f"scale=iw*{scale}:ih*{scale}:flags=lanczos,unsharp=5:5:0.8:3:3:0.0"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-vf", vf,
           "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-an", dst]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip()[-400:] or "ffmpeg failed")
    return {"applied": True, "method": "ffmpeg lanczos+unsharp", "scale": scale,
            "srcSize": [w, h], "outSize": [w * scale, h * scale], "fps": fps,
            "note": "Frame rate unchanged: timing accuracy is still limited by the source fps."}
