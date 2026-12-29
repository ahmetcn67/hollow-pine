"""The series' narrator for tools/voice.py: Pocket TTS by Kyutai (free, runs on the processor). Settings: "pocket" in state/voice.json.
Every sentence is spoken up to 5 times until it is understood word for word; the good take is kept in VOICE_CACHE, so a sentence sounds the same in every later build."""
import difflib, hashlib, json, os, re, subprocess
from pathlib import Path
import numpy as np
SR = 24000; KEEP = Path(os.environ.get('VOICE_CACHE', Path.home()/'.hollowpine-voice'))

NUM = dict(zip(map(str, range(21)), 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()))

def tempo(x, f):
    if abs(f - 1) < .01: return x
    o = subprocess.run(['ffmpeg','-v','error','-f','f64le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={f}','-f','f64le','-'], input=x.astype('<f8').tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(o, '<f8')

def speak(jobs, c, heard, say):
    """jobs: [(text, speed factor)]. heard(samples) -> text. say: {"413": "four thirteen"}. Gives a list of samples at 24 kHz."""
    model = None; out = []; KEEP.mkdir(parents=True, exist_ok=True)
    def plain(t):
        for k, v in say.items(): t = t.replace(k, ' '+v+' ')
        return [NUM.get(w, w) for w in re.sub(r"[^a-z0-9]+", ' ', t.lower().replace("'", '')).split()]
    for text, f in jobs:
        k = KEEP/(hashlib.sha256(json.dumps(['pocket', c['model'], c['voice'], text]).encode()).hexdigest()[:24] + '.npy')
        if k.exists(): x = np.load(k)
        else:
            if model is None:
                import torch
                from pocket_tts import TTSModel
                model = TTSModel.load_model(c['model']); assert model.sample_rate == SR; state = model.get_state_for_audio_prompt(c['voice'])
            best = (-1, None, '')
            for seed in range(5):
                torch.manual_seed(413 + seed); x = np.asarray(model.generate_audio(state, text).numpy(), float).squeeze()
                loud = np.where(np.abs(x) > .012)[0]
                if len(loud) < SR*.15: continue
                x = x[max(0, loud[0]-480):loud[-1]+1400]; h = heard(x); a, b = plain(text), plain(h)
                score = difflib.SequenceMatcher(None, ''.join(a), ''.join(b)).ratio()
                if len(x)/SR > .6 + .55*len(a): score -= .3   # dragging or extra sounds
                if score > best[0]: best = (score, x, h)
                if score > .97: break
            if best[1] is None: raise RuntimeError('no sound for: ' + text)
            if best[0] < .9: print(f'LISTEN: "{text}" was heard as "{best[2].strip()}" ({best[0]:.2f}): reword it')
            x = best[1]; t = k.with_suffix('.tmp.npy'); np.save(t, x.astype(np.float32)); t.replace(k)
        x = x.astype(float); x = x * min(.09/np.sqrt(np.mean(x[np.abs(x) > .01]**2)), .95/np.abs(x).max())   # every sentence equally loud
        out.append(tempo(x, round(f*c['speed'], 3)))
    return out
