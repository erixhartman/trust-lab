"""Prepare blinded scoring sheets, then report paired descriptive results."""
import argparse
import csv
import hashlib
import json
import statistics
from collections import defaultdict
from pathlib import Path

KEYS=json.loads(Path(__file__).with_name('keys.json').read_text())

def analyse(paths, sheet, scored=None):
    rows=[]
    ids=set()
    for path in paths:
        session=json.loads(path.read_text())
        if session['id'] in ids:
            raise ValueError('Duplicate session ID. Use the most recent export per participant.')
        ids.add(session['id'])
        for i,r in enumerate(session['responses']):
            if r['case_id']!=session['order'][i] or r['condition']!=session['conditions'][i]:
                raise ValueError('Unexpected assignment')
            key=KEYS[r['case_id']]
            tag=hashlib.sha256((session['id']+r['case_id']).encode()).hexdigest()[:20]
            rows.append((tag,r,key,len(session['responses'])==4,session['id'],session['group']))
    if scored is None:
        with sheet.open('x',newline='') as f:
            w=csv.writer(f);w.writerow(['response_id','case','reason','scoring_key','scope_identified_0_or_1'])
            for tag,r,key,*_ in sorted(rows):
                w.writerow([tag,r['case_id'],r['reason'],key['reason'],''])
        return
    with scored.open() as f:
        grades={r['response_id']:int(r['scope_identified_0_or_1']) for r in csv.DictReader(f)}
    if set(grades)!={x[0] for x in rows} or not set(grades.values())<={0,1}:raise ValueError('Incomplete or invalid scoring sheet')
    paired=defaultdict(lambda:defaultdict(list))
    groups=set()
    for tag,r,k,complete,sid,group in rows:
        if complete:
            groups.add(group)
            paired[sid][r['condition']].append((int(r['choice']==k['answer'] and grades[tag]),r['foreground_ms']/1000))
    print('Sessions:',len(ids),'complete:',len(paired),'allocation groups observed:',sorted(groups))
    if groups!={0,1,2,3}:
        print('Paired comparison pending all four allocation groups.');return
    for metric,index in [('accuracy proportion',0),('foreground seconds',1)]:
        differences=[statistics.mean(v[index] for v in p['assisted'])-statistics.mean(v[index] for v in p['rules']) for p in paired.values()]
        print('Median within-person assisted minus rules',metric,statistics.median(differences))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('exports',type=Path,nargs='+')
    p.add_argument('--sheet',type=Path,default=Path('blind-review.csv'))
    p.add_argument('--scored',type=Path)
    args=p.parse_args()
    analyse(args.exports,args.sheet,args.scored)
