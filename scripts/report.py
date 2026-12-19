"""Aggregate agent-reviewed points only. python report.py review.json summary.json"""
from collections import Counter, defaultdict
import json,re,sys
from pathlib import Path

def require(ok, message):
    if not ok:raise ValueError(message)

def report(doc):
    require(re.fullmatch(r'[A-Za-z0-9_-]{7,18}',doc['match']), '场次 ID 错误')
    seen=set()
    count=Counter()
    groups=defaultdict(Counter)
    reasons=defaultdict(list)
    examples=defaultdict(list)
    queue=[]
    clips=[]
    prev=-1
    outcomes={'我制胜':'我','对手受迫':'我','对手非受迫':'我','对手双误':'我','对手制胜':'对手','我受迫':'对手','我非受迫':'对手','我双误':'对手'}
    for p in doc['points']:
        t=p['start']
        require(isinstance(t,(int,float)) and t>=0 and t not in seen and t>prev and p['end']>t, f'时间重复、倒序或无效 {t}')
        seen.add(t)
        prev=t
        if p.get('skip'):
            count['不计分']+=1
            continue
        count['候选分']+=1
        who=p['winner']
        cause=p['cause']
        src=p['source']
        require(who in ['我','对手','待定'] and src in ['录像','本人确认','推算','待核'],f'判分来源不对 {t}')
        require(cause=='待定' or outcomes.get(cause)==who,f'得失分与原因矛盾 {t}')
        require(bool(p.get('evidence','').strip()),f'缺少画面依据或缺口说明 {t}')
        if p.get('highlight'):
            clips.append(dict(start=t,end=p['end'],reason=p['highlight']))
        known=not p.get('conflict') and who!='待定' and src in ['录像','本人确认']
        if not known or cause=='待定' or p.get('conflict'):
            queue.append(t)
        if not known:
            count['胜负待定或推算']+=1
            continue
        count[who+'得分']+=1
        if cause=='我非受迫':
            require(p.get('pressure')=='低' and p.get('playable') is True and p.get('film') is True and p.get('error') and p.get('time') is not None and t<=p['time']<=p['end'],f'非受迫失误缺独立画面、时间、可处理性或失误方式 {t}')
        if cause!='待定' and not p.get('conflict') and p.get('film') is True:
            reasons[cause].append(t)
        else:
            count['原因待核']+=1
            if t not in queue:queue.append(t)
        tags=set()
        n=p.get('shots')
        if isinstance(n,int) and n>=1 and cause not in ('我双误','对手双误'):
            tags.add('拍数/'+('1–2' if n<=2 else '3–4' if n<=4 else '5–8' if n<=8 else '9+'))
        for k in ('来球','回球','环节','阶段','发接','关键分'):
            for x in p.get(k,[]):tags.add(k+'/'+x)
        for x in sorted(tags):
            groups[x][who]+=1
            examples[x].append(t)
    return {'match':doc['match'],'概况':dict(count),'已核非受迫失误':len(reasons['我非受迫']),
        '已核双误':len(reasons['我双误']),'原因及原片秒数':dict(reasons),
        '分组':{k:{'我得':v['我'],'我丢':v['对手'],'分母':sum(v.values()),'原片秒数':examples[k]} for k,v in groups.items()},
        '待核秒数':queue,'剪辑清单':clips,'截图数据仅供对照':doc.get('screenshots',[])}
if __name__=='__main__':
    p,q=map(Path,sys.argv[1:3])
    require(p.resolve()!=q.resolve(),'不能覆盖逐分记录')
    q.write_text(json.dumps(report(json.loads(p.read_text())),ensure_ascii=False,indent=2))
