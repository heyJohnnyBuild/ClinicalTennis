"""Read a public SwingVision match or an already accessible local video. No account or model API."""
import sys,subprocess as sp,hashlib,json,os,re,datetime,shutil,urllib.request
from pathlib import Path
from urllib.parse import urlparse
def fetch(u):
    with urllib.request.urlopen(u,timeout=60) as r:return json.load(r)
def probe(file):
    r=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=avg_frame_rate:format=duration','-of','json',str(file)]))
    return float(r['format']['duration']),r['streams'][0]['avg_frame_rate']
def extract(file,dest,start=None,end=None):
    dest.mkdir(exist_ok=True,parents=True)
    args=['ffmpeg','-nostdin','-v','error','-xerror','-threads','2','-y']
    if start is not None:args+=['-ss',str(start),'-t',str(end-start)]
    args+=['-i',str(file),'-an','-vf','fps=2,scale=384:-2,tile=4x4' if start is None else 'scale=960:-2','-q:v','3','-fps_mode','vfr',str(dest/'%06d.jpg')]
    sp.run(args,check=True)
    return len(list(dest.glob('*.jpg')))
def ingest(src,root):
    m=re.fullmatch(r'https://swing\.vision/matches/sw2-([A-Za-z0-9_-]{7,18})(?:/?(?:[?#].*)?)?',src)
    if m:
        k=m[1];d=root/k;d.mkdir(exist_ok=True,parents=True)
        base='https://api.swing.tennis/v1/matches/sw2-'+k
        meta=fetch(base)['data']
        if meta.get('is_doubles'):raise ValueError('本导入器只做单打。双打按普通录像进行多人核对。')
        v=next((x for x in meta['match_videos'] if not x.get('trimmed') and x.get('video_url')),None)
        if not v or urlparse(v['video_url']).hostname!='cdn.swing.tennis' or not v['video_url'].startswith('https://'):raise ValueError('未获取公开原片')
        def pages(kind):
            link=base+'/'+kind+'?page=';p=fetch(link+'0');a=p['data']
            for j in range(1,p['meta']['total_pages']):a.extend(fetch(link+str(j))['data'])
            if len(a)!=int(p['meta']['total_items']):raise ValueError('缺少分页')
            return a
        def stamp(s):return datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
        zero=stamp(meta.get('video_started_at') or meta['started_at'])
        shots=[dict(pid=s['pid'],sid=s['sid'],side=s.get('hit_court_side'),role=s.get('player'),t=round((stamp(s['started_at'])-zero).total_seconds(),3)) for s in pages('shots') if not s.get('hidden') and s.get('shot_type')!='none']
        (d/'shots.json').write_text(json.dumps(shots))
        labels=[{f:p.get(f) for f in ['pid','detail','did_host_win_point','is_rally']} for p in pages('points')]
        (d/'compare-only.json').write_text(json.dumps(labels))
        file=d/'original.mp4'
        if not file.exists() or file.stat().st_size!=v.get('bytes'):
            tmp=d/'download.part'
            with urllib.request.urlopen(v['video_url'],timeout=120) as r,tmp.open('wb') as f:shutil.copyfileobj(r,f)
            if v.get('bytes') and tmp.stat().st_size!=int(v['bytes']):raise ValueError('原片不全')
            tmp.replace(file)
    else:
        file=Path(src).resolve(strict=True)
        with file.open('rb') as f:
            h=hashlib.sha256()
            for chunk in iter(lambda:f.read(2**20),b''):h.update(chunk)
        k=h.hexdigest()[:16];d=root/k;d.mkdir(exist_ok=True,parents=True)
    duration,fps=probe(file)
    cache=d/'overview.json'
    info=dict(match=k,duration=duration,fps=fps,size=file.stat().st_size,mtime=file.stat().st_mtime_ns)
    if not cache.exists() or json.loads(cache.read_text())!=info or len(list((d/'overview').glob('*.jpg')))<int(duration/8):
        for f in (d/'overview').glob('*.jpg'):f.unlink()
        count=extract(file,d/'overview')
        if not count or count<int(duration/8):raise ValueError('概览覆盖不足')
        cache.write_text(json.dumps(info))
    print(k,duration,fps,'概览每页8秒，末页可能不足')
if __name__=='__main__':
    if len(sys.argv)==5:
        a,b=map(float,sys.argv[3:]);assert 0<=a<b and b-a<=30
        print(extract(Path(sys.argv[1]).resolve(strict=True),Path(sys.argv[2]),a,b))
    else:ingest(sys.argv[1],Path(sys.argv[2]))
