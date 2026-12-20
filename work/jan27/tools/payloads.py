#!/usr/bin/env python3
"""Builds every Metricool payload into specs/calls.json: [[key, dateISO, infoJSON], ...] in posting order."""
import json, os, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M = os.path.abspath(f'{R}/../../media/jan27')
BASE = 'https://raw.githubusercontent.com/chaddiee1996/clari-media/main/media/jan27'
V = json.load(open(f'{R}/specs/videos.json')); P = json.load(open(f'{R}/specs/photos.json')); ST = json.load(open(f'{R}/specs/stories.json'))
C = json.load(open(f'{R}/specs/captions.json'))
V = {'V2': {'file': '2026-12-29-v02-most-common-symptom', 'vo': True}, **V}
IG = ['P2', 'P4', 'P6', 'P9', 'P11', 'P13', 'P16', 'P18', 'P20', 'P23', 'P25', 'P27']
calls = []
def add(key, date, time, info):
    info['publicationDate'] = {'dateTime': f'{date}T{time}:00', 'timezone': 'Europe/London'}
    info.update({'autoPublish': True, 'draft': False})
    calls.append([key, f'{date}T{time}:00+00:00', json.dumps(info, ensure_ascii=False)])
for k, v in V.items():
    d = v['file'][:10]; url = f"{BASE}/{v['file']}.mp4"; cov = f"{BASE}/{v['file']}-cover.jpg"; ai = bool(v.get('vo'))
    add(k + '-tt', d, '18:30', {'text': C[k]['text'], 'providers': [{'network': 'tiktok'}], 'media': [url], 'videoThumbnailUrl': cov,
        'tiktokData': {'privacyOption': 'PUBLIC_TO_EVERYONE', 'isAigc': ai, 'autoAddMusic': False, 'disableComment': False, 'disableDuet': False, 'disableStitch': False, 'title': C[k]['title'][:90]}})
    add(k + '-ig', d, '18:30', {'text': C[k]['text'], 'providers': [{'network': 'instagram'}], 'media': [url], 'videoThumbnailUrl': cov,
        'instagramData': {'type': 'REEL', 'showReelOnFeed': True, 'isAiGenerated': ai}})
for k, p in P.items():
    d = p['date']; folder = f"{d}-{k.lower()}"
    tt = [f"{BASE}/photos/{folder}/tt/{os.path.basename(f)}" for f in sorted(glob.glob(f"{M}/photos/{folder}/tt/*.jpg"))]
    add(k + '-tt', d, '12:15' if d <= '2027-01-10' else '23:30', {'text': C[k]['text'], 'providers': [{'network': 'tiktok'}], 'media': tt,
        'tiktokData': {'privacyOption': 'PUBLIC_TO_EVERYONE', 'title': C[k]['title'][:90], 'autoAddMusic': True, 'photoCoverIndex': 0, 'disableComment': False}})
    if k in IG:
        ig = [f"{BASE}/photos/{folder}/ig/{os.path.basename(f)}" for f in sorted(glob.glob(f"{M}/photos/{folder}/ig/*.jpg"))]
        add(k + '-ig', d, '12:15', {'text': C[k]['text'], 'providers': [{'network': 'instagram'}], 'media': ig, 'instagramData': {'type': 'POST', 'isAiGenerated': False}})
for k, s in ST.items():
    add(k + '-ig', s['date'], '20:00', {'providers': [{'network': 'instagram'}], 'media': [f"{BASE}/stories/{s['date']}-story.jpg"], 'instagramData': {'type': 'STORY', 'isAiGenerated': False}})
calls.sort(key=lambda c: c[1])
json.dump(calls, open(f'{R}/specs/calls.json', 'w'), indent=0, ensure_ascii=False)
print(len(calls), 'payloads')
