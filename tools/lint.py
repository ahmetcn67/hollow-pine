"""Checks an episode against the PLAYBOOK. python tools/lint.py episodes/<ep>   (run after voice.py and again after render)"""
import json, re, sys, subprocess
from pathlib import Path
P = Path(sys.argv[1]); s = json.loads((P/'script.json').read_text(encoding='utf8')); bad = []; warn = []
L = [l['text'].replace('*','') for l in s['lines']]; full = ' '.join(L).lower()
if len(L[0].split()) > 9: bad.append('hook: first line is longer than 9 words')
if re.search(r'subscribe|follow (me|us|for)|like and|thanks for watching|see you|(?:^|[.!?] )(?:good)?bye\b|part two|comment below', full): bad.append('goodbye / call-to-action in the narration')
if re.match(r'(hi|hey|hello|welcome|today|so,? )', L[0].lower()): bad.append('hook: starts with a greeting or filler')
if any('*' not in l['text'] for l in s['lines']): warn.append('a line has no *highlight*')
f = P/'data/lines.json'
if f.exists():
    d = json.loads(f.read_text()); W = json.loads((P/'data/words.json').read_text()); D = d['duration']
    if not 35 <= D <= 60: bad.append(f'duration {D:.1f}s, wanted 35-60')
    if d['lines'][0]['end'] > 3: bad.append(f"hook line ends at {d['lines'][0]['end']:.1f}s, wanted under 3")
    for a, b in zip(W, W[1:]):
        if b['s'] - a['e'] > .7: warn.append(f"{b['s']-a['e']:.1f}s of silence before '{b['w']}'")
    if D - W[-1]['e'] > 1.4: bad.append('ending drags: more than 1.4s after the last word')
if not P.name.startswith('001'):   # rules since 2026-12-29
    if len(set(s.get('hooks', []))) < 5: bad.append('script.json "hooks": write 5 different first lines and keep the best')
    elif s['lines'][0]['text'].replace('*','') not in [h.replace('*','') for h in s['hooks']]: bad.append('the first line is not one of "hooks"')
    for k, why in (('send', 'who would send this to whom, and why'), ('structure', 'the story skeleton in one sentence')):
        if len(str(s.get(k, '')).split()) < 6: bad.append(f'script.json "{k}": {why}')
if re.search(r'tag (a|your|\d+) (friend|someone)|comment (yes|below if)|double tap|send this to', full + (P/'meta.json').read_text(encoding='utf8').lower() if (P/'meta.json').exists() else full): bad.append('begging for engagement')
if P.name[:3].isdigit() and int(P.name[:3]) >= 3:   # the owner's order, since 2026-12-29
    B = ['hook','lead','body1','loop1','body2','loop2','body3','cta']; b = s.get('beats', {}); at = [b.get(k) for k in B]
    if list(b) != B or any(type(x) is not int for x in at): bad.append('script.json "beats": the first line number of ' + ', '.join(B) + ', in this order')
    elif at[0] != 0 or any(y <= x for x, y in zip(at, at[1:])) or at[-1] != len(L)-1: bad.append('beats: hook starts at 0, every step has at least one line, cta is the last line only')
    else:
        for k in ('loop1','loop2'):
            if at[B.index(k)+1] - b[k] > 2: bad.append(f'{k}: longer than 2 lines')
        if f.exists() and len(d['lines']) == len(L):
            T = [d['lines'][i]['start'] for i in at]
            print('beats: ' + ' · '.join(f'{k} {t:.1f}s' for k, t in zip(B, T)))
            if T[2] > 10: bad.append(f'lead drags: body1 starts at {T[2]:.1f}s, wanted by 8, at most 10')
            if d['lines'][-1]['end'] - T[-1] > 2.5: bad.append('cta: longer than 2.5s')
    if not L[-1].rstrip().endswith('?') or len(L[-1].split()) > 8: bad.append('cta: the last line must be one question of at most 8 words')
    if len(s.get('loops', [])) != 2 or any(len(str(x).split()) < 6 for x in s.get('loops', [])): bad.append('script.json "loops": two sentences, the question each loop opens and the line that answers it')
    if re.search(r"wait for it|you won't believe|wait (un)?til the end|watch (un)?til|stay (un)?til", full): bad.append('announced loop: open a real question instead')
if P.name[:3].isdigit() and int(P.name[:3]) >= 4:   # the owner's quality loop, since 2026-12-30
    q = P/'quality.md'; parts = dict(re.findall(r'^## (Script|Build)[ \t]*\r?\n(.*?)(?=^## |\Z)', q.read_text(encoding='utf8') if q.exists() else '', re.M | re.S))
    for part in ('Script', 'Build'):
        t = parts.get(part, ''); miss = [k for k in ('RESEARCH:', 'CONTROL:', 'STANDARDS:') if k not in t]
        if not miss and not re.search(r'\bPASS\b', t.split('STANDARDS:')[-1]): miss = ['PASS after STANDARDS:']
        if miss: (bad if part == 'Script' or (P/'renders/final.mp4').exists() else warn).append(f'quality.md, {part}: missing ' + ', '.join(miss))
past = {}
for q in P.parent.glob('*/script.json'):
    if q.parent != P:
        t = json.loads(q.read_text(encoding='utf8')); past[q.parent.name] = t.get('title','').lower()
        if t['lines'][0]['text'] == s['lines'][0]['text']: bad.append('same hook as ' + q.parent.name)
        if s.get('structure') and s['structure'] == t.get('structure'): bad.append('same structure as ' + q.parent.name)
        if past[q.parent.name] == s.get('title','').lower(): bad.append('same title as ' + q.parent.name)
m = P/'meta.json'
if m.exists():
    j = json.loads(m.read_text(encoding='utf8'))
    if len(j['youtube_title']) > 70: bad.append('YouTube title over 70 characters')
    elif len(j['youtube_title']) > 60: warn.append('YouTube title over 60 characters: search cuts it')
    if '#' in j['youtube_title']: bad.append('YouTube title: no hashtags')
    for k, lo, hi in (('youtube_description', 3, 3), ('instagram_caption', 3, 5)):
        n = len(re.findall(r'#\w+', j[k]))
        if not lo <= n <= hi: bad.append(f'{k}: {n} hashtags, wanted {lo}-{hi}')
    if not P.name.startswith('001') and 'Voice: Pocket TTS by Kyutai, VCTK Corpus (CC BY 4.0)' not in j['youtube_description']: bad.append('youtube_description: the voice credit is missing: Voice: Pocket TTS by Kyutai, VCTK Corpus (CC BY 4.0)')
    if len(','.join(j['tags'])) > 450: bad.append('tags: over 450 characters together')
    if re.search(r'roblox|minecraft|fortnite|disney|pixar|lego', json.dumps(j).lower()): bad.append('meta.json names another brand')
    if len(j['instagram_caption']) > 2000: bad.append('Instagram caption too long')
    if not 10 <= len(j['tags']) <= 15: bad.append('tags: wanted 10-15')
else: warn.append('meta.json not written yet')
if (P/'shots.js').exists() and not (P/'cover.js').exists(): bad.append('no cover.js: every episode needs its own cover')
v = P/'renders/final.mp4'
if v.exists():
    o = subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_type,width,height,duration','-of','json',str(v)],capture_output=True,text=True).stdout; st = json.loads(o)['streams']
    if [x for x in st if x['codec_type']=='video'][0]['height'] != 1920: bad.append('video is not 1080x1920')
    a = [x for x in st if x['codec_type']=='audio']
    if not a or abs(float(a[0]['duration'])-D) > .3: bad.append('audio missing or wrong length')
    r = subprocess.run(['ffmpeg','-hide_banner','-i',str(v),'-vf','blackdetect=d=0.2:pix_th=0.05,freezedetect=n=0.0005:d=1','-af','silencedetect=n=-45dB:d=1','-f','null','-'],capture_output=True,text=True).stderr
    for k in ('black_start','freeze_start','silence_start'):
        if k in r: bad.append(k + ' found in the video')
for w in warn: print('note:', w)
for b in bad: print('FIX: ', b)
print('LINT FAILED' if bad else 'LINT OK'); sys.exit(bool(bad))
