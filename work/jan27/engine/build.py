#!/usr/bin/env python3
"""Build one video: python3 build.py V8 [stills|full]
Reads specs/videos.json, resolves '@phrase' times from the voice word timings (voice sped 1.06x),
renders frames with render.js, mixes audio (voice, music bed, sfx cues, end chime) and encodes MP4 + cover."""
import json, re, subprocess, sys, os, shutil
J = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(J)
SPEED = 1.06
vid, mode = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'full')
specs = json.load(open(f'{ROOT}/specs/videos.json'))
S = json.loads(json.dumps(specs[vid]))
words = []
if S.get('vo'):
    raw = json.load(open(f'{ROOT}/audio/vo/{vid}.words.json'))
    words = [{'text': w['text'], 'start': w['start'] / SPEED, 'end': w['end'] / SPEED} for w in raw if w.get('type', 'word') == 'word']
norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
def at(ref):
    m = re.match(r"@([^#>+]+?)(?:#(\d+))?(>)?([+-]\d*\.?\d+)?$", ref)
    phrase, nth, endf, off = m.group(1).split(), int(m.group(2) or 1), m.group(3), float(m.group(4) or 0)
    seq = [norm(p) for p in phrase]
    # whole-word match first ('for' must not hit 'forty'); prefix match only as a fallback
    for test in (lambda w, p: w == p, lambda w, p: w.startswith(p)):
        k = 0
        for i in range(len(words) - len(seq) + 1):
            if all(test(norm(words[i + j]['text']), seq[j]) for j in range(len(seq))):
                k += 1
                if k == nth:
                    return round((words[i + len(seq) - 1]['end'] if endf else words[i]['start']) + off, 3)
    raise SystemExit(f'{vid}: phrase not found: {ref}')
def resolve(o):
    if isinstance(o, dict): return {k: resolve(v) for k, v in o.items()}
    if isinstance(o, list): return [resolve(v) for v in o]
    if isinstance(o, str) and o.startswith('@'): return at(o)
    return o
S = resolve(S)

NUMS = [("thirty-one percent","31%"),("nineteen pounds eighty","£19.80"),("nine hundred and forty-seven","947"),("ninety percent","90%"),
 ("eleven percent","11%"),("four thousand","4,000"),("forty-five","45"),("sixty,","60,"),("thirty seconds","30 seconds"),("seventeen thousand","17,000"),("one in ten","1 in 10")]
def capwords(ws):
    out = []; i = 0
    while i < len(ws):
        w = dict(ws[i]); w['text'] = w['text'].replace('...', ',')
        # merge spelled letters: U S -> US, O B G Y N -> OB-GYN
        j = i
        while j < len(ws) and re.fullmatch(r"[A-Z][.,?!:]*(\.\.\.)?", ws[j]['text']): j += 1
        if j - i >= 2:
            letters = ''.join(re.sub(r'[^A-Z]', '', x['text']) for x in ws[i:j]); punct = re.sub(r'[A-Z]|\.\.\.', '', ws[j-1]['text'])
            if ws[j-1]['text'].endswith('...'): punct = ','
            letters = {'OBGYN': 'OB-GYN', 'USOBGYN': 'US OB-GYN'}.get(letters, letters)
            out.append({'text': letters + punct, 'start': ws[i]['start'], 'end': ws[j-1]['end']}); i = j; continue
        hit = None
        for phrase, disp in NUMS:
            p = phrase.split()
            if i + len(p) <= len(ws) and all(ws[i+k]['text'].lower().rstrip(',.') == p[k].rstrip(',.') for k in range(len(p))):
                tail = re.sub(r'[^.,?!:]', '', ws[i+len(p)-1]['text'])
                hit = {'text': disp.rstrip(',') + tail, 'start': ws[i]['start'], 'end': ws[i+len(p)-1]['end']}; i += len(p); break
        if hit: out.append(hit); continue
        out.append(w); i += 1
    return out
def autosfx(S):
    f = S['format']; x = []
    if f == 'A':
        x += [['typing', 0.0, .55, min(1.15, S['typeEnd'])]]
        if S['typeEnd'] > 1.2: x += [['typing', 1.0, .5, S['typeEnd'] - 1.0]]
        x += [['dropdown', S['suggAt'], .7], ['whoosh', S['clearAt'], .35]]
    if f == 'B':
        for it in S['items']: x += [['typing', it['t0'], .5, max(.3, min(1.15, it['t1'] - it['t0']))]]
        x += [['whoosh', S['dimAt'], .35]]
    if f == 'C':
        x += [['ticks', S['graphic']['fillT'], .45], ['whoosh', S.get('midOut') or S['close'][0]['t'], .3]]
    if f == 'D':
        for r in S['rows']: x += [['flip', r['t'], .6], ['flip', r.get('tr', r['t'] + .25), .6]]
        if S.get('rowsOut'): x += [['whoosh', S['rowsOut'], .3]]
    if f == 'E':
        x += [['pen', S.get('ulAt', .35), .45]]
        for c in S['cards']: x += [['whoosh', c['t'], .4]]
        if S.get('close'): x += [['pen', S['close']['t'] + .1, .45]]
    if f == 'F':
        R = S['rec']
        for tf, tx, ty in R.get('taps', []):
            if ty > 0 and tx < 393 and tf >= R.get('start', 0) and tf <= R.get('end', 1e9): x += [['tap', R['t0'] + (tf - R.get('start', 0)) / 30 / R.get('speed', 1), .8]]
    if f == 'G':
        a, b2 = S['timer']; x += [['countdown', a, .5, b2 - a + .3], ['ticks', S['revealAt'], .45]]
    if f == 'H':
        x += [['stamp', S['stampAt'] - .02, .9]]
        for e in S['evidence']: x += [['whoosh', e['t'], .35]]
    return x

S['sfx'] = autosfx(S) + S.get('sfx', [])
if words:
    S['words'] = capwords(words)
    S.setdefault('endAt', round(words[-1]['end'] + S.get('tail', .55), 3))
S['dur'] = round(S['endAt'] + 1.5, 3)
work = f'/home/claude/build/{vid}'; os.makedirs(work, exist_ok=True)
json.dump(S, open(f'{work}/spec.json', 'w'))
html = f"{J}/{S['format']}.html"
if mode == 'stills':
    ts = S.get('stills') or [round(S['dur'] * k / 8, 2) for k in range(8)]
    shutil.rmtree(f'{work}/stills', ignore_errors=True)
    subprocess.run(['node', f'{J}/render.js', html, f'{work}/spec.json', f'{work}/stills', 'stills', ','.join(map(str, ts))], check=True)
    from PIL import Image, ImageDraw
    fs = sorted(os.listdir(f'{work}/stills'), key=lambda f: float(f[1:-4]))
    W = Image.new('RGB', (270 * min(8, len(fs)), 480 * ((len(fs) + 7) // 8)), 'white')
    for i, f in enumerate(fs):
        im = Image.open(f'{work}/stills/{f}').resize((270, 480)); d = ImageDraw.Draw(im)
        d.rectangle((30, 72, 222, 312), outline=(0, 200, 120)); d.text((4, 4), f[1:-4], fill=(255, 0, 0))
        W.paste(im, ((i % 8) * 270, (i // 8) * 480))
    W.save(f'{work}/contact.jpg', quality=85); print(f'{work}/contact.jpg', S['dur']); sys.exit()
shutil.rmtree(f'{work}/frames', ignore_errors=True)
subprocess.run(['node', f'{J}/render.js', html, f'{work}/spec.json', f'{work}/frames', 'frames'], check=True)
# ---- audio ----
A = f'{ROOT}/audio'; dur = S['dur']; endAt = S['endAt']
inputs, filt, labels = [], [], []
def add(path, chain):
    inputs.extend(['-i', path]); i = len(inputs) // 2 - 1; lab = f'a{i}'; filt.append(f'[{i}]{chain}[{lab}]'); labels.append(f'[{lab}]')
if S.get('vo'):
    add(f'{A}/vo/{vid}.mp3', f'aresample=48000,atempo={SPEED},loudnorm=I=-16:TP=-1.5:LRA=11,adelay={int(S.get("voDelay",0)*1000)}|{int(S.get("voDelay",0)*1000)}')
bedI = -29 if S.get('vo') else S.get('bedLufs', -19)
add(f"{A}/{S['bed']}.mp3", f"aresample=48000,atrim={S.get('bedStart',0)}:{S.get('bedStart',0)+dur+1},asetpts=PTS-STARTPTS,loudnorm=I={bedI}:TP=-4,volume='if(lt(t,{endAt-.1}),1,1+{1.4 if S.get('vo') else .2}*min((t-{endAt-.1})/0.4,1))':eval=frame,afade=t=out:st={dur-.6}:d=0.6")
for name, t, vol, *rest in S.get('sfx', []):
    trim = f'atrim=0:{rest[0]},afade=t=out:st={max(0,rest[0]-.12)}:d=0.12,' if rest else ''
    add(f'{A}/{name}.mp3', f'aresample=48000,{trim}volume={vol},adelay={int(t*1000)}|{int(t*1000)}')
add(f'{A}/chime.mp3', f'aresample=48000,volume=0.6,adelay={int((endAt+.1)*1000)}|{int((endAt+.1)*1000)}')
fc = ';'.join(filt) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{dur},alimiter=limit=0.89[out]"
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-ac', '2', f'{work}/mix.wav'], check=True)
out = f"{ROOT}/../../media/jan27/{S['file']}.mp4"
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '30', '-i', f'{work}/frames/f%04d.jpg', '-i', f'{work}/mix.wav', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', '-shortest', out], check=True)
shutil.copy(f"{work}/frames/f{S.get('coverFrame',0):04d}.jpg", out.replace('.mp4', '-cover.jpg'))
lufs = subprocess.run(['ffmpeg', '-hide_banner', '-i', out, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = re.findall(r'I:\s+(-?\d+\.\d) LUFS', lufs)
print(vid, 'built', out, 'dur', dur, 'LUFS', I[-1] if I else '?')
