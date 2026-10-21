# Cone Drill Builder — Design Brainstorm

## Three Design Approaches

<response>
<text>
### Idea A: "Sports Command Center" — Dark Tactical Dashboard
**Design Movement:** Military-grade sports analytics meets modern dark UI (think Whoop, Catapult, NFL Next Gen Stats)
**Core Principles:**
- Dark field canvas as the hero — the drill surface IS the app
- High-contrast neon accent (electric lime #AAFF00) on deep charcoal
- Data-forward: speed, distance, and drill metadata always visible
- Asymmetric split-panel layout: sidebar controls + wide canvas

**Color Philosophy:** Deep charcoal (#0D1117) base with electric lime (#AAFF00) accents. The dark field evokes a stadium at night; the lime pops like field markings under floodlights.

**Layout Paradigm:** Left sidebar (drill library + sport filter) | Center canvas (field + cones) | Right panel (drill stats + animation controls). No centered layouts.

**Signature Elements:**
- Glowing cone icons with neon halos
- Athlete path drawn as a pulsing neon trail
- Field texture with subtle grass-pattern noise

**Interaction Philosophy:** Every click feels immediate. Cone placement snaps to grid. Animation playback has a cinematic scrubber.

**Animation:** Framer Motion path animations. Athlete dot races along the route with motion blur. Cones pulse when active.

**Typography System:** "Barlow Condensed" (bold, uppercase) for headings + "Inter" for data labels. Tight letter-spacing on all caps labels.
</text>
<probability>0.08</probability>
</response>

<response>
<text>
### Idea B: "Athletic Blueprint" — Technical Drafting Aesthetic
**Design Movement:** Sports science meets architectural blueprint — clean white with cobalt blue technical lines
**Core Principles:**
- White field with precise grid lines like a technical drawing
- Blueprint-style cone markers (circle with crosshair)
- Structured sidebar with accordion drill categories
- Monospace data readouts for distances and angles

**Color Philosophy:** Pure white (#FFFFFF) + cobalt blue (#1E40AF) + warm amber (#F59E0B) for the athlete path. Clinical precision with warmth from the amber trail.

**Layout Paradigm:** Top navigation bar with sport tabs | Full-width canvas below | Floating control panel (glassmorphism card)

**Signature Elements:**
- Grid-lined field with yard/meter markers
- Dashed path lines with directional arrows
- Blueprint-style cone symbols

**Interaction Philosophy:** Precision-first. Cones snap to exact grid intersections. Measurements auto-calculate.

**Animation:** Clean linear path animation. Athlete represented as a filled circle with direction arrow. Speed can be adjusted via slider.

**Typography System:** "Space Grotesk" (geometric, technical) for headings + "JetBrains Mono" for measurements and data.
</text>
<probability>0.07</probability>
</response>

<response>
<text>
### Idea C: "Field Lab" — Vibrant Sports Science Studio
**Design Movement:** Modern sports app (Nike Training Club meets Strava) — energetic, colorful, approachable
**Core Principles:**
- Vibrant green artificial turf field as the canvas
- Bold sport-color coding (football = brown/gold, basketball = orange, soccer = green/white)
- Card-based drill library with sport icons
- Playful but professional — coaches AND athletes can use it

**Color Philosophy:** Deep forest green (#14532D) for the field. Each sport has its own accent color. White UI panels float above the field.

**Layout Paradigm:** Full-screen field canvas with floating overlay panels. Drill library slides in from the right. Sport selector is a horizontal pill-tab bar at the top.

**Signature Elements:**
- Realistic field markings (hash marks, center circle, etc.)
- Cone icons that look like real orange traffic cones
- Athlete represented as a jersey silhouette

**Interaction Philosophy:** Drag-and-drop feels physical. Cones cast subtle shadows. The athlete animation feels like watching real footage.

**Animation:** Smooth bezier-curve paths. Athlete silhouette rotates to face direction of movement. Speed indicator shows mph/kph.

**Typography System:** "Bebas Neue" for drill names (bold, athletic) + "DM Sans" for body text (clean, readable).
</text>
<probability>0.09</probability>
</response>

## Selected Design: **Idea A — "Sports Command Center"**

**Rationale:** The dark tactical dashboard is the most distinctive and professional approach. It differentiates from generic sports apps and creates an immersive "coach's command center" feel. The electric lime on dark charcoal is visually striking and immediately communicates high performance. The asymmetric three-panel layout maximizes screen real estate for the drill canvas while keeping controls accessible.
