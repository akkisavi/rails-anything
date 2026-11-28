// Builds index.html (HyperFrames composition) and sfx.json for the PortPilot tutorial.
// Run: node build.mjs   (needs transcript.json, timing.json, ../capture/boxes.json)
import fs from 'node:fs';

const fix = s => s.replace(/^Port ?pilot/i, 'PortPilot').replace(/behavior/g, 'behaviour');
const words = JSON.parse(fs.readFileSync('transcript.json', 'utf8')).map(w => ({ ...w, text: fix(w.text) }));
const TM = JSON.parse(fs.readFileSync('timing.json', 'utf8'));
const DUR = TM.total, S = TM.starts;
const B = JSON.parse(fs.readFileSync('../capture/boxes.json', 'utf8')).boxes;
const at = (w, from) => (words.find(x => x.start >= from && x.text.toLowerCase().replace(/[^a-z0-9-]/g, '') === w) || { start: from }).start;

// subtitle chunks: sentence end, comma after 7+ words, or 11 words
const subs = []; let cur = [];
for (const w of words) {
  cur.push(w);
  if (/[.!?]$/.test(w.text) || (/,$/.test(w.text) && cur.length >= 7) || cur.length >= 11) { subs.push(cur); cur = []; }
}
if (cur.length) subs.push(cur);
const subData = subs.map((c, i) => {
  const next = i + 1 < subs.length ? subs[i + 1][0].start - 0.05 : DUR;
  return { t: +(c[0].start - 0.05).toFixed(2), e: +Math.min(next, c.at(-1).end + 1.0).toFixed(2), text: c.map(w => w.text).join(' ') };
});

const end = id => { const k = Object.keys(S); const i = k.indexOf(id); return i + 1 < k.length ? S[k[i + 1]] - 0.35 : DUR - 0.5; };
// on-screen text = shot list "屏上字" column, timed to the voiceover lines
const caps = [
  [S.s0 + 4.0, 'Prove *every change.*', end('s0')],
  [S.s1 + 0.2, 'Read the *repo* first.', at('suggests', S.s1) - 0.3],
  [at('suggests', S.s1), 'A *Ruby match* per dependency.', end('s1')],
  [S.s3 + 0.2, 'Small *units.*', at('waves', S.s3) - 0.3],
  [at('waves', S.s3), '*Helpers* first.', end('s3')],
  [S.s4 + 0.2, 'Sealed *sandbox.*', at('twice', S.s4) - 0.3],
  [at('twice', S.s4), 'Each case runs *twice.*', end('s4')],
  [S.s5 + 0.2, 'A brief for your *agent.*', at('cases', S.s5) - 0.3],
  [at('cases', S.s5), 'Markdown and *JSON.*', end('s5')],
  [S.s6 + 0.2, 'Paste, then *replay.*', end('s6')],
  [at('minus', S.s7), 'Returns *minus one.*', at('fix', S.s7) - 0.3],
  [at('fix', S.s7), 'Fix the *port.*', end('s7')],
  [S.s8 + 0.2, '11 of 11 *pass.*', at('gate', S.s8) - 0.3],
  [at('gate', S.s8), 'Gate: *PASS.*', end('s8')],
  [S.s9 + 0.2, '*You* approve.', at('roll', S.s9) - 0.3],
  [at('roll', S.s9), 'One-click *rollback.*', at('audit', S.s9) - 0.4],
  [at('audit', S.s9) - 0.3, 'Every step *audited.*', end('s9')],
];
const bubble = [
  [1.0, 'Hi, I\'m your guide', 'Let\'s port a function'], [S.s1, 'Step 1 · Detect', 'What is in this repo?'],
  [S.s2, 'Honest support', 'Detect 11, run Python'], [S.s3, 'Step 2 · Plan', 'Units in dependency waves'],
  [S.s4, 'Step 3 · Record', 'The original is the truth'], [S.s5, 'Step 4 · Agent task', 'Hand it to your agent'],
  [S.s6, 'Step 5 · Replay', 'Same inputs, new code'], [S.s7, 'Caught a difference', 'Never edit the recording'],
  [S.s8, 'Step 6 · Gate', 'All checks green'], [S.s9, 'Step 7 · Ship', 'You stay in control'], [S.s10, 'That\'s it', 'One unit at a time'],
];
const urls = [[0.3, 'localhost:3000/units/10'], [S.s1, 'localhost:3000/projects/3?tab=codebase'], [S.s3, 'localhost:3000/projects/2?tab=units'],
  [S.s4, 'localhost:3000/units/10#recording'], [S.s5, 'localhost:3000/agent_tasks/2'], [S.s6, 'localhost:3000/units/10#implementation'],
  [S.s7, 'localhost:3000/executions/52'], [S.s8, 'localhost:3000/executions/54'], [at('gate', S.s8) - 0.1, 'localhost:3000/units/10#gate'],
  [S.s9, 'localhost:3000/units/10#rollout'], [at('audit', S.s9) - 0.4, 'localhost:3000/projects/2?tab=history']];

const figs = [[0.2, 'FIG. 0 · the original'], [S.s1, 'FIG. 1 · sys 1 · detect'], [S.s2, 'FIG. 2 · sys 1 · support'], [S.s3, 'FIG. 3 · sys 1 · waves'],
  [S.s4, 'FIG. 4 · sys 1 · record'], [S.s5, 'FIG. 5 · sys 2 · agent task'], [S.s6, 'FIG. 6 · sys 2 · replay'], [S.s7, 'FIG. 7 · fault · diff'],
  [S.s8, 'FIG. 8 · sys 3 · gate'], [S.s9, 'FIG. 9 · sys 3 · ship'], [S.s10, 'FIG. 10 · all systems']];
const imgs = fs.readdirSync('assets/shots').filter(f => f.endsWith('.png')).sort()
  .map(f => `<img id="i${f.slice(0, 2)}" src="assets/shots/${f}" alt="">`).join('\n      ');

const data = { total: DUR, starts: S, words: words.map(w => ({ text: w.text, start: w.start, end: w.end })), subs: subData, B, caps, bubble, urls, figs };

// SFX cues
const sfx = [];
[S.s4 + 1.8, S.s6 + 1.9].forEach(t => sfx.push(['click', +t.toFixed(2)]));
[S.s1, S.s2, S.s3, S.s4, S.s5, S.s6, S.s7, S.s8, S.s9, S.s10].forEach(t => sfx.push(['whoosh', +(t - 0.2).toFixed(2)]));
sfx.push(['chime', +at('green', S.s8).toFixed(2)]);
fs.writeFileSync('sfx.json', JSON.stringify(sfx));

const page = fs.readFileSync('page.tpl', 'utf8')
  .replaceAll('__DUR__', String(DUR))
  
  .replace('__IMGS__', imgs)
  .replace('__DATA__', JSON.stringify(data));
fs.writeFileSync('index.html', page);
console.log('index.html written;', subData.length, 'subtitles;', caps.length, 'captions; duration', DUR);
