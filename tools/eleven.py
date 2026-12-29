"""ElevenLabs narration for tools/voice.py. Needs the environment variable ELEVENLABS_API_KEY (in the cloud: the repository secret).
Settings: state/voice.json. Every sentence is paid for once: the sound is kept in ~/.hollowpine-voice and reused in every later build.
The model has no speed setting, so the tempo is changed here (pitch stays the same); changing it costs nothing."""
import base64, hashlib, json, os, subprocess, time, urllib.error, urllib.request
from pathlib import Path
import numpy as np
SR = 24000; KEEP = Path(os.environ.get('VOICE_CACHE', Path.home()/'.hollowpine-voice')); API = os.environ.get('ELEVENLABS_API', 'https://api.elevenlabs.io')
class Failed(Exception): pass

def settings(): return json.loads((Path(__file__).parent.parent/'state/voice.json').read_text(encoding='utf8'))['elevenlabs']

def tempo(x, f):
    if abs(f - 1) < .01: return x
    o = subprocess.run(['ffmpeg','-v','error','-f','f64le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={f}','-f','f64le','-'], input=x.astype('<f8').tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(o, '<f8')

def ask(c, text, before, after):
    body = dict(text=text, model_id=c['model'], seed=c['seed'], voice_settings=c['voice_settings'])
    if before: body['previous_text'] = before
    if after: body['next_text'] = after
    url = f"{API}/v1/text-to-speech/{c['voice_id']}/with-timestamps?output_format=pcm_24000"
    for attempt in range(4):
        try:
            r = urllib.request.Request(url, json.dumps(body).encode(), {'xi-api-key': os.environ['ELEVENLABS_API_KEY'].strip(), 'Content-Type': 'application/json'})
            return json.load(urllib.request.urlopen(r, timeout=90))
        except urllib.error.HTTPError as e:
            why = e.read().decode('utf8', 'replace')[:300]
            if e.code not in (429, 500, 502, 503, 504) or 'quota' in why or attempt == 3: raise Failed(f'{e.code} {why}')
        except (OSError, ValueError) as e:
            if attempt == 3: raise Failed(type(e).__name__)
        time.sleep(3 * 2**attempt)

def speak(jobs):
    """jobs: [(text, speed factor)] in order. Gives [(samples, start and end of every character)]; raises Failed if one can't be made."""
    c = settings(); KEEP.mkdir(parents=True, exist_ok=True); out = []; paid = 0
    for i, (text, f) in enumerate(jobs):
        v = round(min(1.4, max(.7, f * c['speed'])), 3)
        k = KEEP/(hashlib.sha256(json.dumps([text, c['voice_id'], c['model'], c['voice_settings'], c['seed']]).encode()).hexdigest()[:24] + '.json')
        if k.exists(): d = json.loads(k.read_text())
        else:
            d = ask(c, text, ' '.join(j[0] for j in jobs[max(0, i-3):i]), ' '.join(j[0] for j in jobs[i+1:i+2])); al = d.get('alignment') or {}
            if ''.join(al.get('characters', [])) != text: raise Failed('no usable timings for: ' + text)
            d = dict(audio=d['audio_base64'], b=al['character_start_times_seconds'], e=al['character_end_times_seconds'])
            t = k.with_suffix('.tmp'); t.write_text(json.dumps(d)); t.replace(k); paid += len(text)
        out.append((tempo(np.frombuffer(base64.b64decode(d['audio']), '<i2').astype(float)/32768, v), [x/v for x in d['b']], [x/v for x in d['e']]))
    # one loudness for the whole episode (about that of the earlier voice)
    x = np.concatenate([o[0] for o in out]); g = min(.09/max(1e-6, np.sqrt(np.mean(x[np.abs(x) > .01]**2))), .95/max(1e-6, np.abs(x).max()))
    print(f"voice: ElevenLabs {c['voice_name']} ({c['model']}) · {paid} characters paid now, {sum(len(j[0]) for j in jobs)-paid} reused")
    return [(o[0]*g, o[1], o[2]) for o in out]
