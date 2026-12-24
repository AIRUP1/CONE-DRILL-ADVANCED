"""Build a narrated MP4 'Speed: myths vs facts' from short slide text.
Needs: ffmpeg, espeak-ng, Pillow. Run: python3 scripts/build_speed_video.py
Content mirrors principles tagged RESEARCH/COACH in shared/principlesLibrary.ts (paraphrased)."""
import subprocess, tempfile, os, sys
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "..", "docs", "media", "speed_myths_vs_facts.mp4")
W, H = 1280, 720
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

SLIDES = [
 ("APEX MOTION", "Speed: myths vs facts", None,
  "Speed, myths versus facts. Short lessons from sprint research and coaching, with the source named on each one."),
 ("MYTH", "Copy a world-class sprinter's stride", "FACT: you can only use mechanics your body is prepared for. Copying an elite step length tends to make a less able athlete push more vertically and run slower.\nSource: Haugen et al. 2019 review",
  "Myth. Copy a world class sprinter's stride. Fact. You can only use mechanics your body is prepared for. Copying an elite step length tends to make a less able athlete push more vertically, and run slower."),
 ("MYTH", "Lift more and you run faster right away", "FACT: strength helps, but gains are not instant, and bigger is not better. Elite sprinters average about 77 kg (men) and 58 kg (women).\nSource: Haugen et al. 2019 review",
  "Myth. Lift more and you run faster right away. Fact. Strength helps, but the gains are not instant, and bigger is not better. Elite sprinters average about seventy seven kilograms for men and fifty eight for women."),
 ("FACT", "Top speed = big force, very short contact", "Ground contact at top speed lasts roughly 0.08 to 0.1 seconds. Faster runners apply greater ground force, not faster leg swing, and have stiffer legs. Short-contact jumps train this; watch the Achilles.\nSource: Weyand 2000 (title only); Haugen 2019",
  "Fact. Top speed comes from big force in very short contacts, about eight to ten hundredths of a second. Faster runners apply greater ground force, not faster leg swing. Short contact jumps train this, but watch the Achilles tendon."),
 ("FACT (JAPAN)", "Hip extension beats knee push-off", "Faster max-speed running goes with more hip extension and less knee extension in stance. It is an association, not proof the cue causes speed.\nSource: Nagahara et al. 2019",
  "Fact, from Japanese research. Faster max speed running goes with more hip extension and less knee extension during stance. This is an association, not proof that the cue causes speed."),
 ("MYTH", "Every sprint rep must be all-out", "Italian coach Carlo Vittori used 60 to 80 m runs at 90 to 95 percent in preparation, with about 2 minutes between reps. Practitioner experience, not a controlled study.\nSource: reported in Haugen et al. 2019",
  "Myth. Every sprint rep must be all out. Italian coach Carlo Vittori used sixty to eighty metre runs at ninety to ninety five percent in preparation, with about two minutes rest. That is practitioner experience, not a controlled study."),
 ("MYTH", "Russian plyometrics means giant depth jumps", "Verkhoshansky's shock method is rule-based and progressed. Start with low-intensity jumps and landings, then reactive work, with low volume.\nSource: verkhoshansky.com, SimpliFaster (book not read)",
  "Myth. Russian plyometrics means giant depth jumps. Fact. Verkhoshansky's shock method is rule based and progressed. Start with low intensity jumps and landings, then reactive work, with low volume."),
 ("FACT", "Born or made? Both", "Sprint ability is largely genetic, but power, technique and speed endurance are trainable. One timed run proves little: yearly change can be smaller than measurement noise.\nSource: Haugen et al. 2019",
  "Fact. Sprinters are partly born and partly made. Sprint ability is largely genetic, but power, technique and speed endurance can be trained. One timed run proves little, because yearly change can be smaller than measurement noise."),
 ("FACT", "Test your strength ratios (Poliquin)", "Compare back vs front, one leg vs two, hip vs knee dominant, pull vs press; let the biggest gap shape the next block, then retest.\nSecondary source: Coultman, thespeedproject.com. Coaching opinion.",
  "Fact, from coach Charles Poliquin via a secondary write up. Compare strength ratios, back versus front, one leg versus two, hip versus knee dominant, pull versus press. Let the biggest gap shape the next block, then retest. This is coaching opinion."),
 ("LIMITS", "What this video is, and is not", "Sources: peer-reviewed review, one Japanese kinematics study, and secondary coach write-ups.\nRussian and Soviet coverage is thin: original texts by Bondarchuk, Zatsiorsky and Tabachnik were not read.\nFindings are associations, not guarantees.",
  "Limits. These lessons come from one peer reviewed review, one Japanese study, and secondary coach write ups. Russian and Soviet coverage is thin, and the original texts were not read. Findings are associations, not guarantees."),
]

def wrap(d, text, font, maxw):
    lines = []
    for para in text.split("\n"):
        cur = ""
        for w in para.split():
            t = (cur + " " + w).strip()
            if d.textlength(t, font=font) <= maxw: cur = t
            else: lines.append(cur); cur = w
        lines.append(cur)
    return lines

def make_slide(i, tag, title, body, path):
    img = Image.new("RGB", (W, H), (14, 20, 30)); d = ImageDraw.Draw(img)
    col = {"MYTH": (239, 83, 80), "FACT": (102, 187, 106)}.get(tag.split()[0], (255, 193, 7))
    d.rectangle([0, 0, 18, H], fill=col)
    d.text((70, 60), tag, font=ImageFont.truetype(BOLD, 40), fill=col)
    ft = ImageFont.truetype(BOLD, 54); y = 140
    for l in wrap(d, title, ft, W - 140): d.text((70, y), l, font=ft, fill=(255, 255, 255)); y += 68
    if body:
        fb = ImageFont.truetype(FONT, 30); y += 30
        for l in wrap(d, body, fb, W - 140):
            c = (160, 170, 185) if l.startswith("Source") or l.startswith("Secondary") else (225, 230, 238)
            d.text((70, y), l, font=fb, fill=c); y += 42
    d.text((70, H - 50), "APEX MOTION  |  paraphrased, sourced principles  |  not medical advice", font=ImageFont.truetype(FONT, 20), fill=(110, 120, 135))
    img.save(path)

tmp = tempfile.mkdtemp(); segs = []
for i, (tag, title, body, narr) in enumerate(SLIDES):
    png, wav, seg = (os.path.join(tmp, f"{i}.{e}") for e in ("png", "wav", "mp4"))
    make_slide(i, tag, title, body, png)
    subprocess.run(["espeak-ng", "-v", "en-us", "-s", "150", "-w", wav, narr], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", png, "-i", wav, "-af", "apad=pad_dur=0.8",
                    "-shortest", "-c:v", "libx264", "-tune", "stillimage", "-pix_fmt", "yuv420p", "-r", "25",
                    "-c:a", "aac", "-b:a", "128k", seg], check=True)
    segs.append(seg)
lst = os.path.join(tmp, "list.txt")
open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", OUT], check=True)
print("wrote", os.path.abspath(OUT))
