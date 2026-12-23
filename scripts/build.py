"""Generate a static site with stable match records. Run inside the private site's checkout."""
import json,sys,shutil,subprocess as sp,math,datetime,hashlib,re
from pathlib import Path
from report import report,require
from prepare import probe
ASSETS=Path(__file__).resolve().parents[1]/'assets'
def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True).encode()).hexdigest()[:16]
def check(r):
    datetime.date.fromisoformat(r['date'])
    require(bool(r.get('coverage')),'缺少实看范围')
    summary=report(r)
    pts={p['id']:p for p in r['points'] if not p.get('skip')}
    require(len(pts)==sum(not p.get('skip') for p in r['points']),'编号重复')
    for i,p in pts.items():
        require(type(i)==int and i>0 and math.isfinite(p['end']),'需正整数编号和有效时间')
        if 'watch' in p:require(isinstance(p['watch'],str) and bool(p['watch'].strip()),'写一句看球时要留意的动作')
        if p.get('highlight'):require(p.get('side') in ('我','对手','双方'),'高光需注明精彩方')
        if p.get('time') is not None:require(p['start']<=p['time']<=p['end'],'时间不在回合内')
    top=r.get('top',[])
    require(len(set(top))==len(top)<=8 and all(pts[i].get('highlight') for i in top),'精选必须来自不同的候选')
    for group in ['progress','tactics','goals']:
        for row in r.get(group,[]):
            ids=row['ids'];require(ids and all(i in pts and pts[i].get('film') for i in ids),'缺少实际画面证据')
            if 'steps' in row:
                require(isinstance(row['steps'],list) and 1<=len(row['steps'])<=3 and all(isinstance(s,str) and s.strip() for s in row['steps']),'练习要有一到三步')
            if 'target' in row:require(isinstance(row['target'],str) and row['target'].strip(),'写清怎样算练到了')
            if 'diagram' in row:require(row['diagram']=='low-ball','不认识这张示意图')
            if group=='progress':
                require(row['tag'] in ['体能','战术','心理','技术'] and len(set(ids))>=2 and pts[ids[0]]['start']<pts[ids[-1]]['start'],'趋势需前后对照')
            for link in row.get('links',[]):require(link['url'].startswith('https://'),'教程必须使用 HTTPS')
    return summary
def make(file,args):
    tmp=file.with_name('pending'+file.suffix)
    sp.run(['ffmpeg','-nostdin','-v','error','-y',*args,str(tmp)],check=True)
    require(tmp.stat().st_size>0,'生成文件为空');tmp.replace(file)
def render(r,video,out):
    pts=[p for p in r['points'] if not p.get('skip')]
    d=out/'media'/r['match'];d.mkdir(exist_ok=True,parents=True)
    duration,fps=probe(video);r['fps']=fps
    stamp=[video.stat().st_size,video.stat().st_mtime_ns]
    clips={}
    for p in pts:
        require(p['end']<=duration+.2,'回合超出原片')
        if not p.get('film') and not p.get('highlight'):continue
        a,b=p['start'],min(p['end'],duration)
        t=p.get('time') if p.get('time') is not None else (a+b)/2
        name=str(p['id'])+'-'+digest([stamp,a,b,t])
        cover=d/(name+'.jpg');clip=d/(name+'.mp4')
        if not cover.exists():make(cover,['-ss',str(min(t,max(0,b-.08))),'-i',str(video),'-frames:v','1','-vf','scale=768:-2'])
        p['cover']=str(cover.relative_to(out))
        if not p.get('highlight') and not p.get('practice') and not p.get('media') and not p.get('appUE') and p['cause'] not in ['我非受迫','我受迫'] and not any(p['id'] in x['ids'] for g in ('progress','tactics','goals') for x in r.get(g,[])):continue
        if not clip.exists():make(clip,['-ss',str(a),'-i',str(video),'-t',str(b-a),'-map','0:v:0','-map','0:a:0?','-map_metadata','-1','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart'])
        require(abs(probe(clip)[0]-(b-a))<.6,'单球时长异常')
        p['cover']=str(cover.relative_to(out));p['clip']=str(clip.relative_to(out));clips[p['id']]=clip
    if r.get('top'):
        paths=[clips[i] for i in r['top']]
        combined=d/('top-'+digest([f.name for f in paths])+'.mp4')
        if not combined.exists():
            import tempfile
            with tempfile.NamedTemporaryFile('w',dir=d,suffix='.txt') as f:
                f.writelines('file '+x.name+chr(10) for x in paths);f.flush()
                make(combined,['-f','concat','-safe','1','-i',f.name,'-c','copy','-movflags','+faststart'])
        require(abs(probe(combined)[0]-sum(probe(x)[0] for x in paths))<1,'合集时长异常')
        r['reel']=str(combined.relative_to(out))
def build(out,src=None,film=None):
    out.mkdir(exist_ok=True,parents=True)
    file=out/'matches.json'
    require(not (out/'index.html').exists() or (out/'rally-v1.txt').exists(),'目标含其他网站，拒绝覆盖')
    require(not file.exists() or (out/'rally-v1.txt').exists(),'目标目录不是本应用的私人看板')
    records=json.loads(file.read_text()) if file.exists() else []
    if src:
        r=json.loads(src.read_text());r['summary']=check(r)
        example=r['match']=='demo0001'
        require(not records or all((item['match']=='demo0001')==example for item in records),'示例与真实比赛必须分别构建')
        if example:require(out.name!='dist','请把示例放到独立的 demo 目录')
        old=next((x for x in records if x['match']==r['match']),None)
        if old:
            r.setdefault('opponent',old.get('opponent',''))
            if not film:
                require(old.get('top',[])==r.get('top',[]),'改变精选顺序需要提供原片')
            new={p.get('id'):p for p in r['points']}
            for p in old['points']:
                if p.get('skip'):continue
                require(p['id'] in new,'旧回合丢失，请先合并')
                q=new[p['id']]
                if not film:
                    if p.get('clip') or p.get('cover'):
                        require(all(q.get(k)==p.get(k) for k in ('start','end','time')),'更改视频时间需要原片')
                    for k in ('cover','clip'):
                        if p.get(k):q[k]=p[k]
                for k in ['pick','userNote']:
                    if k in p:q.setdefault(k,p[k])
                if p.get('source')=='本人确认':require(q.get('source')=='本人确认','不能覆盖本人改判')
            if not film and old.get('top')==r.get('top') and old.get('reel'):r['reel']=old['reel']
        if not film and old and old.get('fps'):r.setdefault('fps',old['fps'])
        if film:render(r,film.resolve(strict=True),out)
        records=[x for x in records if x['match']!=r['match']]+[r]
    for a in ['index.html','desk.css','desk.js','low-ball.svg']:shutil.copyfile(ASSETS/a,out/a)
    (out/'rally-v1.txt').write_text('rally-review/1')
    tmp=out/'matches.pending'
    tmp.write_text(json.dumps(sorted(records,key=lambda x:x['date'],reverse=True),ensure_ascii=False,allow_nan=False));tmp.replace(file)
    for a in ('NOTICE','LICENSE'):
        notice=ASSETS.parent/a
        if notice.exists():shutil.copyfile(notice,out/a)
    print(len(records),'场',round(sum(f.stat().st_size for f in out.rglob('*') if f.is_file())/1048576,1),'MiB')
if __name__=='__main__':build(*(Path(x) for x in sys.argv[1:]))
