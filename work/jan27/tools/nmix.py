#!/usr/bin/env python3
"""Mix + encode a native-style Kling video. Usage: nmix.py <spec.json> <kling.mp4> <frames_dir> <out.mp4> [pad_from_seconds]
Room sound from Kling runs through the film and fades under the app. Taps on the app.
Optional warm pad (bed-A) from pad_from_seconds, only for the emotional piece. No chimes, no whooshes."""
import json, subprocess, sys
R = '/home/claude/clari-media/work/jan27'
spec, kling, frames, out = sys.argv[1:5]
pad = float(sys.argv[5]) if len(sys.argv) > 5 else None
S = json.load(open(spec))
dur, app, rec = S['dur'], S['appAt'], S['app']['rec']
taps = [app + .45 + (tf - rec['start']) / 30 / rec['speed'] for tf, x, y in rec.get('taps', [])
        if rec['start'] <= tf <= rec['end'] and y > 0 and x < 393]
taps = [t for t in taps if t < dur - .3]
A = f'{R}/audio'
src = [kling] + ([f'{A}/bed-A.mp3'] if pad is not None else []) + [f'{A}/tap.mp3'] * len(taps)
ms = lambda t: f'{int(t*1000)}|{int(t*1000)}'
fc = [f'[1:a]aresample=48000,loudnorm=I=-18:TP=-3:LRA=11,afade=t=out:st={app-.2}:d=1.2,atrim=0:{app+1.1}[k]']
labels = ['[k]']; n = 2
if pad is not None:
    fc.append(f'[2:a]aresample=48000,loudnorm=I=-27,adelay={ms(pad)},afade=t=in:st={pad}:d=2,afade=t=out:st={dur-1}:d=1[m]')
    labels.append('[m]'); n = 3
for i, t in enumerate(taps):
    fc.append(f'[{n+i}:a]aresample=48000,volume=0.4,adelay={ms(t)}[t{i}]'); labels.append(f'[t{i}]')
fc.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest,apad,atrim=0:{dur},"
          f"loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.89[a]")
cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-framerate', '30', '-i', f'{frames}/f%04d.jpg']
for s in src: cmd += ['-i', s]
cmd += ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17',
        '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', str(dur), out]
subprocess.run(cmd, check=True)
print(out, 'taps', len(taps))
