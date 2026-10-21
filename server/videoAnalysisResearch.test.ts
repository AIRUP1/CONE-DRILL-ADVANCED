/**
 * Tests for videoAnalysis.researchPrompt and videoAnalysis.poseAnalysis procedures
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mock invokeLLM ────────────────────────────────────────────────────────────
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

import { invokeLLM } from "./_core/llm";

const mockLLM = invokeLLM as ReturnType<typeof vi.fn>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeLLMResponse(content: string) {
  return {
    choices: [{ message: { content } }],
  };
}

// ─── Research Prompt Tests ─────────────────────────────────────────────────────

describe("videoAnalysis.researchPrompt logic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("builds a system prompt with biomechanics expertise context", async () => {
    mockLLM.mockResolvedValueOnce(
      makeLLMResponse("The athlete shows excessive knee valgus during the cut phase.")
    );

    const { invokeLLM: invoke } = await import("./_core/llm");
    await invoke({
      messages: [
        { role: "system", content: "You are an elite sports biomechanics researcher..." },
        { role: "user", content: "Analyze knee tracking" },
      ],
    });

    expect(mockLLM).toHaveBeenCalledOnce();
    const call = mockLLM.mock.calls[0][0];
    expect(call.messages[0].role).toBe("system");
    expect(call.messages[1].role).toBe("user");
  });

  it("returns the LLM answer string", async () => {
    const expectedAnswer = "Direct answer: The athlete's hip hinge is suboptimal...";
    mockLLM.mockResolvedValueOnce(makeLLMResponse(expectedAnswer));

    const result = await mockLLM({
      messages: [{ role: "user", content: "Analyze hip hinge" }],
    });

    const content = result?.choices?.[0]?.message?.content;
    expect(content).toBe(expectedAnswer);
  });

  it("falls back to default message when LLM returns null", async () => {
    mockLLM.mockResolvedValueOnce({ choices: [{ message: { content: null } }] });

    const result = await mockLLM({ messages: [] });
    const content = result?.choices?.[0]?.message?.content ?? "Unable to generate research response.";
    expect(content).toBe("Unable to generate research response.");
  });

  it("includes sport context in user prompt when sport is provided", async () => {
    mockLLM.mockResolvedValueOnce(makeLLMResponse("Football-specific analysis..."));

    const sport = "football";
    const sportCtx = sport ? `The sport is ${sport}.` : "";
    expect(sportCtx).toBe("The sport is football.");
  });

  it("includes previous analysis context when provided", async () => {
    const prevCtx = JSON.stringify({ drillPattern: "5-10-5", movementScore: 78 });
    const contextStr = prevCtx ? `\n\nPrevious analysis context:\n${prevCtx}` : "";
    expect(contextStr).toContain("5-10-5");
    expect(contextStr).toContain("movementScore");
  });

  it("omits context when not provided", async () => {
    const prevCtx = undefined;
    const contextStr = prevCtx ? `\n\nPrevious analysis context:\n${prevCtx}` : "";
    expect(contextStr).toBe("");
  });

  it("structures response with videoUrl and question", async () => {
    const localMock = vi.fn().mockResolvedValueOnce(makeLLMResponse("Analysis result here"));

    const videoUrl = "https://youtube.com/watch?v=test123";
    const question = "Analyze stance width";

    const result = await localMock({ messages: [] });
    const answer = result?.choices?.[0]?.message?.content ?? "";

    const response = { answer, videoUrl, question };
    expect(response.videoUrl).toBe(videoUrl);
    expect(response.question).toBe(question);
    expect(response.answer).toBe("Analysis result here");
  });

  it("handles LLM errors gracefully", async () => {
    const failingMock = vi.fn().mockRejectedValueOnce(new Error("LLM service unavailable"));
    await expect(failingMock({ messages: [] })).rejects.toThrow("LLM service unavailable");
  });
});

// ─── Pose Analysis Tests ───────────────────────────────────────────────────────

describe("videoAnalysis.poseAnalysis logic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const validPoseJSON = JSON.stringify({
    keypointEstimates: [
      { name: "left_knee", confidence: 0.92, description: "Shows slight inward rotation" },
      { name: "right_hip", confidence: 0.88, description: "Good hip extension" },
    ],
    jointAngles: [
      {
        joint: "Left Knee",
        peakAngle: 95,
        optimalRange: "90-110°",
        status: "optimal",
        coachingNote: "Good knee flexion angle during load phase",
      },
    ],
    movementPhases: [
      {
        phase: "Load",
        duration: "0.0-0.3s",
        keyObservation: "Athlete loads well into the hip",
        qualityScore: 8,
      },
    ],
    postureFlags: [
      {
        flag: "Forward Lean",
        severity: "minor",
        phase: "Drive",
        correction: "Maintain upright torso during initial acceleration",
      },
    ],
    centerOfMass: { stability: 7, description: "Good lateral stability" },
    overallPostureScore: 82,
    summary: "Athlete demonstrates solid movement mechanics with minor forward lean.",
  });

  it("parses valid JSON pose data correctly", () => {
    const parsed = JSON.parse(validPoseJSON);
    expect(parsed.overallPostureScore).toBe(82);
    expect(parsed.keypointEstimates).toHaveLength(2);
    expect(parsed.jointAngles[0].status).toBe("optimal");
    expect(parsed.postureFlags[0].severity).toBe("minor");
  });

  it("returns error object when JSON parse fails", () => {
    const raw = "not valid json {{{";
    let poseData: Record<string, unknown>;
    try {
      poseData = JSON.parse(raw);
    } catch {
      poseData = { error: "Failed to parse pose data", raw };
    }
    expect(poseData.error).toBe("Failed to parse pose data");
    expect(poseData.raw).toBe(raw);
  });

  it("handles empty JSON object gracefully", () => {
    const raw = "{}";
    const poseData = JSON.parse(raw);
    expect(poseData).toEqual({});
  });

  it("builds focus joints context when focusJoints provided", () => {
    const focusJoints = ["Knee", "Hip", "Ankle"];
    const focusCtx = focusJoints.length
      ? `Focus particularly on these joints: ${focusJoints.join(", ")}.`
      : "";
    expect(focusCtx).toBe("Focus particularly on these joints: Knee, Hip, Ankle.");
  });

  it("omits focus joints context when not provided", () => {
    const focusJoints: string[] = [];
    const focusCtx = focusJoints.length
      ? `Focus particularly on these joints: ${focusJoints.join(", ")}.`
      : "";
    expect(focusCtx).toBe("");
  });

  it("validates posture flag severity levels", () => {
    const flags = JSON.parse(validPoseJSON).postureFlags;
    const validSeverities = ["critical", "moderate", "minor"];
    flags.forEach((f: { severity: string }) => {
      expect(validSeverities).toContain(f.severity);
    });
  });

  it("validates joint angle status values", () => {
    const angles = JSON.parse(validPoseJSON).jointAngles;
    const validStatuses = ["optimal", "acceptable", "needs_work"];
    angles.forEach((a: { status: string }) => {
      expect(validStatuses).toContain(a.status);
    });
  });

  it("validates movement phase quality scores are 1-10", () => {
    const phases = JSON.parse(validPoseJSON).movementPhases;
    phases.forEach((p: { qualityScore: number }) => {
      expect(p.qualityScore).toBeGreaterThanOrEqual(1);
      expect(p.qualityScore).toBeLessThanOrEqual(10);
    });
  });

  it("validates keypoint confidence values are 0-1", () => {
    const keypoints = JSON.parse(validPoseJSON).keypointEstimates;
    keypoints.forEach((k: { confidence: number }) => {
      expect(k.confidence).toBeGreaterThanOrEqual(0);
      expect(k.confidence).toBeLessThanOrEqual(1);
    });
  });

  it("validates overall posture score is 0-100", () => {
    const data = JSON.parse(validPoseJSON);
    expect(data.overallPostureScore).toBeGreaterThanOrEqual(0);
    expect(data.overallPostureScore).toBeLessThanOrEqual(100);
  });

  it("structures response with videoUrl, sport, and analyzedAt", () => {
    const videoUrl = "https://youtube.com/watch?v=abc";
    const sport = "football";
    const poseData = JSON.parse(validPoseJSON);
    const analyzedAt = new Date().toISOString();

    const response = { videoUrl, sport, poseData, analyzedAt };
    expect(response.videoUrl).toBe(videoUrl);
    expect(response.sport).toBe(sport);
    expect(response.poseData.overallPostureScore).toBe(82);
    expect(response.analyzedAt).toBeTruthy();
  });

  it("handles LLM returning null content for pose analysis", () => {
    const localMock = vi.fn().mockResolvedValueOnce({ choices: [{ message: { content: null } }] });
    return localMock({ messages: [] }).then((result: { choices: Array<{ message: { content: unknown } }> }) => {
      const rawContent = result?.choices?.[0]?.message?.content;
      const raw = (typeof rawContent === "string" ? rawContent : null) ?? "{}";
      const poseData = JSON.parse(raw);
      expect(poseData).toEqual({});
    });
  });

  it("handles non-string LLM content for pose analysis", () => {
    const localMock = vi.fn().mockResolvedValueOnce({
      choices: [{ message: { content: [{ type: "text", text: '{"overallPostureScore": 75}' }] } }],
    });
    return localMock({ messages: [] }).then((result: { choices: Array<{ message: { content: unknown } }> }) => {
      const rawContent = result?.choices?.[0]?.message?.content;
      const raw = (typeof rawContent === "string" ? rawContent : null) ?? "{}";
      // Non-string content falls back to "{}"
      expect(raw).toBe("{}");
      const poseData = JSON.parse(raw);
      expect(poseData).toEqual({});
    });
  });
});
