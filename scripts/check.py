"""Offline synthetic acceptance check. Creates only temporary files."""
import subprocess as sp, tempfile,json,shutil,sys
from pathlib import Path
from build import build,check
from prepare import extract
def run():
    with tempfile.TemporaryDirectory() as t:
        d=Path(t);out=d/'dist';v=d/'sample.mp4';src=d/'review.json'
        build(out)
        assert (out/'matches.json').read_text()=='[]'
        assert (out/'low-ball.svg').is_file()
        p=dict(id=1,start=0,end=2,time=1,winner='对手',source='录像',cause='我非受迫',film=True,pressure='低',playable=True,error='下网',evidence='合成测试',shots=5)
        q=dict(id=2,start=2.2,end=4,winner='我',source='录像',cause='我制胜',film=True,evidence='合成测试',highlight='穿越',side='我',shots=9)
        m=dict(match='fixture1',date='2025-01-01',points=[p,q],top=[2],coverage='仅测试')
        assert check(m)['已核非受迫失误']==1
        for bad in [dict(pressure='高'),dict(winner='我'),dict(film=False)]:
            try:check(dict(m,points=[dict(p,**bad),q]))
            except ValueError:pass
            else:raise ValueError('校验未阻止错误记录')
        for bad in [dict(steps='早点侧身'),dict(target=4),dict(diagram='../bad.svg')]:
            try:check(dict(m,goals=[dict(ids=[1],**bad)]))
            except ValueError:pass
            else:raise ValueError('练习字段校验未生效')
        if shutil.which('ffmpeg') and shutil.which('ffprobe'):
            sp.run(['ffmpeg','-v','error','-f','lavfi','-i','testsrc2=duration=5:size=640x360:rate=30','-c:v','libx264','-threads','2',str(v)],check=True)
            assert extract(v,d/'overview')==1 and extract(v,d/'detail',1,2)==30
        else:v=None
        for k in [1,2,2]:
            m['match']='fixture'+str(k);src.write_text(json.dumps(m));build(out,src,v)
        data=json.loads((out/'matches.json').read_text())
        assert len(data)==2
        if v:assert all((out/r['reel']).is_file() for r in data)
        try:build(out,Path(__file__).resolve().parents[1]/'examples'/'review.json')
        except ValueError as e:assert '示例' in str(e)
        else:raise AssertionError('demo imported into real history')
        assert json.loads((out/'matches.json').read_text())==data
        print('PASS: empty, evidence, conflicts, merge, idempotence','+ frames, clips, reel' if v else '(media untested)')
if __name__=='__main__':run()
