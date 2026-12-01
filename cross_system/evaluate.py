"""Compute paired mechanical metrics and the public, recorded exhibit."""
import json
import math
from pathlib import Path
from .fixtures import ROOT

def read(path):
    return json.loads(path.read_text())

def score(run,keys):
    answers={k['id']:k for k in keys}
    if len(run['records'])!=len(keys) or {r['id'] for r in run['records']}!=set(answers):
        raise ValueError('Run is incomplete')
    valid=correct=covered=needed=abstain=selected=0
    lat=[]
    for r in run['records']:
        k=answers[r['id']]
        lat.append(r['ms'])
        needed+=len(k['required'])
        s=r.get('summary')
        if s:
            valid+=1
            correct+=s['relation']==k['status']
            abstain+=s['abstain']==k['abstain']
            refs=set(s['claims'][0]['evidence_ids'])
            covered+=len(refs.intersection(k['required']))
            selected+=len(refs)
    lat.sort()
    return dict(n=len(lat),valid=valid,correct=correct,abstain=abstain,covered=covered,needed=needed,selected=selected,
                p50_ms=lat[math.ceil(.5*len(lat))-1],p95_ms=lat[math.ceil(.95*len(lat))-1],api_cost_cad=run['api_cost_cad'])

def export():
    all_metrics={}
    for path in sorted((ROOT/'runs').glob('*.json')):
        run=read(path)
        all_metrics[run['id']]=score(run,read(ROOT/'keys'/(run['split']+'.json')))
    cases=read(ROOT/'inputs/final.json')
    keys=read(ROOT/'keys/final.json')
    by_method={m:{r['id']:r for r in read(ROOT/'runs'/('final-'+m+'.json'))['records']} for m in ['baseline','v1','v2']}
    for c,k in zip(cases,keys):
        c['methods']={m:{field:r[c['id']].get(field) for field in ('summary','error')} for m,r in by_method.items()}
        c['expected']=k['status']
    return dict(metrics=all_metrics,cases=cases)

if __name__=='__main__':
    result=export()
    (ROOT.parent/'web/experiment.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
    print(json.dumps(result['metrics'],indent=2))
