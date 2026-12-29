"""Narration + word timings. python tools/voice.py episodes/<ep>
script.json: {"voice","speed","say":{"413":"four thirteen"},"lines":[{"text","speed"?,"gap"? (silence after, s)}]}
Consecutive lines without sentence-ending punctuation are spoken in one breath, so the delivery stays natural.
Voice: state/voice.json. "engine" pocket (tools/pocket.py, free, the owner's choice), kokoro (free) or elevenlabs (tools/eleven.py, paid, needs ELEVENLABS_API_KEY).
If the chosen one fails, the whole episode is spoken by Kokoro."""
import sys, json, re, difflib, os, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
P = Path(sys.argv[1]); s = json.loads((P/'script.json').read_text(encoding='utf8')); SR = 24000
from faster_whisper import WhisperModel
try: wh = WhisperModel('base', device='cpu', compute_type='int8', local_files_only=True)
except Exception: wh = WhisperModel('base', device='cpu', compute_type='int8')
say = s.get('say', {}); norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def spoken(tok):
    b = tok.replace('*', ''); core = re.sub(r"[^\w']", '', b); return b.replace(core, say[core]) if core in say else b
groups, cur = [], []
for i, l in enumerate(s['lines']):
    cur.append(i)
    if re.search(r'[.!?]["*]*$', l['text']) : groups.append(cur); cur = []
if cur: groups.append(cur)
text = lambda g: ' '.join(spoken(t) for i in g for t in s['lines'][i]['text'].split())
el = kok = pk = None; sys.path.insert(0, str(Path(__file__).parent)); cfg = json.loads((Path(__file__).parent.parent/'state/voice.json').read_text(encoding='utf8')); kv = cfg['kokoro']
if cfg['engine'] == 'pocket':
    try:
        import pocket
        heard = lambda x: ' '.join(q.text for q in wh.transcribe(np.interp(np.arange(0, len(x), 1.5), np.arange(len(x)), x).astype(np.float32), language='en')[0])
        pk = pocket.speak([(text(g), s['lines'][g[0]].get('speed', 1)) for g in groups], cfg['pocket'], heard, say); print('voice: Pocket TTS', cfg['pocket']['voice'])
    except Exception as x: print('VOICE FALLBACK: Pocket TTS failed, Kokoro is used:', repr(x)[:300])
elif cfg['engine'] != 'elevenlabs': pass
elif os.environ.get('ELEVENLABS_API_KEY', '').strip():
    import eleven
    try: el = eleven.speak([(text(g), s['lines'][g[0]].get('speed', 1)) for g in groups])
    except eleven.Failed as x: print('VOICE FALLBACK: ElevenLabs failed, Kokoro is used:', x)
else: print('VOICE FALLBACK: no ELEVENLABS_API_KEY, Kokoro is used')
if not el and not pk:
    print('voice: Kokoro', kv['voice'])
    from kokoro_onnx import Kokoro
    K = Path.home()/'.faceless-shorts/kokoro'; kok = Kokoro(str(K/'kokoro-v1.0.onnx'), str(K/'voices-v1.0.bin'))
audio = [np.zeros(int(.08*SR))]; pos = len(audio[0]); words = []; lines = {}
for gi, g in enumerate(groups):
    toks = [(i, t, spoken(t)) for i in g for t in s['lines'][i]['text'].split()]
    if el: a, cb, ce = el[gi]
    elif pk: a = pk[gi]
    else: a, _ = kok.create(text(g), voice=kv['voice'], speed=s['lines'][g[0]].get('speed', 1) * kv['speed'], lang='en-gb' if kv['voice'][0] == 'b' else 'en-us')
    a = np.asarray(a, float).squeeze(); nz = np.where(np.abs(a) > .012)[0]; cut = max(0, nz[0]-480); a = a[cut:nz[-1]+1400]; D = len(a)/SR
    seg, _ = wh.transcribe(np.interp(np.arange(0, len(a), 1.5), np.arange(len(a)), a).astype(np.float32), word_timestamps=True, language='en')
    W = [(norm(w.word), w.start, w.end) for x in seg for w in x.words]
    sub = [(k, norm(x)) for k, t in enumerate(toks) for x in t[2].replace('-', ' ').split()]
    # anchors: words Whisper heard the same; the rest are spread by length between anchors
    n = [max(1, len(x[1])) for x in sub]; cum = np.concatenate([[0], np.cumsum(n)]).astype(float); ax, ay = [0.], [.02]
    for m in difflib.SequenceMatcher(None, [x[1] for x in sub], [w[0] for w in W], autojunk=False).get_matching_blocks():
        for j in range(m.size):
            t0 = W[m.b+j][1]
            if t0 > ay[-1] + .02 and cum[m.a+j] > ax[-1]: ax.append(cum[m.a+j]); ay.append(min(t0, D-.05))
    ax.append(cum[-1]); ay.append(D); st = np.interp(cum, ax, ay); c0 = 0
    for k, (i, t, sp) in enumerate(toks):
        if el:   # exact times from ElevenLabs
            b, e = (pos/SR + min(D, max(0, x - cut/SR)) for x in (cb[c0], ce[c0+len(sp)-1])); c0 += len(sp) + 1
        else: ids = [q for q, x in enumerate(sub) if x[0] == k]; b, e = pos/SR + st[ids[0]], pos/SR + st[ids[-1]+1]
        words.append(dict(w=t.replace('*', ''), line=i, s=round(b, 3), e=round(e, 3))); L = lines.setdefault(i, [b, e]); L[1] = e
    gap = int(s['lines'][g[-1]].get('gap', .12)*SR); audio += [a, np.zeros(gap)]; pos += len(a)+gap
    print(f"{lines[g[0]][0]:6.2f}  heard: {' '.join(w[0] for w in W)}")
(P/'data').mkdir(exist_ok=True); raw = P/'data/raw.wav'; sf.write(raw, np.concatenate(audio), SR)
# gentle studio polish: rumble cut, a little warmth and presence, light compression, tiny room
subprocess.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af','highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3600:t=q:w=1.2:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,aecho=0.9:0.5:11|19:0.06|0.04','-ar','48000',str(P/'data/narration.wav')], check=True)
dur = round(pos/SR + s.get('tail', .35), 3)
(P/'data/words.json').write_text(json.dumps(words)); (P/'data/lines.json').write_text(json.dumps(dict(duration=dur, lines=[dict(i=i, text=s['lines'][i]['text'], start=lines[i][0], end=lines[i][1]) for i in range(len(s['lines']))])))
for i, (a, b) in lines.items(): print(f'{i:2d} {a:6.2f}-{b:6.2f} {s["lines"][i]["text"]}')
print('duration', dur, '· words', len(words), '· wpm', round(len(words)/dur*60))
