"""Evening stories (18:30), 16 Nov to 8 Dec: teasers on feed days, NHS-list symptoms on the others."""
from stories import *
E = [
 ('2026-11-16','T',dict(line='Self Care Week. Seven <em>small</em> things, one a day.',img='still_c3.jpg',still='',noplay=True)),
 ('2026-11-17','T',dict(line='The symptoms that get <em>left out.</em>',img='still_r4.jpg',still='')),
 ('2026-11-18','N',dict(name='Hot flushes',sub='The one everyone knows. Not the only one.',sky='evening',seed=11)),
 ('2026-11-19','T',dict(line='Mood swings, low mood, anxiety. <em>All on the NHS list.</em>',img='still_r5.jpg',still='')),
 ('2026-11-20','N',dict(name='Mood swings',sub=None,sky='icon',seed=12)),
 ('2026-11-21','T',dict(line='Brain fog, <em>translated.</em>',img='still_c4.jpg',still='',noplay=True)),
 ('2026-11-22','T',dict(line='Self care isn\'t always a <em>bubble bath.</em>',img='still_r6.jpg',still='')),
 ('2026-11-23','T',dict(line='Perimenopause, menopause, postmenopause. <em>The difference.</em>',img='still_c5.jpg',still='',noplay=True)),
 ('2026-11-24','T',dict(line='Make your GP appointment <em>count.</em>',img='still_r7.jpg',still='')),
 ('2026-11-25','N',dict(name='Anxiety',sub=None,sky='night',seed=13)),
 ('2026-11-26','T',dict(line='Private, <em>by design.</em>',img='still_r8.jpg',still='')),
 ('2026-11-27','T',dict(line='Heating on, duvet out, and you\'re <em>on fire?</em>',img='still_r9.jpg',still='')),
 ('2026-11-28','T',dict(line='Menopause at work: <em>what\'s changing.</em>',img='still_c6.jpg',still='',noplay=True)),
 ('2026-11-29','N',dict(name='Problems sleeping',sub=None,sky='night',seed=14)),
 ('2026-11-30','T',dict(line='When the NHS says to <em>contact your GP.</em>',img='still_c7.jpg',still='',noplay=True)),
 ('2026-12-01','T',dict(line='How long does it <em>last?</em>',img='still_r10.jpg',still='')),
 ('2026-12-02','N',dict(name='Low mood',sub=None,sky='dawn',seed=15)),
 ('2026-12-03','T',dict(line='One more <em>glass?</em>',img='still_r11.jpg',still='')),
 ('2026-12-04','T',dict(line='The £19.80 HRT <em>certificate.</em>',img='still_r12.jpg',still='')),
 ('2026-12-05','T',dict(line='What to say to a <em>friend.</em>',img='still_c8.jpg',still='',noplay=True)),
 ('2026-12-06','N',dict(name='More UTIs',sub='Urinary tract infections.',sky='evening',seed=16)),
 ('2026-12-07','T',dict(line='What Clari keeps, and <em>where.</em>',img='still_c9.jpg',still='',noplay=True)),
 ('2026-12-08','N',dict(name='Brain fog',sub='Problems with memory or concentration.',sky='icon',seed=17)),
]
if __name__=='__main__':
    d=os.path.join(S,'evening'); os.makedirs(d,exist_ok=True); jobs=[]; outs=[]
    for date,t,data in E:
        hp=os.path.join(d,f'{date}_{t}.html'); open(hp,'w').write(FN[t](data))
        o=os.path.join(d,f'{date}_{t}.png'); outs.append(o); jobs.append(dict(html=hp,w=1080,h=1920,slides=[dict(i=0,out=o)]))
    render('evening',jobs); sheet(outs,os.path.join(d,'sheet.jpg'),cols=8,w=240); print(len(outs))
