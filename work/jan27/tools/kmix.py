#!/usr/bin/env python3
"""Mix and encode the Kling showcase. Usage: kmix.py <kling.mp4> <frames_dir> <out.mp4>
Sound: Kling's own room sound 0-15s, warm pad (bed-A) from the turn at 10.6s, app taps,
a soft whoosh into the app, chime on the end card. Input 0 is the rendered frames."""
import json, subprocess, sys
R = '/home/claude/clari-media/work/jan27'
kling, frames, out = sys.argv[1:4]
S = json.load(open(f'{R}/specs/K.json'))
dur, app, end = S['dur'], S['appAt'], S['endAt']
rec = S['app']['rec']
taps = [app + .6 + (tf - rec['start']) / 30 / rec['speed'] for tf, x, y in rec['taps']
        if rec['start'] <= tf <= rec['end'] and y > 0 and x < 393]
A = f'{R}/audio'
src = [kling, f'{A}/bed-A.mp3', f'{A}/whoosh.mp3', f'{A}/chime.mp3'] + [f'{A}/tap.mp3'] * len(taps)
ms = lambda t: f'{int(t*1000)}|{int(t*1000)}'
fc = [
    f'[1:a]aresample=48000,loudnorm=I=-19:TP=-3:LRA=11,afade=t=out:st={app-.5}:d=0.8,atrim=0:{app+.4}[k]',
    f"[2:a]aresample=48000,loudnorm=I=-26,adelay={ms(10.6)},afade=t=in:st=10.6:d=1.6,"
    f"volume='if(lt(t,{app}),0.55,0.55+0.45*min(1,(t-{app})/0.8))':eval=frame,afade=t=out:st={dur-.9}:d=0.9[m]",
    f'[3:a]aresample=48000,volume=0.35,adelay={ms(app-.15)}[w]',
    f'[4:a]aresample=48000,volume=0.6,adelay={ms(end+.1)}[c]',
]
fc += [f'[{5+i}:a]aresample=48000,volume=0.45,adelay={ms(t)}[t{i}]' for i, t in enumerate(taps)]
fc.append(f"[k][m][w][c]{''.join(f'[t{i}]' for i in range(len(taps)))}amix=inputs={4+len(taps)}:normalize=0:duration=longest,"
          f"atrim=0:{dur},loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.89[a]")
cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-framerate', '30', '-i', f'{frames}/f%04d.jpg']
for s in src: cmd += ['-i', s]
cmd += ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17',
        '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', str(dur), out]
subprocess.run(cmd, check=True)
print('taps', [round(t, 2) for t in taps])
