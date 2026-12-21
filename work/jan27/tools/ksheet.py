#!/usr/bin/env python3
"""ksheet.py <video> <out.jpg> [n]: contact sheet of n evenly spaced frames, 240 px wide each."""
import subprocess, sys
from PIL import Image
v, out = sys.argv[1:3]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 8
d = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',v],capture_output=True,text=True).stdout)
ts = [0.05 + i*(d-0.15)/(n-1) for i in range(n)]
o = Image.new('RGB', (n*240, 424))
for i, t in enumerate(ts):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',f'{t:.2f}','-i',v,'-frames:v','1','/tmp/ks.jpg'])
    o.paste(Image.open('/tmp/ks.jpg').convert('RGB').resize((240,424)), (i*240, 0))
o.save(out, quality=86)
