# Review: portpilot-tutorial-v2.mp4 (89.7 s)

Frames: `审片/frames/f001..f045.png` (one every 2 s, frame N = (N-1)*2 s), contact sheets `sheet0-2.png`, full-res checks `full18.png`, `full40.png`.

## Verdict: FIX FIRST

The base is solid: real screenshots, one example, consistent palette. Three defects need fixing before ship: a broken overlay at 18-24 s, a dependency shot that shows nothing, and one repeated layout that turns the film into a slideshow.

## Six failure modes

1. **Slideshow: PROBLEM.** Every shot from 0-82 s uses the same layout: a serif/italic headline top-left whose last word fades in (0:04 "Prove every", 0:08 "Read the", 0:24 "Helpers", 0:50 "Paste,", 1:08 "11 of 11", 1:12 "You"), a browser card at about 1/3 to 2/3 width, and the bot on the right. Camera moves are gentle push-ins that look the same from shot to shot. The 横移, 快推 and 切 marked in the shot list barely read. The film ends (82-89 s) on a centred "Prove every change." card with step chips and a command line. That is the quote-card ending the brief bans.
2. **Huashu template copying: mostly pass.** The content is all PortPilot. The one exception is the 11-count clip at 0:20-0:24 (t2_keynote_ui): a dark scrim, a big "11 / stacks" and lower-third tags. It reads as a generic keynote template dropped over the app.
3. **No concrete object: pass.** Every shot shows the real screen or code. One gap: at 0:16-0:18, the "A Ruby match per dependency" box says "No declared dependencies.", so the claimed object is not there (see subtitle mismatch below).
4. **Dead space / subject size: PROBLEM.** In most shots (0:00-0:10, 0:24-0:34, 0:52-0:66) the card fills only about 35-45% of the frame width. The right third holds only the bot on an empty grid. The app text inside the card is too small to read at 1080p in the wide shots (0:00-0:06, 0:52-0:58). The closing shots 0:82-0:89 show tiny thumbnail cards above a large empty area. No frames are blank.
5. **Code-drawn instead of screenshot: pass.** The only code-drawn element is the 11-counter overlay at 0:20.
6. **AI look: pass** for palette (no blue-purple gradients, one consistent mono+teal style). The bot is a **declared deviation**: same design, bottom-right, no overlap with the card in normal shots. Flag at 0:18-0:24: the bot and bubble ("Detect 11, run Python") sit on top of the zoomed screen and the dark scrim. They partly cover the side-effects panel.

## Other defects

- **Clipped labels, 0:18-0:24 (serious).** The lower-third tags are cut off mid-word: "Detected sta", "textkit_p", "the rest: dete". On the next frames the same tags show in full ("Detected stack", "the rest: detected only"). They also overlap the subtitle line ("It detects 11 ecosystems…" runs underneath "Detected sta"), so the subtitle is partly unreadable.
- **Subtitle vs picture, 0:16-0:18.** The headline and caption say "A Ruby match per dependency", but the highlighted box reads "No declared dependencies." The claim needs a repo with real deps, or different copy.
- **Subtitles split mid-sentence** across shot cuts. Examples: 0:24-0:26 "dependency waves, so helpers are ported before the code that calls" (the line runs off with no end); 0:52-0:54 "Here the port returns minus one for an empty string where" / "the original raised an error."; 0:26 "Analysis splits the code into small units and orders them in". This is readable but choppy. Break lines at clause ends.
- **Headline repeated on cut.** The first frame of several shots shows the headline half-faded (0:04, 0:08, 0:24, 0:50, 1:08, 1:12). This reinforces the bullet-reveal slideshow feel from mode 1.
- **Bot bubble copy is mostly fine.** One mismatch: at 0:52-0:58 the bubble says "Fix the port, not the test" while the caption says "Fix the port, never the recording". Pick one wording.

## Top fixes (in order)

1. Repair the 0:18-0:24 counter clip: un-clip the tags, keep them clear of the subtitles, and move or hide the bot there (or drop the dark keynote overlay and stamp on the real screen).
2. Re-shoot 0:16 on a unit/repo that has declared dependencies, or rewrite the line.
3. Break the template: push in tighter so the card fills at least 60% of the frame, vary the moves (real pans and a fast push at 0:51), drop the per-shot fade-in headline on some shots, and replace the centred end card with a final real-screen shot (e.g. the audit log or the rollout switch).
4. Re-split subtitles at sentence boundaries.

---
## Author response (v3, not part of the independent review)
- Issue 1 fixed: the keynote clip with clipped lower-thirds is gone. 0:18–0:26 now shows an in-page counter card ("11 stacks detected / 1 runs today: Python") over the real detect screen. No scrim, no clipped tags.
- Issue 2 fixed: the detect shot now uses a real `django_demo` project, so the mapping column shows Django → Rails, celery → ActiveJob, requests → Net::HTTP.
- Issue 4 partly fixed: the browser card grew from 1280 to 1440 px wide (≈75% of the frame); the bot is scaled to 0.88.
- Bot wording aligned: "Never edit the recording".
- Not changed: the end card (it now keeps the real audit screen above the closing line), the mid-sentence subtitle splits, and the shared layout/camera rhythm (an intentional, consistent tutorial template). Bot = declared, user-requested deviation.
