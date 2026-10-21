// ============================================================
// DrillGuide — Cone Drill Directions & Platform How-To Guide
// ============================================================

import { useState } from "react";
import { Link } from "wouter";
import {
  BookOpen, Play, ChevronDown, ChevronUp, Search, Filter,
  Zap, Target, Users, Video, Dumbbell, MapPin, Trophy,
  ArrowRight, CheckCircle, Info, Star, Clock, Activity
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// ─── Types ────────────────────────────────────────────────────────────────────

interface DrillDirection {
  id: string;
  name: string;
  category: string;
  sports: string[];
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Elite";
  coneCount: number;
  distanceYards: string;
  timeTarget: string;
  setup: string;
  steps: string[];
  coachingCues: string[];
  commonErrors: string[];
  sportApplications: string;
  variations: string[];
}

// ─── Drill Data ───────────────────────────────────────────────────────────────

const DRILLS: DrillDirection[] = [
  {
    id: "pro-agility-5-10-5",
    name: "Pro Agility Shuttle (5-10-5)",
    category: "Combine Classic",
    sports: ["Football", "Basketball", "Soccer", "Baseball", "Hockey", "Lacrosse"],
    difficulty: "Intermediate",
    coneCount: 3,
    distanceYards: "20 yards total",
    timeTarget: "4.0–4.5 sec (elite)",
    setup: "Place 3 cones in a straight line, each 5 yards apart. The athlete starts at the middle cone in a 2-point or 3-point stance.",
    steps: [
      "Start at the middle cone in a 3-point stance facing down the line.",
      "On the signal, sprint 5 yards to the right cone and touch the line with your right hand.",
      "Reverse direction and sprint 10 yards to the far left cone, touching the line with your left hand.",
      "Reverse direction again and sprint 5 yards back through the middle cone to finish.",
    ],
    coachingCues: [
      "Drive off the outside foot when planting — don't let your momentum carry you past the cone.",
      "Keep your hips low and your center of gravity down during the cuts.",
      "Pump your arms aggressively to power the direction change.",
      "Touch the line with the hand closest to the ground — don't reach across your body.",
    ],
    commonErrors: [
      "Over-striding past the cone on the first cut, wasting time.",
      "Standing upright during the change of direction instead of staying low.",
      "Crossing feet during the cut instead of using a proper plant-and-push.",
    ],
    sportApplications: "The 5-10-5 is the standard NFL Combine agility test and is used across all field sports to measure lateral quickness and change-of-direction ability. It directly translates to route running, defensive pursuit angles, and gap-filling in basketball.",
    variations: ["Left-first start", "Standing start", "Reaction start (coach signals direction)", "Weighted vest version"],
  },
  {
    id: "l-drill-3-cone",
    name: "L-Drill (3-Cone)",
    category: "Combine Classic",
    sports: ["Football", "Basketball", "Soccer", "Lacrosse", "Rugby"],
    difficulty: "Advanced",
    coneCount: 3,
    distanceYards: "~18 yards total",
    timeTarget: "6.5–7.2 sec (elite)",
    setup: "Place 3 cones in an L-shape: Cone A at the start, Cone B 5 yards north, Cone C 5 yards east of Cone B.",
    steps: [
      "Start at Cone A in a 3-point stance.",
      "Sprint 5 yards to Cone B and touch the line.",
      "Sprint back 5 yards to Cone A and touch the line.",
      "Sprint back to Cone B, round it tightly, and sprint to Cone C.",
      "Round Cone C and sprint back to Cone B.",
      "Round Cone B and sprint back to Cone A to finish.",
    ],
    coachingCues: [
      "Hug each cone as tightly as possible — every inch of extra distance costs time.",
      "Use a crossover step when rounding Cone C to maintain momentum.",
      "Keep your eyes up to see the next cone before you arrive at the current one.",
      "Drive your inside arm through the turn to power the change of direction.",
    ],
    commonErrors: [
      "Wide arcs around cones instead of tight cuts.",
      "Slowing down too early before the cone.",
      "Losing balance during the figure-8 portion around Cones B and C.",
    ],
    sportApplications: "The L-Drill tests the ability to accelerate, decelerate, and change direction in multiple planes. It is particularly valuable for skill positions in football, midfielders in soccer, and guards in basketball who must navigate tight spaces.",
    variations: ["Mirror L-Drill (start from right)", "Backward start", "Reaction cue version"],
  },
  {
    id: "t-drill",
    name: "T-Drill",
    category: "Multi-Directional",
    sports: ["Football", "Basketball", "Soccer", "Tennis", "Hockey", "Baseball"],
    difficulty: "Intermediate",
    coneCount: 4,
    distanceYards: "~36 yards total",
    timeTarget: "9.5–11.0 sec (elite)",
    setup: "Place Cone A at the start. Place Cone B 10 yards directly ahead. Place Cone C 5 yards to the left of B and Cone D 5 yards to the right of B, forming a T-shape.",
    steps: [
      "Start at Cone A and sprint 10 yards to Cone B.",
      "Shuffle laterally 5 yards to the left to Cone C and touch it.",
      "Shuffle laterally 10 yards to the right to Cone D and touch it.",
      "Shuffle laterally 5 yards back to the left to Cone B.",
      "Backpedal 10 yards back to Cone A to finish.",
    ],
    coachingCues: [
      "Never cross your feet during the lateral shuffle — maintain a wide base.",
      "Stay low in an athletic stance throughout the entire drill.",
      "Touch each cone with the hand on the same side as the cone.",
      "Accelerate out of each touch immediately — don't pause.",
    ],
    commonErrors: [
      "Crossing feet during the shuffle, which slows lateral speed.",
      "Standing upright instead of maintaining a bent-knee athletic stance.",
      "Jogging the backpedal instead of sprinting it.",
    ],
    sportApplications: "The T-Drill develops all four movement directions: forward sprint, lateral shuffle, and backpedal. It is a staple for defensive backs, tennis players, and basketball defenders who must move in all directions without turning their back to the play.",
    variations: ["Cone touch with both hands", "Add a ball dribble", "Reaction version with coach pointing direction"],
  },
  {
    id: "illinois-agility",
    name: "Illinois Agility Test",
    category: "Assessment",
    sports: ["Soccer", "Rugby", "Hockey", "Football", "Basketball", "Lacrosse"],
    difficulty: "Intermediate",
    coneCount: 8,
    distanceYards: "~60 yards total",
    timeTarget: "15.0–17.0 sec (elite)",
    setup: "Set up a 10m × 5m rectangle with a cone at each corner. Place 4 cones in a line down the center, spaced 3.3m apart.",
    steps: [
      "Lie face down at the start cone with hands by your shoulders.",
      "On the signal, jump up and sprint to the far end of the rectangle.",
      "Turn right and sprint back to the near end.",
      "Weave through the 4 center cones in a slalom pattern.",
      "Sprint to the far end and turn left.",
      "Sprint back to the start/finish line.",
    ],
    coachingCues: [
      "Explode off the ground quickly — the lying start tests reactive power.",
      "Lean into each slalom turn to maintain momentum.",
      "Keep your stride short and choppy through the slalom section.",
      "Drive your knees up on the final sprint to maximize speed.",
    ],
    commonErrors: [
      "Slow ground reaction on the lying start.",
      "Knocking over slalom cones by cutting too wide.",
      "Decelerating before the finish line instead of running through it.",
    ],
    sportApplications: "The Illinois Agility Test is a validated fitness assessment used in professional soccer, rugby, and military fitness testing. It measures overall agility, body control, and the ability to accelerate from a static position.",
    variations: ["Standard timed test", "Competitive head-to-head version", "Weighted vest version for advanced athletes"],
  },
  {
    id: "x-drill",
    name: "X-Drill",
    category: "Multi-Directional",
    sports: ["Football", "Basketball", "Soccer", "Tennis", "Baseball"],
    difficulty: "Intermediate",
    coneCount: 4,
    distanceYards: "~40 yards total",
    timeTarget: "10–13 sec",
    setup: "Place 4 cones in a square, each 5 yards apart. Label them A (start, bottom-left), B (bottom-right), C (top-right), D (top-left).",
    steps: [
      "Start at Cone A and sprint diagonally to Cone C.",
      "Shuffle laterally to Cone D.",
      "Sprint diagonally back to Cone B.",
      "Shuffle laterally back to Cone A to finish.",
    ],
    coachingCues: [
      "Explode on the diagonal sprint — this is your top-speed segment.",
      "Transition smoothly from the sprint to the shuffle without a full stop.",
      "Keep your hips square during the lateral shuffle.",
    ],
    commonErrors: [
      "Turning the body during the shuffle instead of staying square.",
      "Rounding the diagonal sprints instead of running straight lines.",
    ],
    sportApplications: "The X-Drill trains the transition between linear speed and lateral quickness, which is critical for wide receivers, outfielders, and tennis players who must cover diagonal ground quickly.",
    variations: ["Reverse direction", "Add backpedal on one segment", "Ball-in-hand version"],
  },
  {
    id: "cloverleaf",
    name: "Cloverleaf Drill",
    category: "Circular / Curvilinear",
    sports: ["Soccer", "Football", "Basketball", "Rugby", "Hockey"],
    difficulty: "Advanced",
    coneCount: 5,
    distanceYards: "~50 yards total",
    timeTarget: "12–16 sec",
    setup: "Place a center cone with 4 outer cones in the cardinal directions (N, S, E, W), each 5 yards from center.",
    steps: [
      "Start at the center cone.",
      "Sprint to the North cone, loop around it, and return to center.",
      "Sprint to the East cone, loop around it, and return to center.",
      "Sprint to the South cone, loop around it, and return to center.",
      "Sprint to the West cone, loop around it, and return to center.",
    ],
    coachingCues: [
      "Lean into each loop — use your inside arm to drive around the cone.",
      "Accelerate out of each loop back toward center.",
      "Keep your eyes on the next cone while looping the current one.",
    ],
    commonErrors: [
      "Wide loops that add unnecessary distance.",
      "Decelerating too early before the outer cone.",
      "Losing the sequence and going to the wrong cone.",
    ],
    sportApplications: "The Cloverleaf develops curvilinear running mechanics and the ability to loop around opponents, which is essential for soccer wingers, basketball ball-handlers, and rugby backs.",
    variations: ["Random order (coach calls direction)", "Reverse loops", "Sprint all 4 without returning to center"],
  },
  {
    id: "w-drill",
    name: "W-Drill",
    category: "Multi-Directional",
    sports: ["Football", "Soccer", "Basketball", "Hockey", "Lacrosse"],
    difficulty: "Intermediate",
    coneCount: 5,
    distanceYards: "~35 yards total",
    timeTarget: "8–11 sec",
    setup: "Place 5 cones in a W-pattern: A and E on the baseline 20 yards apart, B and D 5 yards forward and 5 yards inward from A and E respectively, C in the center 10 yards forward.",
    steps: [
      "Start at Cone A and sprint diagonally forward to Cone B.",
      "Sprint diagonally back to Cone C.",
      "Sprint diagonally forward to Cone D.",
      "Sprint diagonally back to Cone E.",
    ],
    coachingCues: [
      "Chop your steps as you approach each cone to decelerate efficiently.",
      "Plant on the outside foot and explode in the new direction.",
      "Keep your weight forward — don't sit back during the cuts.",
    ],
    commonErrors: [
      "Overrunning cones due to poor deceleration.",
      "Planting on the wrong foot, causing an inefficient cut.",
    ],
    sportApplications: "The W-Drill replicates the cutting patterns of wide receivers running routes, soccer midfielders pressing and recovering, and basketball guards navigating screens.",
    variations: ["DB W-Drill (backpedal start)", "Add ball reception at each cone", "Resistance band version"],
  },
  {
    id: "z-drill",
    name: "Z-Drill (Lateral Shuffle)",
    category: "Lateral Speed",
    sports: ["Basketball", "Tennis", "Baseball", "Football", "Soccer"],
    difficulty: "Beginner",
    coneCount: 4,
    distanceYards: "~30 yards total",
    timeTarget: "7–10 sec",
    setup: "Place 4 cones in a Z-pattern: A (start, bottom-left), B (bottom-right, 10 yards right), C (top-left, 10 yards forward and 10 yards left), D (top-right, 10 yards right of C).",
    steps: [
      "Start at Cone A and shuffle laterally to Cone B.",
      "Sprint diagonally forward to Cone C.",
      "Shuffle laterally to Cone D to finish.",
    ],
    coachingCues: [
      "Stay in a low defensive stance during the shuffle segments.",
      "Accelerate hard on the diagonal sprint segment.",
      "Keep your feet wider than shoulder-width during the shuffle.",
    ],
    commonErrors: [
      "Crossing feet during the shuffle.",
      "Standing upright between segments.",
    ],
    sportApplications: "The Z-Drill is a fundamental defensive movement drill used in basketball, tennis, and baseball to develop lateral quickness and the ability to transition between lateral and linear movement.",
    variations: ["Shuffle-sprint-shuffle", "Add a ball dribble", "Resistance band version"],
  },
  {
    id: "5-cone-star",
    name: "5-Cone Star Drill",
    category: "Circular / Curvilinear",
    sports: ["Soccer", "Basketball", "Football", "Rugby", "Hockey", "Lacrosse"],
    difficulty: "Advanced",
    coneCount: 5,
    distanceYards: "~50 yards total",
    timeTarget: "12–16 sec",
    setup: "Place a center cone with 4 outer cones at 45° angles (NE, NW, SE, SW), each 7 yards from center.",
    steps: [
      "Start at the center cone.",
      "Sprint to the NE cone and back to center.",
      "Sprint to the NW cone and back to center.",
      "Sprint to the SE cone and back to center.",
      "Sprint to the SW cone and back to center.",
    ],
    coachingCues: [
      "Accelerate through the center cone — don't decelerate at center.",
      "Use a two-foot brake at each outer cone to stop momentum efficiently.",
      "Keep your head up to track the next cone.",
    ],
    commonErrors: [
      "Pausing at the center cone instead of flowing through it.",
      "Losing balance during the diagonal cuts.",
    ],
    sportApplications: "The 5-Cone Star develops 360° agility and is used in soccer fitness testing, basketball conditioning, and rugby pre-season camps.",
    variations: ["Random order (coach calls)", "Reverse direction", "Timed competitive version"],
  },
  {
    id: "nebraska-agility",
    name: "Nebraska Agility Drill",
    category: "Multi-Directional",
    sports: ["Football", "Basketball", "Soccer"],
    difficulty: "Intermediate",
    coneCount: 4,
    distanceYards: "~40 yards total",
    timeTarget: "9–12 sec",
    setup: "Place 4 cones in a square, 5 yards apart. Start at one corner.",
    steps: [
      "Sprint forward to the far cone.",
      "Shuffle laterally to the right cone.",
      "Backpedal to the near cone.",
      "Shuffle laterally back to the start cone.",
    ],
    coachingCues: [
      "Transition smoothly between each movement pattern.",
      "Stay low throughout — especially during the backpedal.",
      "Drive your arms on the forward sprint.",
    ],
    commonErrors: [
      "Turning the body during the backpedal.",
      "Slowing down on the shuffle instead of maintaining speed.",
    ],
    sportApplications: "The Nebraska Drill is a complete agility circuit that trains all four primary movement directions in a single rep. It is widely used in college football and basketball conditioning programs.",
    variations: ["Reverse direction", "Add a ball", "Resistance band version"],
  },
  {
    id: "4-cone-box",
    name: "4-Cone Box Drill",
    category: "Multi-Directional",
    sports: ["Football", "Basketball", "Soccer", "Hockey", "Tennis"],
    difficulty: "Beginner",
    coneCount: 4,
    distanceYards: "~20 yards total",
    timeTarget: "6–9 sec",
    setup: "Place 4 cones in a square, 5 yards apart. Start at one corner.",
    steps: [
      "Sprint forward to the far-left cone.",
      "Shuffle right to the far-right cone.",
      "Backpedal to the near-right cone.",
      "Shuffle left back to the start cone.",
    ],
    coachingCues: [
      "Maintain an athletic stance throughout the entire drill.",
      "Accelerate immediately after each direction change.",
      "Keep your eyes forward even during the backpedal.",
    ],
    commonErrors: [
      "Rounding corners instead of making sharp 90° cuts.",
      "Losing the athletic stance and standing upright.",
    ],
    sportApplications: "The 4-Cone Box is a foundational agility drill used in youth and high school programs to teach the four primary movement patterns in a simple, repeatable format.",
    variations: ["Clockwise and counterclockwise", "Add a ball", "Reaction version"],
  },
  {
    id: "change-of-pace",
    name: "Change of Pace Drill",
    category: "Speed Variation",
    sports: ["Football", "Soccer", "Basketball", "Rugby"],
    difficulty: "Intermediate",
    coneCount: 5,
    distanceYards: "~40 yards total",
    timeTarget: "10–14 sec",
    setup: "Place 5 cones in a straight line, 10 yards apart.",
    steps: [
      "Jog at 50% speed to the first cone.",
      "Accelerate to 90% speed to the second cone.",
      "Decelerate back to 50% to the third cone.",
      "Accelerate to 100% speed to the fourth cone.",
      "Decelerate and stop at the fifth cone.",
    ],
    coachingCues: [
      "The deceleration is as important as the acceleration — control it.",
      "Lean forward when accelerating and sit back slightly when decelerating.",
      "Keep your stride rate high even at lower speeds.",
    ],
    commonErrors: [
      "Abrupt stops instead of smooth deceleration.",
      "Not reaching true top speed on the acceleration segments.",
    ],
    sportApplications: "Change of pace is one of the most effective tools for beating defenders. This drill trains the neuromuscular pattern of varying speed intentionally, which is used by running backs, wingers, and basketball guards.",
    variations: ["Add a ball dribble", "Reaction cue for acceleration", "Backward version"],
  },
  {
    id: "circle-drill",
    name: "Circle Drill",
    category: "Circular / Curvilinear",
    sports: ["Soccer", "Basketball", "Football", "Rugby"],
    difficulty: "Beginner",
    coneCount: 6,
    distanceYards: "~30 yards total",
    timeTarget: "8–12 sec",
    setup: "Place 6 cones in a circle approximately 5 yards in radius.",
    steps: [
      "Start at any cone and sprint clockwise around the full circle.",
      "Complete one full lap and return to the start cone.",
      "Immediately reverse direction and sprint counterclockwise for one full lap.",
    ],
    coachingCues: [
      "Lean into the circle — your inside shoulder should be lower than your outside shoulder.",
      "Use short, choppy steps to maintain speed through the curve.",
      "Drive your outside arm across your body to power the turn.",
    ],
    commonErrors: [
      "Running in a straight-line path instead of following the circle.",
      "Leaning outward instead of inward on the curve.",
    ],
    sportApplications: "Curvilinear running is used constantly in soccer (running around defenders), basketball (cutting around screens), and football (running routes). The Circle Drill develops the specific mechanics of curved-path sprinting.",
    variations: ["Tighter circle (3-yard radius)", "Add a ball", "Competitive relay version"],
  },
  {
    id: "sprint-shuffle-sprint",
    name: "Sprint-Shuffle-Sprint",
    category: "Lateral Speed",
    sports: ["Basketball", "Football", "Soccer", "Tennis"],
    difficulty: "Beginner",
    coneCount: 3,
    distanceYards: "~30 yards total",
    timeTarget: "7–10 sec",
    setup: "Place 3 cones in a straight line: A at the start, B 10 yards ahead, C 10 yards further ahead.",
    steps: [
      "Sprint from Cone A to Cone B.",
      "Shuffle laterally 10 yards to the right (or left) to Cone C.",
      "Sprint forward from Cone C to finish.",
    ],
    coachingCues: [
      "Transition from the sprint to the shuffle without a full stop.",
      "Keep your hips low and square during the shuffle.",
      "Explode out of the shuffle into the final sprint.",
    ],
    commonErrors: [
      "Coming to a complete stop before the shuffle.",
      "Crossing feet during the shuffle.",
    ],
    sportApplications: "This drill trains the transition between linear and lateral movement, which occurs constantly in basketball defense, soccer pressing, and football coverage.",
    variations: ["Shuffle left and right versions", "Add a ball", "Resistance band version"],
  },
  {
    id: "four-corner",
    name: "Four-Corner Drill",
    category: "Multi-Directional",
    sports: ["Football", "Basketball", "Soccer", "Hockey", "Tennis"],
    difficulty: "Beginner",
    coneCount: 4,
    distanceYards: "~20 yards total",
    timeTarget: "6–9 sec",
    setup: "Place 4 cones in a square, 5 yards apart.",
    steps: [
      "Sprint to the first cone.",
      "Shuffle to the second cone.",
      "Backpedal to the third cone.",
      "Carioca (grapevine) back to the start.",
    ],
    coachingCues: [
      "The carioca segment should be fluid — cross your feet smoothly.",
      "Stay low and balanced throughout.",
      "Accelerate out of each corner immediately.",
    ],
    commonErrors: [
      "Slow, hesitant carioca instead of fluid crossover steps.",
      "Standing upright during the backpedal.",
    ],
    sportApplications: "The Four-Corner Drill introduces the carioca movement pattern, which is used in defensive footwork across all sports. It is a staple in youth and high school athletic development programs.",
    variations: ["Reverse direction", "Add a ball", "Reaction version"],
  },
  {
    id: "staggered-shuttle",
    name: "Staggered Shuttle",
    category: "Combine Classic",
    sports: ["Football", "Basketball", "Soccer"],
    difficulty: "Intermediate",
    coneCount: 4,
    distanceYards: "~30 yards total",
    timeTarget: "8–11 sec",
    setup: "Place 4 cones in a staggered pattern: A at start, B 5 yards right and 5 yards forward, C 5 yards left and 5 yards forward of B, D 5 yards right and 5 yards forward of C.",
    steps: [
      "Start at Cone A and sprint diagonally to Cone B.",
      "Sprint diagonally to Cone C.",
      "Sprint diagonally to Cone D.",
      "Sprint back to Cone A.",
    ],
    coachingCues: [
      "Maintain top speed through the diagonal segments.",
      "Use a quick plant-and-go at each cone.",
      "Keep your stride long on the diagonal sprints.",
    ],
    commonErrors: [
      "Slowing down before each cone instead of planting at full speed.",
      "Rounding the cones instead of making sharp cuts.",
    ],
    sportApplications: "The Staggered Shuttle trains diagonal acceleration and deceleration, which is used by defensive backs in football, midfielders in soccer, and forwards in basketball.",
    variations: ["Reverse direction", "Add a ball", "Resistance band version"],
  },
  {
    id: "lateral-cone-hops",
    name: "Lateral Cone Hops",
    category: "Plyometric",
    sports: ["Basketball", "Football", "Soccer", "Tennis", "Track"],
    difficulty: "Intermediate",
    coneCount: 5,
    distanceYards: "~10 yards total",
    timeTarget: "4–7 sec",
    setup: "Place 5 small cones (or hurdles) in a straight line, 18 inches apart.",
    steps: [
      "Stand to the left of the first cone.",
      "Hop laterally over each cone with both feet together.",
      "Continue hopping over all 5 cones without pausing.",
      "Return immediately hopping back in the opposite direction.",
    ],
    coachingCues: [
      "Land softly — absorb the impact through your ankles, knees, and hips.",
      "Keep your arms close to your body for balance.",
      "Minimize ground contact time — be explosive off each landing.",
    ],
    commonErrors: [
      "Landing stiff-legged instead of with soft knees.",
      "Pausing between hops instead of maintaining rhythm.",
      "Leaning forward excessively.",
    ],
    sportApplications: "Lateral cone hops develop reactive ankle stiffness and lateral plyometric power, which are critical for basketball defenders, tennis players at the net, and football defensive backs in press coverage.",
    variations: ["Single-leg hops", "Add a forward hop at the end", "Increase cone height"],
  },
  {
    id: "defensive-slide",
    name: "Defensive Slide Drill",
    category: "Lateral Speed",
    sports: ["Basketball", "Football", "Soccer", "Tennis"],
    difficulty: "Beginner",
    coneCount: 3,
    distanceYards: "~20 yards total",
    timeTarget: "6–9 sec",
    setup: "Place 3 cones in a straight line, 10 yards apart.",
    steps: [
      "Start at Cone A in a defensive stance (knees bent, weight on balls of feet).",
      "Slide laterally to Cone B without crossing your feet.",
      "Slide back to Cone A.",
      "Slide to Cone C (opposite direction).",
      "Slide back to Cone A to finish.",
    ],
    coachingCues: [
      "Never let your feet touch — maintain constant separation.",
      "Stay low — your hips should never rise above your starting position.",
      "Push off the trailing foot, don't pull with the lead foot.",
    ],
    commonErrors: [
      "Crossing feet, which creates a momentary loss of balance.",
      "Standing upright between slides.",
      "Pulling with the lead foot instead of pushing with the trailing foot.",
    ],
    sportApplications: "The Defensive Slide is the foundational lateral movement drill for basketball defenders, soccer defensive midfielders, and tennis players. It teaches the proper defensive stance and lateral push mechanics.",
    variations: ["Add a ball dribble", "Resistance band version", "Reaction version with coach pointing"],
  },
  {
    id: "soccer-slalom",
    name: "Soccer Slalom Drill",
    category: "Curvilinear / Ball Skill",
    sports: ["Soccer", "Basketball", "Football"],
    difficulty: "Beginner",
    coneCount: 8,
    distanceYards: "~30 yards total",
    timeTarget: "8–12 sec",
    setup: "Place 8 cones in a straight line, 3 yards apart.",
    steps: [
      "Start at the first cone with a ball at your feet.",
      "Dribble through the cones in a slalom pattern, weaving left and right of each cone.",
      "Complete the full slalom and sprint back to the start.",
    ],
    coachingCues: [
      "Use the inside and outside of both feet to control the ball.",
      "Keep the ball close — no more than one step away from your feet.",
      "Look up between touches to develop spatial awareness.",
    ],
    commonErrors: [
      "Kicking the ball too far ahead and losing control.",
      "Only using the dominant foot.",
      "Looking down at the ball the entire time.",
    ],
    sportApplications: "The Soccer Slalom is the primary ball-mastery drill used in youth and professional soccer development. The agility pattern also translates to basketball dribbling and football ball-carrier drills.",
    variations: ["Without a ball (pure agility)", "Increase cone spacing for speed", "Decrease spacing for close control"],
  },
  {
    id: "tennis-spider",
    name: "Tennis Spider Drill",
    category: "Assessment",
    sports: ["Tennis", "Basketball", "Football", "Soccer"],
    difficulty: "Advanced",
    coneCount: 6,
    distanceYards: "~120 yards total",
    timeTarget: "60–75 sec (full set)",
    setup: "Place 6 balls (or cones) at specific court positions: center baseline, left singles line, right singles line, left service box, right service box, and net center.",
    steps: [
      "Start at the center baseline.",
      "Sprint to each of the 6 positions in sequence, touching each one.",
      "Return to the center baseline after each touch.",
      "Complete all 6 touches as fast as possible.",
    ],
    coachingCues: [
      "Use split-step timing before each sprint.",
      "Recover to center after every touch — don't shortcut.",
      "Stay on the balls of your feet throughout.",
    ],
    commonErrors: [
      "Not returning to center between touches.",
      "Flat-footed movement instead of staying on the toes.",
    ],
    sportApplications: "The Tennis Spider Drill is the standard agility test used in tennis academies worldwide. It measures court coverage speed and is also used in basketball and soccer as a multi-directional conditioning drill.",
    variations: ["Random order (coach calls)", "With a racket", "Competitive head-to-head"],
  },
  {
    id: "qb-pocket-escape",
    name: "QB Pocket Escape Drill",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Advanced",
    coneCount: 6,
    distanceYards: "~25 yards total",
    timeTarget: "6–9 sec",
    setup: "Set up a pocket with 4 cones (2 yards wide, 3 yards deep). Place 2 escape cones 5 yards to each side.",
    steps: [
      "Start in the pocket in a throwing stance.",
      "Drop back 3 steps (simulate a 3-step drop).",
      "React to a coach signal: step up in the pocket, escape left, or escape right.",
      "Sprint to the designated escape cone.",
      "Reset and repeat from the opposite direction.",
    ],
    coachingCues: [
      "Keep your eyes downfield even while moving — don't look at your feet.",
      "Maintain your throwing platform as long as possible before escaping.",
      "Accelerate through the escape lane — don't hesitate.",
    ],
    commonErrors: [
      "Looking down at the ground while moving.",
      "Abandoning the throwing platform too early.",
      "Escaping laterally instead of stepping up in the pocket first.",
    ],
    sportApplications: "The QB Pocket Escape Drill develops the specific footwork and decision-making skills that quarterbacks need to extend plays under pressure. It is used at all levels from high school to the NFL.",
    variations: ["Add a live pass at the end", "Blind reaction (eyes closed until signal)", "Add a rusher"],
  },
  {
    id: "qb-5-step-drop",
    name: "QB 5-Step Drop & Scramble",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Advanced",
    coneCount: 5,
    distanceYards: "~20 yards total",
    timeTarget: "5–8 sec",
    setup: "Place a center cone for the line of scrimmage. Place 2 cones 5 yards back as the drop zone. Place 2 scramble cones 10 yards to each side.",
    steps: [
      "Start at the center cone.",
      "Execute a 5-step drop to the drop zone.",
      "Simulate a pass (or hold for 2 seconds).",
      "React to a coach signal and scramble to the designated cone.",
      "Accelerate through the scramble cone.",
    ],
    coachingCues: [
      "The 5-step drop should be rhythmic and consistent — same footwork every rep.",
      "Keep your hips open to the line of scrimmage during the scramble.",
      "Accelerate immediately on the scramble signal — no hesitation.",
    ],
    commonErrors: [
      "Inconsistent drop depth.",
      "Turning your back to the line of scrimmage during the scramble.",
    ],
    sportApplications: "This drill develops the complete quarterback movement package: drop mechanics, pocket presence, and scrambling ability. It is a staple of NFL and college quarterback training.",
    variations: ["3-step drop version", "7-step drop version", "Add a live receiver"],
  },
  {
    id: "rb-one-cut",
    name: "RB One-Cut Drill",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Intermediate",
    coneCount: 3,
    distanceYards: "~15 yards total",
    timeTarget: "3–5 sec",
    setup: "Place 3 cones: A at the start, B 5 yards ahead (the cut cone), C 5 yards diagonally from B.",
    steps: [
      "Start at Cone A and accelerate toward Cone B.",
      "Make a single decisive cut at Cone B — either left or right.",
      "Accelerate through Cone C at full speed.",
    ],
    coachingCues: [
      "Commit to the cut — hesitation is the enemy of the one-cut runner.",
      "Plant on the outside foot and drive off it explosively.",
      "Get vertical immediately after the cut — don't drift laterally.",
    ],
    commonErrors: [
      "Multiple hesitation steps before the cut.",
      "Cutting off the wrong foot.",
      "Drifting laterally after the cut instead of getting vertical.",
    ],
    sportApplications: "The One-Cut Drill develops the decisive cutting style used by zone-blocking running backs. It teaches athletes to read the hole, make one decisive cut, and accelerate north-south.",
    variations: ["Reaction version (coach signals cut direction)", "Add a handoff", "Resistance band version"],
  },
  {
    id: "rb-jump-cut-box",
    name: "RB Jump-Cut Box Drill",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Advanced",
    coneCount: 4,
    distanceYards: "~20 yards total",
    timeTarget: "5–8 sec",
    setup: "Place 4 cones in a square, 5 yards apart.",
    steps: [
      "Start at Cone A and sprint to Cone B.",
      "Jump-cut (two-foot stop) at Cone B and sprint to Cone C.",
      "Jump-cut at Cone C and sprint to Cone D.",
      "Jump-cut at Cone D and sprint back to Cone A.",
    ],
    coachingCues: [
      "The jump-cut should be a two-foot stop with immediate re-acceleration.",
      "Land with your weight centered — not on your heels.",
      "Explode out of the jump-cut in the new direction immediately.",
    ],
    commonErrors: [
      "Single-foot plant instead of a two-foot jump-cut.",
      "Landing on the heels, which kills momentum.",
      "Slow re-acceleration after the cut.",
    ],
    sportApplications: "The jump-cut is a signature move of elite running backs like Barry Sanders and Adrian Peterson. This drill develops the specific two-foot stopping and re-acceleration mechanics used to make defenders miss in tight spaces.",
    variations: ["Add a ball carry", "Reaction version", "Increase box size for speed"],
  },
  {
    id: "wr-4-cone-route",
    name: "WR 4-Cone Route Drill",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Intermediate",
    coneCount: 4,
    distanceYards: "~25 yards total",
    timeTarget: "5–8 sec",
    setup: "Place 4 cones to simulate a route: A (line of scrimmage), B (5 yards out, stem), C (10 yards out, break point), D (5 yards in the route direction).",
    steps: [
      "Start at Cone A in a receiver stance.",
      "Release off the line and run to Cone B (stem).",
      "Accelerate through Cone C (break point) and make the route break.",
      "Sprint to Cone D at full speed.",
    ],
    coachingCues: [
      "Sell the stem — run full speed to the break point to freeze the defender.",
      "Make a sharp, decisive break — not a rounded arc.",
      "Accelerate out of the break as if the ball is already in the air.",
    ],
    commonErrors: [
      "Slowing down before the break point, telegraphing the route.",
      "Rounding the break instead of making a sharp cut.",
      "Not accelerating out of the break.",
    ],
    sportApplications: "This drill develops the precise footwork and acceleration mechanics that wide receivers use to create separation on every route. It is used at all levels from youth football to the NFL.",
    variations: ["Slant, curl, out, in, post, corner route variations", "Add a ball catch", "Press coverage release version"],
  },
  {
    id: "wr-in-out-release",
    name: "WR In-Out Release Drill",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Advanced",
    coneCount: 3,
    distanceYards: "~15 yards total",
    timeTarget: "3–5 sec",
    setup: "Place 3 cones: A at the line, B 3 yards out (press coverage zone), C 10 yards downfield.",
    steps: [
      "Start at Cone A in a receiver stance.",
      "Take an inside release step toward Cone B.",
      "Redirect outside and accelerate to Cone C.",
      "Repeat with an outside release redirecting inside.",
    ],
    coachingCues: [
      "The release step must be convincing — sell the fake direction.",
      "Use your hands to swipe away an imaginary defender at Cone B.",
      "Accelerate immediately after the release — don't coast.",
    ],
    commonErrors: [
      "Telegraphing the release direction with your eyes.",
      "Not using hand fighting mechanics at the release point.",
      "Slow acceleration after the release.",
    ],
    sportApplications: "The release is the most important skill for wide receivers in press coverage. This drill develops the specific footwork and hand-fighting mechanics used to beat press coverage at the line of scrimmage.",
    variations: ["Swim move release", "Rip move release", "Add a ball catch"],
  },
  {
    id: "db-w-drill",
    name: "DB W-Drill",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Advanced",
    coneCount: 5,
    distanceYards: "~35 yards total",
    timeTarget: "8–11 sec",
    setup: "Same W-pattern as the standard W-Drill but executed in a backpedal start.",
    steps: [
      "Start at Cone A in a backpedal stance.",
      "Backpedal to Cone B.",
      "Plant and sprint diagonally to Cone C.",
      "Plant and sprint diagonally to Cone D.",
      "Plant and sprint diagonally to Cone E.",
    ],
    coachingCues: [
      "The backpedal should be smooth and controlled — don't rush it.",
      "Plant on the outside foot when transitioning from backpedal to sprint.",
      "Keep your eyes up and forward throughout the drill.",
    ],
    commonErrors: [
      "Crossing feet during the backpedal.",
      "Slow plant-and-drive transition.",
      "Looking down during the backpedal.",
    ],
    sportApplications: "The DB W-Drill develops the specific backpedal-to-sprint transition that cornerbacks and safeties use on every passing play. It is a cornerstone of defensive back training at all levels.",
    variations: ["Add a ball reaction at the end", "Blind reaction version", "Zone coverage version"],
  },
  {
    id: "db-backpedal-react",
    name: "DB Backpedal & React Drill",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Advanced",
    coneCount: 4,
    distanceYards: "~20 yards total",
    timeTarget: "5–8 sec",
    setup: "Place 4 cones: A (start), B (10 yards back, backpedal target), C and D (5 yards to each side of B).",
    steps: [
      "Start at Cone A in a press coverage stance.",
      "Backpedal to Cone B.",
      "React to a coach signal: break left to Cone C or right to Cone D.",
      "Sprint to the designated cone at full speed.",
    ],
    coachingCues: [
      "Stay balanced during the backpedal — weight on the balls of your feet.",
      "React immediately to the signal — no hesitation.",
      "Drive your hips through the transition from backpedal to sprint.",
    ],
    commonErrors: [
      "Flat-footed backpedal that slows the reaction.",
      "Hesitation before the break.",
      "Crossing feet during the backpedal.",
    ],
    sportApplications: "This drill develops the reactive backpedal mechanics that defensive backs use in man and zone coverage. The reaction component trains the cognitive-motor connection between reading a receiver and executing the break.",
    variations: ["Add a ball reaction", "Blind reaction (eyes closed until signal)", "Zone drop version"],
  },
  {
    id: "lb-square",
    name: "LB Square Drill",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Intermediate",
    coneCount: 4,
    distanceYards: "~20 yards total",
    timeTarget: "6–9 sec",
    setup: "Place 4 cones in a square, 5 yards apart.",
    steps: [
      "Start at Cone A in a linebacker stance.",
      "Shuffle laterally to Cone B.",
      "Backpedal to Cone C.",
      "Shuffle laterally to Cone D.",
      "Sprint forward to Cone A to finish.",
    ],
    coachingCues: [
      "Stay in a linebacker stance throughout — never stand upright.",
      "Keep your eyes on the imaginary ball carrier during the shuffle.",
      "Explode forward on the final sprint as if filling a gap.",
    ],
    commonErrors: [
      "Standing upright during the shuffle.",
      "Crossing feet during the lateral movement.",
      "Slow transition from shuffle to sprint.",
    ],
    sportApplications: "The LB Square Drill develops the specific footwork patterns that linebackers use in run defense and pass coverage. It trains the shuffle-backpedal-shuffle-sprint sequence that occurs on virtually every play.",
    variations: ["Add a ball reaction", "Increase square size", "Reaction version"],
  },
  {
    id: "lb-zig-zag",
    name: "LB Zig-Zag Drop Zone Drill",
    category: "Position-Specific",
    sports: ["Football"],
    difficulty: "Advanced",
    coneCount: 6,
    distanceYards: "~30 yards total",
    timeTarget: "7–10 sec",
    setup: "Place 6 cones in a zig-zag pattern, alternating 5 yards left and right, each 5 yards forward.",
    steps: [
      "Start at Cone A in a linebacker stance.",
      "Drop to Cone B (left zone drop).",
      "Redirect to Cone C (right zone drop).",
      "Continue the zig-zag pattern through all 6 cones.",
    ],
    coachingCues: [
      "Maintain your depth — don't drift forward during the zone drop.",
      "Keep your shoulders square to the line of scrimmage.",
      "React to the ball — break on the imaginary throw at the final cone.",
    ],
    commonErrors: [
      "Drifting forward instead of maintaining drop depth.",
      "Turning your back to the line of scrimmage.",
      "Slow break on the imaginary throw.",
    ],
    sportApplications: "The Zig-Zag Drop Zone Drill develops the zone coverage footwork that linebackers use in hook-curl, flat, and hook-seam zones. It is a staple of linebacker training at the college and professional level.",
    variations: ["Add a ball reaction at the end", "Increase zone width", "React to a live QB"],
  },
];

// ─── Platform Guide Sections ──────────────────────────────────────────────────

const PLATFORM_SECTIONS = [
  {
    icon: <Play className="w-6 h-6 text-green-400" />,
    title: "Drill Simulator",
    color: "border-green-500/30 bg-green-500/5",
    steps: [
      { step: "1", title: "Select a Drill", desc: "Browse the drill library by sport, difficulty, or search by name. Click any drill card to load it into the simulator." },
      { step: "2", title: "Choose Your Field", desc: "Select from 10 field surfaces — Football, Soccer, Basketball, Hockey, Tennis, and more. The field auto-switches based on the drill's sport." },
      { step: "3", title: "Set the Lighting", desc: "Choose Day, Dusk, Stadium, or Night lighting to match your training environment." },
      { step: "4", title: "Launch the Simulation", desc: "Press the Play button to watch the animated athlete run the drill with directional arrows and cone labels." },
      { step: "5", title: "Add Equipment Overlays", desc: "Open the Equipment panel to place Hurdles, Agility Ladders, Resistance Bands, Sleds, or Prowlers on the field." },
      { step: "6", title: "Auto-Play All Drills", desc: "Enable Auto-Play mode to cycle through all drills automatically — ideal for team demonstrations." },
      { step: "7", title: "Track Progression", desc: "Use the Progression System to follow a structured Beginner → Intermediate → Advanced → Elite training plan." },
      { step: "8", title: "Build Custom Drills", desc: "Switch to Custom Builder mode to place cones anywhere on the field and define your own movement path." },
    ],
  },
  {
    icon: <Dumbbell className="w-6 h-6 text-orange-400" />,
    title: "Strength & Conditioning",
    color: "border-orange-500/30 bg-orange-500/5",
    steps: [
      { step: "1", title: "Browse the Exercise Library", desc: "Navigate to Strength & Conditioning → Exercises. Filter by movement pattern (Push/Pull/Hinge/Squat/Carry), muscle group, utility (Basic/Auxiliary/Power), or mechanics (Compound/Isolated)." },
      { step: "2", title: "Create an Exercise", desc: "Click 'Add Exercise' to create a custom exercise with full ExRx classification: utility, mechanics, force vector, lateral pattern, target muscle, synergists, and joint articulations." },
      { step: "3", title: "Build a Workout", desc: "Go to Workouts and click 'Create Workout.' Select exercises from the library, set sets, reps, rest time, and tempo for each exercise." },
      { step: "4", title: "Create a Program", desc: "Go to Programs and click 'Create Program.' Define the program duration (1–16 weeks), assign workouts to specific days, and mark rest days." },
      { step: "5", title: "Browse Community Content", desc: "View workouts and programs posted by other coaches and athletes. Like workouts and save programs to your collection." },
    ],
  },
  {
    icon: <Video className="w-6 h-6 text-blue-400" />,
    title: "AI Video Analysis",
    color: "border-blue-500/30 bg-blue-500/5",
    steps: [
      { step: "1", title: "Upload or Link a Video", desc: "Paste a YouTube URL or upload a video file (MP4, MOV, WebM — max 16 MB). The video will be processed by the AI analysis engine." },
      { step: "2", title: "Select Sport & Position", desc: "Choose the sport and position to get position-specific coaching cues and benchmarks." },
      { step: "3", title: "Run the Analysis", desc: "Click 'Analyze Video.' The AI will identify drill patterns, movement phases, strengths, and coaching cues." },
      { step: "4", title: "Use the Research Prompt Bar", desc: "After analysis, open the Research Prompt Bar (violet panel) to ask specific biomechanics questions about the footage. Use preset questions or type your own." },
      { step: "5", title: "Run Pose Analysis", desc: "Open the Pose Analysis Panel (cyan panel) to get keypoint detection, joint angle measurements, movement phase labels, and posture flags with corrections." },
      { step: "6", title: "Save & Share Results", desc: "Save the analysis to your account and share the results with athletes or coaching staff." },
    ],
  },
  {
    icon: <MapPin className="w-6 h-6 text-red-400" />,
    title: "Camp Locations",
    color: "border-red-500/30 bg-red-500/5",
    steps: [
      { step: "1", title: "Browse Camps on the Map", desc: "Navigate to Camp Locations to see an interactive map with color-coded pins for all camp types: Mega Camps (gold), Live Camps (green), Combines (blue), Showcases (purple), and more." },
      { step: "2", title: "Filter by Sport & Type", desc: "Use the sidebar filters to narrow camps by sport, camp type, state, skill level, and date range." },
      { step: "3", title: "View Camp Details", desc: "Click any camp pin or card to open the detail drawer with full information: dates, price, capacity, contact info, and a Google Maps directions link." },
      { step: "4", title: "Register for a Camp", desc: "Sign in and click 'Register' on any camp to secure your spot. View your registrations in the 'My Registrations' tab." },
      { step: "5", title: "Post Your Own Camp", desc: "Coaches and organizers can click 'Post a Camp' to list a new camp. Enter the address and Google Places will auto-geocode the location to place it on the map." },
    ],
  },
  {
    icon: <Activity className="w-6 h-6 text-purple-400" />,
    title: "Activity Log",
    color: "border-purple-500/30 bg-purple-500/5",
    steps: [
      { step: "1", title: "Access Your Activity Log", desc: "Click your profile icon and select 'Activity Log,' or navigate directly to /activity." },
      { step: "2", title: "Filter by Category", desc: "Use the category tabs to filter your activity by type: Auth, Drills, Workouts, Programs, Media, Courses, or Store." },
      { step: "3", title: "View Your Stats", desc: "The stats panel shows your total actions, last 7-day count, and a 30-day activity sparkline." },
      { step: "4", title: "Export as CSV", desc: "Click 'Export CSV' to download your full activity history for personal records or coaching analysis." },
    ],
  },
  {
    icon: <Trophy className="w-6 h-6 text-yellow-400" />,
    title: "Coach Pro Plan",
    color: "border-yellow-500/30 bg-yellow-500/5",
    steps: [
      { step: "1", title: "Upgrade to Coach Pro", desc: "Navigate to Pricing and select the Coach Pro plan. Start your free trial — no credit card required initially." },
      { step: "2", title: "Save a Card on File", desc: "Go to Account → Payment Methods to save a card for seamless future billing. Your card is stored securely via Stripe." },
      { step: "3", title: "Unlock All Features", desc: "Coach Pro unlocks unlimited drill simulations, video analysis credits, custom drill builder, full exercise library, program creation, and camp posting." },
      { step: "4", title: "Manage Your Subscription", desc: "Go to Account → Subscription to view your plan, billing cycle, and access the Stripe billing portal for invoices." },
    ],
  },
];

// ─── FAQ Data ─────────────────────────────────────────────────────────────────

const FAQ = [
  {
    q: "How do I run a drill simulation?",
    a: "Select any drill from the library on the home page, then click 'Launch Simulator.' The animated athlete will run the drill automatically. Use the Play/Pause controls to step through the movement.",
  },
  {
    q: "Can I create my own custom drills?",
    a: "Yes. In the simulator, click 'Custom Builder' in the top navigation. You can place cones anywhere on the field canvas and define the movement path between them.",
  },
  {
    q: "What video formats are supported for analysis?",
    a: "The video analysis engine accepts YouTube URLs (paste the link directly) and uploaded video files in MP4, MOV, or WebM format up to 16 MB.",
  },
  {
    q: "What is the difference between YOLOv11 Pose and MediaPipe in the Pose Analysis panel?",
    a: "The Pose Analysis panel uses an LLM-powered analysis that interprets the video content and returns structured biomechanics data including keypoint estimates, joint angles, movement phases, and posture flags. It provides coaching-level insights rather than raw pixel coordinates.",
  },
  {
    q: "How do I post a training camp?",
    a: "Navigate to Camp Locations and click 'Post a Camp.' Fill in the camp details and enter the address — Google Places will automatically geocode it and place a pin on the map for other users to find.",
  },
  {
    q: "What is the ExRx classification system used in the Exercise Library?",
    a: "ExRx.net is the industry-standard exercise reference database. The classification system categorizes every exercise by Utility (Basic/Auxiliary/Power), Mechanics (Compound/Isolated), Force (Push/Pull/Static), Lateral Pattern (Bilateral/Unilateral), and Muscle Roles (Target/Synergists/Stabilizers). This allows coaches to build scientifically balanced training programs.",
  },
  {
    q: "How do I set a default payment card?",
    a: "Go to Account → Payment Methods. Click 'Add New Card' to save a card via the secure Stripe form. Once saved, click 'Set as Default' on any card to make it the default for future charges.",
  },
  {
    q: "Can I share my drill setup with my team?",
    a: "Yes. Each drill configuration generates a shareable URL that encodes the entire setup — cones, equipment overlays, field type, and lighting. Copy the link and send it to your athletes or coaching staff.",
  },
  {
    q: "What is the Progression System?",
    a: "The Progression System organizes all drills into four training levels: Beginner, Intermediate, Advanced, and Elite. Each level has a structured weekly schedule with specific drills, volume targets, and rest protocols designed to systematically develop change-of-direction ability.",
  },
  {
    q: "Is there a free trial for Coach Pro?",
    a: "Yes. The Coach Pro plan includes a free trial period. Navigate to Pricing to start your trial. No credit card is required to begin the trial.",
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function DrillGuide() {
  const [activeTab, setActiveTab] = useState<"drills" | "platform" | "faq">("drills");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSport, setSelectedSport] = useState("All");
  const [expandedDrill, setExpandedDrill] = useState<string | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const categories = ["All", ...Array.from(new Set(DRILLS.map(d => d.category)))];
  const sports = ["All", "Football", "Basketball", "Soccer", "Tennis", "Baseball", "Hockey", "Lacrosse", "Rugby", "Track"];

  const filteredDrills = DRILLS.filter(drill => {
    const matchesSearch = drill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || drill.category === selectedCategory;
    const matchesSport = selectedSport === "All" || drill.sports.includes(selectedSport);
    return matchesSearch && matchesCategory && matchesSport;
  });

  const difficultyColor = (d: string) => {
    if (d === "Beginner") return "bg-green-500/20 text-green-300 border-green-500/30";
    if (d === "Intermediate") return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30";
    if (d === "Advanced") return "bg-orange-500/20 text-orange-300 border-orange-500/30";
    return "bg-red-500/20 text-red-300 border-red-500/30";
  };

  return (
    <div className="min-h-screen bg-[#0a0f0a] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#0d1a0d]">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-2">
            <Link href="/" className="text-green-400 hover:text-green-300 text-sm flex items-center gap-1">
              ← Back to Home
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 border border-green-500/30 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-white">
                Cone Drill Directions & Platform Guide
              </h1>
              <p className="text-gray-400 mt-1">
                Complete instructions for all {DRILLS.length} drills and every platform feature
              </p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 mt-6">
            {[
              { id: "drills", label: `Drill Directions (${DRILLS.length})`, icon: <Target className="w-4 h-4" /> },
              { id: "platform", label: "Platform Guide", icon: <Zap className="w-4 h-4" /> },
              { id: "faq", label: `FAQ (${FAQ.length})`, icon: <Info className="w-4 h-4" /> },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-green-500 text-black"
                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* ── DRILL DIRECTIONS TAB ─────────────────────────────────────────── */}
        {activeTab === "drills" && (
          <div>
            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search drills..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm"
              >
                {categories.map(c => <option key={c} value={c} className="bg-gray-900">{c}</option>)}
              </select>
              <select
                value={selectedSport}
                onChange={e => setSelectedSport(e.target.value)}
                className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm"
              >
                {sports.map(s => <option key={s} value={s} className="bg-gray-900">{s}</option>)}
              </select>
            </div>

            <p className="text-gray-500 text-sm mb-4">{filteredDrills.length} drills found</p>

            {/* Drill Cards */}
            <div className="space-y-3">
              {filteredDrills.map(drill => (
                <div
                  key={drill.id}
                  className="border border-white/10 rounded-xl overflow-hidden bg-white/3 hover:bg-white/5 transition-all"
                >
                  {/* Drill Header */}
                  <button
                    className="w-full text-left p-5"
                    onClick={() => setExpandedDrill(expandedDrill === drill.id ? null : drill.id)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap mb-2">
                          <h3 className="text-lg font-bold text-white">{drill.name}</h3>
                          <Badge className={`text-xs border ${difficultyColor(drill.difficulty)}`}>
                            {drill.difficulty}
                          </Badge>
                          <Badge className="text-xs bg-white/10 text-gray-300 border-white/20">
                            {drill.category}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-400 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Target className="w-3.5 h-3.5" />
                            {drill.coneCount} cones
                          </span>
                          <span className="flex items-center gap-1">
                            <ArrowRight className="w-3.5 h-3.5" />
                            {drill.distanceYards}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {drill.timeTarget}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" />
                            {drill.sports.slice(0, 3).join(", ")}{drill.sports.length > 3 ? ` +${drill.sports.length - 3}` : ""}
                          </span>
                        </div>
                      </div>
                      <div className="text-gray-400 mt-1">
                        {expandedDrill === drill.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </div>
                  </button>

                  {/* Expanded Content */}
                  {expandedDrill === drill.id && (
                    <div className="px-5 pb-6 border-t border-white/10 pt-5">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {/* Left Column */}
                        <div className="space-y-5">
                          {/* Setup */}
                          <div>
                            <h4 className="text-sm font-semibold text-green-400 uppercase tracking-wider mb-2">Setup</h4>
                            <p className="text-gray-300 text-sm leading-relaxed">{drill.setup}</p>
                          </div>

                          {/* Steps */}
                          <div>
                            <h4 className="text-sm font-semibold text-green-400 uppercase tracking-wider mb-3">Step-by-Step Instructions</h4>
                            <ol className="space-y-2">
                              {drill.steps.map((step, i) => (
                                <li key={i} className="flex gap-3 text-sm">
                                  <span className="w-6 h-6 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                                    {i + 1}
                                  </span>
                                  <span className="text-gray-300 leading-relaxed">{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>

                          {/* Sport Applications */}
                          <div>
                            <h4 className="text-sm font-semibold text-blue-400 uppercase tracking-wider mb-2">Sport Applications</h4>
                            <p className="text-gray-300 text-sm leading-relaxed">{drill.sportApplications}</p>
                          </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-5">
                          {/* Coaching Cues */}
                          <div>
                            <h4 className="text-sm font-semibold text-yellow-400 uppercase tracking-wider mb-3">Coaching Cues</h4>
                            <ul className="space-y-2">
                              {drill.coachingCues.map((cue, i) => (
                                <li key={i} className="flex gap-2 text-sm">
                                  <CheckCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 leading-relaxed">{cue}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Common Errors */}
                          <div>
                            <h4 className="text-sm font-semibold text-red-400 uppercase tracking-wider mb-3">Common Errors</h4>
                            <ul className="space-y-2">
                              {drill.commonErrors.map((err, i) => (
                                <li key={i} className="flex gap-2 text-sm">
                                  <span className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5">✗</span>
                                  <span className="text-gray-300 leading-relaxed">{err}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Variations */}
                          <div>
                            <h4 className="text-sm font-semibold text-purple-400 uppercase tracking-wider mb-3">Variations</h4>
                            <div className="flex flex-wrap gap-2">
                              {drill.variations.map((v, i) => (
                                <span key={i} className="text-xs px-2 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300">
                                  {v}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Try in Simulator */}
                          <Link href="/">
                            <Button className="w-full bg-green-500 hover:bg-green-400 text-black font-semibold">
                              <Play className="w-4 h-4 mr-2" />
                              Try in Simulator
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PLATFORM GUIDE TAB ───────────────────────────────────────────── */}
        {activeTab === "platform" && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-2xl font-bold text-white mb-3">How to Use Cone Drill Builder</h2>
              <p className="text-gray-400">
                A complete walkthrough of every feature in the platform — from running your first drill simulation to posting a training camp and analyzing athlete video.
              </p>
            </div>

            {PLATFORM_SECTIONS.map((section, si) => (
              <Card key={si} className={`border ${section.color} bg-transparent`}>
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-white text-xl">
                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                      {section.icon}
                    </div>
                    {section.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {section.steps.map((s, i) => (
                      <div key={i} className="flex gap-4 p-4 rounded-lg bg-white/3 border border-white/5">
                        <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                          {s.step}
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm mb-1">{s.title}</p>
                          <p className="text-gray-400 text-sm leading-relaxed">{s.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* ── FAQ TAB ──────────────────────────────────────────────────────── */}
        {activeTab === "faq" && (
          <div className="max-w-3xl mx-auto space-y-3">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-3">Frequently Asked Questions</h2>
              <p className="text-gray-400">Answers to the most common questions about the platform.</p>
            </div>

            {FAQ.map((item, i) => (
              <div
                key={i}
                className="border border-white/10 rounded-xl overflow-hidden bg-white/3"
              >
                <button
                  className="w-full text-left p-5 flex items-start justify-between gap-4"
                  onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                >
                  <span className="font-semibold text-white text-sm leading-relaxed">{item.q}</span>
                  <div className="text-gray-400 flex-shrink-0 mt-0.5">
                    {expandedFaq === i ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>
                {expandedFaq === i && (
                  <div className="px-5 pb-5 border-t border-white/10 pt-4">
                    <p className="text-gray-300 text-sm leading-relaxed">{item.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
