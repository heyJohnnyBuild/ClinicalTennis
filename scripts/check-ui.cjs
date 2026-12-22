const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(__dirname+'/../assets/desk.js','utf8').split("fetch('matches.json'")[0]
const demo=JSON.parse(fs.readFileSync(__dirname+'/../examples/review.json','utf8'))
const els={},events={}
const ctx={assert,demo,document:{
 getElementById:id=>els[id]??={close(){this.open=false},showModal(){this.open=true}},
 addEventListener(type,fn){events[type]=fn}},
 localStorage:{getItem:()=>null,setItem(){}},location:{hash:'',pathname:'/'},
 click:dataset=>events.click({target:{closest:()=>({dataset})}})}
vm.runInNewContext(source+`
const view=()=>$('view').innerHTML
const dialog=()=>$('inside').innerHTML
for(tab=0;tab<5;tab++){draw();assert(view().includes('如何导入录像'))}
const first={id:1,start:0,end:2,winner:'对手',cause:'我非受迫',source:'录像',film:true,shots:8,
 highlight:'穿越',side:'对手',evidence:'<img onerror="bad">'}
const m={match:'fixture1',date:'2026-12-01',coverage:'只看了几球',points:[first]}
all=[m];current=m
for(tab=0;tab<5;tab++){draw();assert(view().length>30);assert(!view().includes('onerror="bad"'))}
tab=1;draw();assert(view().includes('对手得分'))
marks['w:fixture1:1']='我';draw();assert(view().includes('w1">我得分'));assert(points(m)[0].cause==='待定')
assert.equal(cls(points(m)[0]),2)
marks={}
tab=0;draw();assert(view().includes('看记录'));assert(!view().includes('▶'))
click({play:'fixture1:1'});assert(!dialog().includes('<video'));assert(dialog().includes('原录像'))
first.cover='media/fixture1/one.jpg'
click({play:'fixture1:1'});assert(dialog().includes('class=still'));assert(!dialog().includes('▶'))
first.clip='media/fixture1/one.mp4'
click({play:'fixture1:1'});assert(dialog().includes('<video'));assert(!dialog().includes('慢看这一拍'))
assert.equal(media('https://example.org/one.mp4'),'')
assert.equal(media('media/../one.jpg'),'')
m.points.push(...['我受迫','待定','我双误','对手制胜','我制胜','我受迫'].map((cause,i)=>
 ({...first,id:i+2,winner:i===4?'我':'对手',cause,appUE:i===3,film:i!==5})))
m.points.push({...first,id:8,conflict:true})
for(const [group,ids] of Object.entries({0:'1',1:'2',2:'3,7,8',3:'5',4:'1,2,3,4,5,6,7,8',5:'4'})){
 click({group});assert.equal(queue.map(p=>p.id).join(','),ids)
}
assert.equal(groups(points(m)).get('5–8 拍').length,6)
all=[demo];current=demo
for(const p of demo.points){
 p.cover='media/demo0001/'+p.id+'.jpg'
 p.clip='media/demo0001/'+p.id+'.mp4'
}
for(tab=0;tab<5;tab++){
 draw()
 const prose=view().replace(/<[^>]+>/g,'')
 assert(!/非受迫|受迫失误|UE|下肢支撑|回位|制动|触球|分母|待核/.test(prose))
}
tab=0;draw()
assert(view().indexOf(demo.focus)<view().indexOf('能打却丢了'))
assert(view().includes(demo.points[2].watch))
assert.equal(view().split('<figure>').length-1,2)
click({tab:'4'});assert(view().includes('low-ball.svg'));assert(view().includes(demo.goals[0].target))
assert.equal(view().split('<li>').length-1,3)
click({play:'demo0001:3'});assert(dialog().includes('慢看这一拍'));assert(dialog().includes('我得分'))
const v=$('film')
Object.assign(v,{duration:11.9,currentTime:0,pause(){this.paused=true},play(){this.paused=false}})
click({replay:'freeze'});assert(v.paused);assert(Math.abs(v.currentTime-7.73)<.001)
click({replay:'slow'});assert(!v.paused);assert.equal(v.playbackRate,.25);assert(Math.abs(v.currentTime-6.73)<.001)
click({replay:'normal'});assert.equal(v.currentTime,0);assert.equal(v.playbackRate,1)
click({step:'-1'});assert.equal(v.currentTime,0)
v.currentTime=v.duration;click({step:'1'});assert(v.currentTime<v.duration)
click({win:'对手'});assert(dialog().includes('对手得分'));assert.equal(cls(queue[0]),2)
demo.goals[0].ids=[3,1]
assert(refs([3,1]).indexOf('demo0001:3')<refs([3,1]).indexOf('demo0001:1'))
demo.goals[0].target='<img onerror="oops">'
demo.points[0].watch='<svg onload="oops">'
draw();assert(!view().includes('="oops"'))
`,ctx)
console.log('PASS: empty and populated tabs, beginner examples, missing media, groups, decisions, slow replay and escaping')
