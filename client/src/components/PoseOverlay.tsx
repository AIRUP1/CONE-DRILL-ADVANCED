import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Eye, Zap, Info } from "lucide-react";

interface Keypoint {
  name: string;
  x: number;
  y: number;
  confidence: number;
  index: number;
}

interface Landmark {
  name: string;
  x: number;
  y: number;
  z: number;
  visibility: number;
  index: number;
}

interface JointAngle {
  joint: string;
  angle: number;
  confidence?: number;
  frameCount?: number;
}

interface PoseKeypointsData {
  yolo?: {
    model: string;
    keypointCount: number;
    keypoints: Keypoint[];
    jointAngles: JointAngle[];
  } | null;
  mediapipe?: {
    model: string;
    keypointCount: number;
    landmarks: Landmark[];
  } | null;
  aggregatedJointAngles?: JointAngle[] | null;
  frames?: number | null;
}

interface PoseVideoInfo {
  totalFrames: number;
  fps: number;
  durationS: number;
  sampledFrames: number;
}

interface PoseOverlayProps {
  annotatedFrameUrl?: string | null;
  mediapipeFrameUrl?: string | null;
  poseKeypoints?: PoseKeypointsData | null;
  poseVideoInfo?: PoseVideoInfo | null;
}

const CONFIDENCE_COLOR = (conf: number) => {
  if (conf >= 0.8) return "text-emerald-400";
  if (conf >= 0.5) return "text-amber-400";
  return "text-red-400";
};

const ANGLE_STATUS_COLOR = (angle: number) => {
  // Heuristic: most athletic joint angles are 90-170°
  if (angle >= 85 && angle <= 175) return "text-emerald-400";
  if (angle >= 60 && angle <= 180) return "text-amber-400";
  return "text-red-400";
};

export default function PoseOverlay({
  annotatedFrameUrl,
  mediapipeFrameUrl,
  poseKeypoints,
  poseVideoInfo,
}: PoseOverlayProps) {
  const [activeOverlay, setActiveOverlay] = useState<"yolo" | "mediapipe">("yolo");
  const [showKeypoints, setShowKeypoints] = useState(false);

  const hasYolo = !!annotatedFrameUrl;
  const hasMediapipe = !!mediapipeFrameUrl;
  const hasAny = hasYolo || hasMediapipe;

  const jointAngles =
    poseKeypoints?.aggregatedJointAngles ??
    poseKeypoints?.yolo?.jointAngles ??
    [];

  const yoloKeypoints = poseKeypoints?.yolo?.keypoints ?? [];
  const mpLandmarks = poseKeypoints?.mediapipe?.landmarks ?? [];

  if (!hasAny && !poseKeypoints) return null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
            <Activity className="w-4 h-4 text-violet-400" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm tracking-wide uppercase">
              Pose Estimation Analysis
            </h3>
            <p className="text-xs text-slate-400">
              YOLO11n-pose + MediaPipe BlazePose
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {poseVideoInfo && (
            <Badge variant="outline" className="border-violet-500/30 text-violet-300 text-xs">
              {poseVideoInfo.sampledFrames} frames · {poseVideoInfo.durationS.toFixed(1)}s · {poseVideoInfo.fps} fps
            </Badge>
          )}
          <Badge className="bg-violet-500/20 text-violet-300 border-violet-500/30 text-xs">
            <Zap className="w-3 h-3 mr-1" />
            Real Detection
          </Badge>
        </div>
      </div>

      {/* Overlay Image Viewer */}
      {hasAny && (
        <div className="rounded-xl border border-white/10 overflow-hidden bg-black/40">
          {/* Tab selector */}
          <div className="flex items-center gap-1 p-2 border-b border-white/10 bg-white/5">
            {hasYolo && (
              <button
                onClick={() => setActiveOverlay("yolo")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeOverlay === "yolo"
                    ? "bg-violet-500 text-white"
                    : "text-slate-400 hover:text-white hover:bg-white/10"
                }`}
              >
                YOLO11 Skeleton
              </button>
            )}
            {hasMediapipe && (
              <button
                onClick={() => setActiveOverlay("mediapipe")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeOverlay === "mediapipe"
                    ? "bg-cyan-500 text-white"
                    : "text-slate-400 hover:text-white hover:bg-white/10"
                }`}
              >
                MediaPipe BlazePose
              </button>
            )}
            <div className="ml-auto flex items-center gap-1 text-xs text-slate-500">
              <Info className="w-3 h-3" />
              <span>Best-confidence frame</span>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            {activeOverlay === "yolo" && annotatedFrameUrl && (
              <img
                src={annotatedFrameUrl}
                alt="YOLO11 Pose Skeleton Overlay"
                className="w-full max-h-[480px] object-contain bg-black"
              />
            )}
            {activeOverlay === "mediapipe" && mediapipeFrameUrl && (
              <img
                src={mediapipeFrameUrl}
                alt="MediaPipe BlazePose Overlay"
                className="w-full max-h-[480px] object-contain bg-black"
              />
            )}

            {/* Model badge overlay */}
            <div className="absolute top-3 left-3">
              {activeOverlay === "yolo" ? (
                <Badge className="bg-violet-600/90 text-white text-xs backdrop-blur-sm">
                  YOLO11n-pose · 17 keypoints
                </Badge>
              ) : (
                <Badge className="bg-cyan-600/90 text-white text-xs backdrop-blur-sm">
                  MediaPipe BlazePose · 33 landmarks
                </Badge>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Joint Angles Grid */}
      {jointAngles.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Measured Joint Angles
            </h4>
            <span className="text-xs text-slate-500">
              {jointAngles.length} joints detected
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {jointAngles.map((ja) => (
              <div
                key={ja.joint}
                className="bg-white/5 border border-white/10 rounded-lg p-3 hover:border-violet-500/30 transition-colors"
              >
                <div className="text-xs text-slate-400 mb-1 truncate">{ja.joint}</div>
                <div className={`text-lg font-bold ${ANGLE_STATUS_COLOR(ja.angle)}`}>
                  {ja.angle.toFixed(1)}°
                </div>
                {ja.confidence !== undefined && (
                  <div className={`text-xs mt-1 ${CONFIDENCE_COLOR(ja.confidence)}`}>
                    {(ja.confidence * 100).toFixed(0)}% conf
                  </div>
                )}
                {ja.frameCount !== undefined && (
                  <div className="text-xs text-slate-500 mt-0.5">
                    {ja.frameCount} frames
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Keypoint Details (collapsible) */}
      {(yoloKeypoints.length > 0 || mpLandmarks.length > 0) && (
        <div>
          <button
            onClick={() => setShowKeypoints(!showKeypoints)}
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            {showKeypoints ? "Hide" : "Show"} raw keypoint data
            {yoloKeypoints.length > 0 && (
              <span className="text-violet-400">({yoloKeypoints.length} YOLO pts)</span>
            )}
            {mpLandmarks.length > 0 && (
              <span className="text-cyan-400">({mpLandmarks.length} MP landmarks)</span>
            )}
          </button>

          {showKeypoints && (
            <Tabs defaultValue="yolo" className="mt-3">
              <TabsList className="bg-white/5 border border-white/10 h-8">
                {yoloKeypoints.length > 0 && (
                  <TabsTrigger value="yolo" className="text-xs h-6">
                    YOLO11 Keypoints
                  </TabsTrigger>
                )}
                {mpLandmarks.length > 0 && (
                  <TabsTrigger value="mediapipe" className="text-xs h-6">
                    MediaPipe Landmarks
                  </TabsTrigger>
                )}
              </TabsList>

              {yoloKeypoints.length > 0 && (
                <TabsContent value="yolo" className="mt-2">
                  <div className="bg-black/40 rounded-lg border border-white/10 overflow-hidden">
                    <div className="overflow-x-auto max-h-64 overflow-y-auto">
                      <table className="w-full text-xs">
                        <thead className="sticky top-0 bg-slate-900/90">
                          <tr className="text-slate-400 border-b border-white/10">
                            <th className="text-left px-3 py-2">Keypoint</th>
                            <th className="text-right px-3 py-2">X</th>
                            <th className="text-right px-3 py-2">Y</th>
                            <th className="text-right px-3 py-2">Confidence</th>
                          </tr>
                        </thead>
                        <tbody>
                          {yoloKeypoints.map((kp) => (
                            <tr
                              key={kp.index}
                              className="border-b border-white/5 hover:bg-white/5 transition-colors"
                            >
                              <td className="px-3 py-1.5 text-slate-300 capitalize">
                                {kp.name.replace(/_/g, " ")}
                              </td>
                              <td className="px-3 py-1.5 text-right text-slate-400 font-mono">
                                {kp.x.toFixed(1)}
                              </td>
                              <td className="px-3 py-1.5 text-right text-slate-400 font-mono">
                                {kp.y.toFixed(1)}
                              </td>
                              <td className={`px-3 py-1.5 text-right font-mono ${CONFIDENCE_COLOR(kp.confidence)}`}>
                                {(kp.confidence * 100).toFixed(0)}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </TabsContent>
              )}

              {mpLandmarks.length > 0 && (
                <TabsContent value="mediapipe" className="mt-2">
                  <div className="bg-black/40 rounded-lg border border-white/10 overflow-hidden">
                    <div className="overflow-x-auto max-h-64 overflow-y-auto">
                      <table className="w-full text-xs">
                        <thead className="sticky top-0 bg-slate-900/90">
                          <tr className="text-slate-400 border-b border-white/10">
                            <th className="text-left px-3 py-2">Landmark</th>
                            <th className="text-right px-3 py-2">X</th>
                            <th className="text-right px-3 py-2">Y</th>
                            <th className="text-right px-3 py-2">Z</th>
                            <th className="text-right px-3 py-2">Visibility</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mpLandmarks.map((lm) => (
                            <tr
                              key={lm.index}
                              className="border-b border-white/5 hover:bg-white/5 transition-colors"
                            >
                              <td className="px-3 py-1.5 text-slate-300 capitalize">
                                {lm.name.replace(/_/g, " ")}
                              </td>
                              <td className="px-3 py-1.5 text-right text-slate-400 font-mono">
                                {lm.x.toFixed(1)}
                              </td>
                              <td className="px-3 py-1.5 text-right text-slate-400 font-mono">
                                {lm.y.toFixed(1)}
                              </td>
                              <td className="px-3 py-1.5 text-right text-slate-400 font-mono">
                                {lm.z.toFixed(3)}
                              </td>
                              <td className={`px-3 py-1.5 text-right font-mono ${CONFIDENCE_COLOR(lm.visibility)}`}>
                                {(lm.visibility * 100).toFixed(0)}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </TabsContent>
              )}
            </Tabs>
          )}
        </div>
      )}

      {/* No pose data fallback */}
      {!hasAny && !jointAngles.length && (
        <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center">
          <Activity className="w-8 h-8 text-slate-500 mx-auto mb-2" />
          <p className="text-sm text-slate-400">
            Pose analysis will run automatically when you upload a video or photo.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Supports MP4, MOV, AVI, JPEG, PNG
          </p>
        </div>
      )}
    </div>
  );
}
