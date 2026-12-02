"""
Apex Motion — Pose Analysis Microservice
Runs on port 5001 alongside the Node.js app.
Provides YOLO11 Pose + MediaPipe landmark detection for videos and images.
Compatible with mediapipe >= 0.10.x (Tasks API).
"""

import os
import math
import json
import tempfile
import traceback
import base64
import urllib.request
import threading

import cv2
import numpy as np
from flask import Flask, request, jsonify

import movement_metrics as mm
from upscale import upscale_frame, upscale_video_file, needs_upscale

# ── YOLO11 Pose ──────────────────────────────────────────────────────────────
from ultralytics import YOLO

# ── MediaPipe Tasks API (0.10.x) ─────────────────────────────────────────────
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision as mp_vision
from mediapipe.tasks.python.vision import PoseLandmarker, PoseLandmarkerOptions, RunningMode
from mediapipe.tasks.python.vision import drawing_utils as mp_drawing_utils
from mediapipe.tasks.python.vision import drawing_styles as mp_drawing_styles

app = Flask(__name__)

# ── Download MediaPipe model bundle ──────────────────────────────────────────
MP_MODEL_PATH = "/tmp/pose_landmarker_full.task"
if not os.path.exists(MP_MODEL_PATH):
    print("[PoseService] Downloading MediaPipe pose landmarker model...")
    urllib.request.urlretrieve(
        "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task",
        MP_MODEL_PATH,
    )
    print("[PoseService] MediaPipe model downloaded ✓")

# ── Load YOLO11 model ─────────────────────────────────────────────────────────
print("[PoseService] Loading YOLO11n-pose model...")
yolo_model = YOLO("yolo11n-pose.pt")
print("[PoseService] YOLO11n-pose loaded ✓")

# ── YOLO keypoint names (COCO 17-point) ──────────────────────────────────────
YOLO_KP_NAMES = [
    "nose", "left_eye", "right_eye", "left_ear", "right_ear",
    "left_shoulder", "right_shoulder", "left_elbow", "right_elbow",
    "left_wrist", "right_wrist", "left_hip", "right_hip",
    "left_knee", "right_knee", "left_ankle", "right_ankle",
]

# ── MediaPipe 33-landmark names ───────────────────────────────────────────────
MP_LANDMARK_NAMES = [
    "nose","left_eye_inner","left_eye","left_eye_outer",
    "right_eye_inner","right_eye","right_eye_outer",
    "left_ear","right_ear","mouth_left","mouth_right",
    "left_shoulder","right_shoulder","left_elbow","right_elbow",
    "left_wrist","right_wrist","left_pinky","right_pinky",
    "left_index","right_index","left_thumb","right_thumb",
    "left_hip","right_hip","left_knee","right_knee",
    "left_ankle","right_ankle","left_heel","right_heel",
    "left_foot_index","right_foot_index",
]

# ── COCO skeleton connections ─────────────────────────────────────────────────
COCO_CONNECTIONS = [
    (0,1),(0,2),(1,3),(2,4),
    (5,6),(5,7),(7,9),(6,8),(8,10),
    (5,11),(6,12),(11,12),
    (11,13),(13,15),(12,14),(14,16),
]

# ── Joint angle definitions (YOLO 17-pt indices) ──────────────────────────────
JOINT_ANGLE_DEFS = [
    ("Right Knee",     16, 14, 12),
    ("Left Knee",      15, 13, 11),
    ("Right Hip",      14, 12,  6),
    ("Left Hip",       13, 11,  5),
    ("Right Elbow",    10,  8,  6),
    ("Left Elbow",      9,  7,  5),
    ("Right Shoulder",  8,  6, 12),
    ("Left Shoulder",   7,  5, 11),
]

# ── Helpers ───────────────────────────────────────────────────────────────────

def angle_between(a, vertex, b):
    va = np.array(a) - np.array(vertex)
    vb = np.array(b) - np.array(vertex)
    denom = np.linalg.norm(va) * np.linalg.norm(vb) + 1e-9
    cos_a = np.dot(va, vb) / denom
    return float(np.degrees(np.arccos(np.clip(cos_a, -1.0, 1.0))))


def compute_joint_angles(kpts_xy, kpts_conf):
    angles = []
    for name, a_idx, v_idx, b_idx in JOINT_ANGLE_DEFS:
        if kpts_conf[a_idx] > 0.3 and kpts_conf[v_idx] > 0.3 and kpts_conf[b_idx] > 0.3:
            ang = angle_between(kpts_xy[a_idx], kpts_xy[v_idx], kpts_xy[b_idx])
            angles.append({
                "joint": name,
                "angle": round(ang, 1),
                "confidence": round(float(min(kpts_conf[a_idx], kpts_conf[v_idx], kpts_conf[b_idx])), 3),
            })
    return angles


def symmetry_from_angles(angles):
    pairs = [
        ("Knee",     "Right Knee",     "Left Knee"),
        ("Hip",      "Right Hip",      "Left Hip"),
        ("Elbow",    "Right Elbow",    "Left Elbow"),
        ("Shoulder", "Right Shoulder", "Left Shoulder"),
    ]
    angle_map = {a["joint"]: a["angle"] for a in angles}
    imbalances = []
    for label, rk, lk in pairs:
        if rk in angle_map and lk in angle_map:
            r, l = angle_map[rk], angle_map[lk]
            diff = abs(r - l)
            severity = "minor" if diff < 5 else ("moderate" if diff < 15 else "critical")
            imbalances.append({
                "bodyPart": label,
                "leftValue": round(l, 1),
                "rightValue": round(r, 1),
                "unit": "°",
                "difference": round(diff, 1),
                "severity": severity,
                "recommendation": f"{diff:.1f}° asymmetry — add bilateral {label.lower()} mobility work.",
            })
    if imbalances:
        avg_diff = sum(i["difference"] for i in imbalances) / len(imbalances)
        score = max(0, min(100, round(100 - avg_diff * 2)))
    else:
        score = 85
    grade = "Excellent" if score >= 90 else ("Good" if score >= 75 else ("Fair" if score >= 60 else "Poor"))
    return score, grade, imbalances


def draw_yolo_skeleton(img_bgr, kpts_xy, kpts_conf):
    img = img_bgr.copy()
    for a, b in COCO_CONNECTIONS:
        if kpts_conf[a] > 0.3 and kpts_conf[b] > 0.3:
            cv2.line(img,
                     (int(kpts_xy[a][0]), int(kpts_xy[a][1])),
                     (int(kpts_xy[b][0]), int(kpts_xy[b][1])),
                     (0, 200, 255), 2, cv2.LINE_AA)
    for i, (x, y) in enumerate(kpts_xy):
        if kpts_conf[i] > 0.3:
            color = (0, 255, 128) if i % 2 == 0 else (255, 128, 0)
            cv2.circle(img, (int(x), int(y)), 5, color, -1, cv2.LINE_AA)
            cv2.circle(img, (int(x), int(y)), 6, (255, 255, 255), 1, cv2.LINE_AA)
    return img


def img_to_b64(img_bgr):
    _, buf = cv2.imencode(".png", img_bgr)
    return base64.b64encode(buf).decode("utf-8")


def run_yolo(frame_bgr, imgsz=None):
    """Run YOLO11 pose on a frame. For 4K frames, use imgsz=3840 to avoid downscaling."""
    h, w = frame_bgr.shape[:2]
    # Auto-select inference size: preserve 4K resolution if input is >= 2K
    if imgsz is None:
        imgsz = 3840 if w >= 3840 else (1920 if w >= 1920 else 640)
    results = yolo_model(frame_bgr, verbose=False, imgsz=imgsz)
    if not results or results[0].keypoints is None:
        return None, frame_bgr
    kpts_data = results[0].keypoints.data
    if kpts_data.shape[0] == 0:
        return None, frame_bgr
    kpts = kpts_data[0].cpu().numpy()
    kpts_xy = kpts[:, :2].tolist()
    kpts_conf = kpts[:, 2].tolist()
    keypoints = [
        {"name": YOLO_KP_NAMES[i], "x": round(kpts_xy[i][0], 2),
         "y": round(kpts_xy[i][1], 2), "confidence": round(kpts_conf[i], 3), "index": i}
        for i in range(17)
    ]
    joint_angles = compute_joint_angles(kpts_xy, kpts_conf)
    annotated = draw_yolo_skeleton(frame_bgr, kpts_xy, kpts_conf)
    return {"model": "yolo11n-pose", "keypointCount": 17, "keypoints": keypoints, "jointAngles": joint_angles}, annotated


# ── Cached MediaPipe landmarker (was re-created for every frame) ────────────
_MP_LOCK = threading.Lock()
_MP_LANDMARKER = None


def _get_landmarker():
    global _MP_LANDMARKER
    if _MP_LANDMARKER is None:
        _MP_LANDMARKER = PoseLandmarker.create_from_options(PoseLandmarkerOptions(
            base_options=mp_python.BaseOptions(model_asset_path=MP_MODEL_PATH),
            running_mode=RunningMode.IMAGE,
            num_poses=1,
            min_pose_detection_confidence=0.5,
            min_pose_presence_confidence=0.5,
            min_tracking_confidence=0.5,
        ))
    return _MP_LANDMARKER


def run_mediapipe(frame_bgr):
    """Run MediaPipe PoseLandmarker (Tasks API 0.10.x)."""
    h, w = frame_bgr.shape[:2]
    frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame_rgb)

    with _MP_LOCK:  # landmarker is built once; detect() is not thread-safe
        detection_result = _get_landmarker().detect(mp_image)

    annotated = frame_bgr.copy()
    if not detection_result.pose_landmarks:
        return None, annotated

    pose_lms = detection_result.pose_landmarks[0]
    landmarks = [
        {
            "name": MP_LANDMARK_NAMES[i] if i < len(MP_LANDMARK_NAMES) else f"lm_{i}",
            "x": round(lm.x * w, 2),
            "y": round(lm.y * h, 2),
            "z": round(lm.z, 4),
            "visibility": round(lm.visibility, 3),
            "index": i,
        }
        for i, lm in enumerate(pose_lms)
    ]

    # Draw MediaPipe skeleton using Tasks API drawing_utils
    annotated_rgb = frame_rgb.copy()
    from mediapipe.tasks.python.vision.pose_landmarker import PoseLandmarksConnections
    pose_connections = PoseLandmarksConnections.POSE_LANDMARKS
    mp_drawing_utils.draw_landmarks(
        annotated_rgb,
        pose_lms,
        connections=pose_connections,
        landmark_drawing_spec=mp_drawing_styles.get_default_pose_landmarks_style(),
    )
    annotated = cv2.cvtColor(annotated_rgb, cv2.COLOR_RGB2BGR)

    return {"model": "mediapipe-blazepose", "keypointCount": 33, "landmarks": landmarks}, annotated


# ── Routes ────────────────────────────────────────────────────────────────────

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "models": ["yolo11n-pose", "mediapipe-blazepose"],
                    "endpoints": ["/analyze-photo", "/analyze-video", "/analyze-movement", "/upscale-video"]})


@app.route("/analyze-photo", methods=["POST"])
def analyze_photo():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file provided"}), 400
        file_bytes = np.frombuffer(request.files["file"].read(), np.uint8)
        frame_bgr = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
        if frame_bgr is None:
            return jsonify({"error": "Could not decode image"}), 400

        yolo_result, yolo_annotated = run_yolo(frame_bgr)
        mp_result, mp_annotated = run_mediapipe(frame_bgr)

        symmetry = None
        if yolo_result and yolo_result.get("jointAngles"):
            score, grade, imbalances = symmetry_from_angles(yolo_result["jointAngles"])
            symmetry = {"symmetryScore": score, "symmetryGrade": grade, "imbalances": imbalances}

        primary = yolo_annotated if yolo_result else (mp_annotated if mp_result else frame_bgr)
        return jsonify({
            "success": True, "mediaType": "photo",
            "yolo": yolo_result, "mediapipe": mp_result,
            "symmetry": symmetry,
            "annotatedFrame": img_to_b64(primary),
            "mediapipeFrame": img_to_b64(mp_annotated) if mp_result else None,
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/analyze-video", methods=["POST"])
def analyze_video():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file provided"}), 400
        file = request.files["file"]
        suffix = os.path.splitext(file.filename or "video.mp4")[1] or ".mp4"
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            file.save(tmp.name)
            tmp_path = tmp.name

        cap = cv2.VideoCapture(tmp_path)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        duration_s = total_frames / fps
        vid_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        vid_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        is_4k = vid_width >= 3840 or vid_height >= 2160

        # Sample more frames for short clips, fewer for long 4K videos (memory)
        max_samples = 15 if is_4k else 30
        sample_indices = np.linspace(0, max(total_frames - 1, 0), min(max_samples, total_frames), dtype=int).tolist()

        frames_data = []
        best_frame_bgr = None
        best_conf = -1.0

        for frame_idx in sample_indices:
            cap.set(cv2.CAP_PROP_POS_FRAMES, frame_idx)
            ret, frame_bgr = cap.read()
            if not ret:
                continue
            yolo_result, yolo_annotated = run_yolo(frame_bgr, imgsz=3840 if is_4k else None)
            mp_result, _ = run_mediapipe(frame_bgr)
            frames_data.append({
                "frameIndex": int(frame_idx),
                "timestampS": round(frame_idx / fps, 3),
                "yolo": yolo_result,
                "mediapipe": mp_result,
            })
            if yolo_result:
                avg_conf = sum(k["confidence"] for k in yolo_result["keypoints"]) / 17
                if avg_conf > best_conf:
                    best_conf = avg_conf
                    best_frame_bgr = yolo_annotated

        cap.release()
        os.unlink(tmp_path)

        # Aggregate joint angles (median)
        all_angles: dict = {}
        for fd in frames_data:
            if fd["yolo"] and fd["yolo"].get("jointAngles"):
                for ja in fd["yolo"]["jointAngles"]:
                    all_angles.setdefault(ja["joint"], []).append(ja["angle"])

        aggregated = [
            {"joint": j, "angle": round(float(np.median(v)), 1), "frameCount": len(v)}
            for j, v in all_angles.items()
        ]

        symmetry = None
        if aggregated:
            score, grade, imbalances = symmetry_from_angles(aggregated)
            symmetry = {"symmetryScore": score, "symmetryGrade": grade, "imbalances": imbalances}

        return jsonify({
            "success": True, "mediaType": "video",
            "videoInfo": {
                "totalFrames": total_frames, "fps": round(fps, 2),
                "durationS": round(duration_s, 2), "sampledFrames": len(frames_data),
                "width": vid_width, "height": vid_height,
                "resolution": "4k" if is_4k else ("1080p" if vid_height >= 1080 else ("720p" if vid_height >= 720 else "sd")),
            },
            "aggregatedJointAngles": aggregated,
            "symmetry": symmetry,
            "frames": frames_data,
            "annotatedKeyFrame": img_to_b64(best_frame_bgr) if best_frame_bgr is not None else None,
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/analyze-photo-4k", methods=["POST"])
def analyze_photo_4k():
    """Dedicated 4K photo endpoint — same as /analyze-photo but enforces 4K YOLO inference size."""
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file provided"}), 400
        file_bytes = np.frombuffer(request.files["file"].read(), np.uint8)
        frame_bgr = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
        if frame_bgr is None:
            return jsonify({"error": "Could not decode image"}), 400

        h, w = frame_bgr.shape[:2]
        yolo_result, yolo_annotated = run_yolo(frame_bgr, imgsz=3840)
        mp_result, mp_annotated = run_mediapipe(frame_bgr)

        symmetry = None
        if yolo_result and yolo_result.get("jointAngles"):
            score, grade, imbalances = symmetry_from_angles(yolo_result["jointAngles"])
            symmetry = {"symmetryScore": score, "symmetryGrade": grade, "imbalances": imbalances}

        primary = yolo_annotated if yolo_result else (mp_annotated if mp_result else frame_bgr)
        return jsonify({
            "success": True, "mediaType": "photo_4k",
            "resolution": {"width": w, "height": h,
                           "label": "4k" if w >= 3840 else ("1080p" if h >= 1080 else "hd")},
            "yolo": yolo_result, "mediapipe": mp_result,
            "symmetry": symmetry,
            "annotatedFrame": img_to_b64(primary),
            "mediapipeFrame": img_to_b64(mp_annotated) if mp_result else None,
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ── Dense single-athlete tracking (sprints, COD, jumps) ──────────────────────

def pick_athlete(result, prev_center, frame_wh):
    """
    YOLO returns every person in frame (other lanes, coaches, officials). The old
    code always took person[0]. Here we keep the same athlete across frames:
    first frame -> largest box; later frames -> nearest hip-centre to the last one.
    """
    if not result or result.keypoints is None or result.keypoints.data.shape[0] == 0:
        return None
    kp = result.keypoints.data.cpu().numpy()
    boxes = result.boxes.xywh.cpu().numpy() if result.boxes is not None else None
    best, best_score = None, None
    for i in range(kp.shape[0]):
        cx, cy = mm.hip_center(kp[i][:, :2], kp[i][:, 2])
        if np.isnan(cx):
            continue
        if prev_center is None:
            score = -(boxes[i][2] * boxes[i][3]) if boxes is not None else 0.0
        else:
            score = math.hypot(cx - prev_center[0], cy - prev_center[1])
        if best_score is None or score < best_score:
            best, best_score = kp[i], score
    return best


@app.route("/upscale-video", methods=["POST"])
def upscale_video_route():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file provided"}), 400
        scale = int(request.form.get("scale", 2))
        f = request.files["file"]
        suffix = os.path.splitext(f.filename or "v.mp4")[1] or ".mp4"
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as src:
            f.save(src.name)
        dst = src.name + ".up.mp4"
        info = upscale_video_file(src.name, dst, scale=max(1, min(scale, 4)))
        with open(dst, "rb") as fh:
            payload = base64.b64encode(fh.read()).decode("utf-8")
        os.unlink(src.name)
        if os.path.exists(dst):
            os.unlink(dst)
        return jsonify({"success": True, "upscale": info, "videoB64": payload})
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/analyze-movement", methods=["POST"])
def analyze_movement():
    """
    form fields:
      file                 video
      kind                 sprint | cod | vertical | broad
      px_per_m             optional float: pixels per metre in the plane of motion
      camera_static        optional "true"/"false" (default true). Broadcast pans => false
      auto_upscale         optional "true"/"false" (default true)
      max_frames           optional int, cap on processed frames (default 400)
    Processes frames densely (every frame up to max_frames, else evenly strided)
    so contact/flight timing is not lost like the 30-frame sampler in /analyze-video.
    """
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file provided"}), 400
        kind = request.form.get("kind", "sprint")
        if kind not in mm.MOVEMENT_KINDS:
            return jsonify({"error": f"kind must be one of {sorted(mm.MOVEMENT_KINDS)}"}), 400
        px_per_m = request.form.get("px_per_m")
        cal = mm.Calibration(
            px_per_m=float(px_per_m) if px_per_m else None,
            camera_is_static=request.form.get("camera_static", "true").lower() != "false",
        )
        auto_up = request.form.get("auto_upscale", "true").lower() != "false"
        max_frames = int(request.form.get("max_frames", 400))

        f = request.files["file"]
        suffix = os.path.splitext(f.filename or "v.mp4")[1] or ".mp4"
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            f.save(tmp.name)
        cap = cv2.VideoCapture(tmp.name)
        total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
        vw, vh = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        stride = max(1, math.ceil(total / max_frames))
        eff_fps = fps / stride

        track = mm.Track()
        prev = None
        upscale_info = {"applied": False}
        idx = 0
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if idx % stride:
                idx += 1
                continue
            scale_f = 1.0
            if auto_up and needs_upscale(vw, vh):
                frame, upscale_info = upscale_frame(frame)
                scale_f = upscale_info["scale"]
            res = yolo_model(frame, verbose=False, imgsz=1920 if frame.shape[1] >= 1920 else 1280)
            kp = pick_athlete(res[0] if res else None, prev, frame.shape[:2])
            t = idx / fps
            if kp is None:
                for lst in (track.hip_x, track.hip_y, track.ankle_diff_y, track.lowest_ankle_y, track.heel_x):
                    lst.append(math.nan)
            else:
                xy, conf = kp[:, :2] / scale_f, kp[:, 2]  # back to source-pixel units
                cx, cy = mm.hip_center(xy, conf)
                if not math.isnan(cx):
                    prev = (cx * scale_f, cy * scale_f)
                ok_l, ok_r = conf[15] > 0.3, conf[16] > 0.3
                track.hip_x.append(cx); track.hip_y.append(cy)
                track.ankle_diff_y.append(float(xy[15][1] - xy[16][1]) if ok_l and ok_r else math.nan)
                ys = [xy[i][1] for i, ok_ in ((15, ok_l), (16, ok_r)) if ok_]
                track.lowest_ankle_y.append(float(max(ys)) if ys else math.nan)
                xs = [xy[i][0] for i, ok_ in ((15, ok_l), (16, ok_r)) if ok_]  # mean ankle x ~ foot position
                track.heel_x.append(float(np.mean(xs)) if xs else math.nan)
            track.times_s.append(t)
            idx += 1
        cap.release()
        os.unlink(tmp.name)

        usable = int(np.sum(~np.isnan(np.asarray(track.hip_x, dtype=float)))) if track.hip_x else 0
        metrics = mm.compute(kind, track, cal, eff_fps)
        if usable < len(track.times_s) * 0.6:
            metrics.setdefault("limits", []).append(
                f"Athlete tracked in only {usable}/{len(track.times_s)} frames; results are low confidence.")
        return jsonify({
            "success": True, "kind": kind,
            "videoInfo": {"fps": round(fps, 2), "effectiveFps": round(eff_fps, 2), "stride": stride,
                          "framesProcessed": len(track.times_s), "framesTracked": usable,
                          "width": vw, "height": vh, "totalFrames": total},
            "calibration": {"pxPerM": cal.px_per_m, "cameraStatic": cal.camera_is_static, "usable": cal.usable},
            "upscale": upscale_info,
            "metrics": metrics,
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("POSE_SERVICE_PORT", 5001))
    print(f"[PoseService] Starting on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=False, threaded=True)
