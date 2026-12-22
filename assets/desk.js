'use strict'
const $=id=>document.getElementById(id),E=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const labels=['看这场','好球回放','有变化吗','看对手','怎么练'],hashes=['review','clips','progress','opponents','goals']
const paths=['M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6M6 12h12','M3 8l17-5 1 5H3v13h18V8M9 6l3 3m3-5 3 3','M1 12h6l3-9 4 18 3-9h6','M3 21c0-11 13-11 13 0m-3-14a4 4 0 1 1-8 0 4 4 0 1 1 8 0m3-4q7 4 0 8m1 2q5 2 5 8','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0m-5 0a5 5 0 1 1-10 0 5 5 0 1 1 10 0M11 12h2']
const btn=(action,value,title,cls='')=>'<button class="'+cls+'" data-'+action+'="'+E(value)+'">'+E(title)+'</button>'
const link=(uri,text)=>/^https:\/\//.test(uri)?'<a target="_blank" rel="noreferrer" class="resource" href="'+E(uri)+'">'+E(text)+'</a>':''
const seconds=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const media=u=>/^media\/[\w-]+\/[\w-]+\.(jpg|mp4)$/.test(u||'')?u:''
const download=(u,t)=>media(u)?'<a download href="'+media(u)+'">'+E(t)+'</a>':''
let all=[],current,tab=Math.max(0,hashes.indexOf(location.hash.slice(1))),cross=false,kind='全部',side='全部',outcome='全部',selected,queue=[],pos=0,marks={}
const key='rally-v1:'+location.pathname
try{marks=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(marks))}catch{$('flash').textContent='本机无法保存，请点「复制我的修改」，发回原来的聊天。'}}
const nickname=m=>marks['name:'+m.match]??m.opponent??''
function points(m){
 return m.points.filter(p=>!p.skip).map(p=>{
 const k=m.match+':'+p.id,w=marks['w:'+k],change=w&&w!==p.winner
 return {...p,k,m,pick:marks['p:'+k]??!!p.pick,winner:w||p.winner,source:w?'本人确认':p.source,cause:change?'待定':p.cause,conflict:w?false:p.conflict}
 })
}
const pool=()=>all.flatMap(points)
const known=p=>!p.conflict&&p.winner!=='待定'&&['录像','本人确认'].includes(p.source)
// Keep the evidence and old point labels intact. Translate only known display values.
const words=new Map(Object.entries({
 我非受迫:'有机会打好，却打丢了',我受迫:'被逼得很难接',我双误:'两次发球都没进',我制胜:'我这一拍直接得分',
 对手非受迫:'对手有机会打好，却打丢了',对手受迫:'对手被逼得很难接',对手双误:'对手两次发球都没进',对手制胜:'对手这一拍直接得分',
 待定:'还说不准',待核:'还要看录像',推算:'按前后比分推测',录像:'从录像看',本人确认:'你已确认',
 体能:'跑得动吗',战术:'往哪儿打',心理:'紧张时有什么变化',技术:'动作有什么变化',发接:'谁先发球',
 接发:'接对手的发球',发球:'自己发球',来球:'对手怎么打',回球:'我怎么打',阶段:'比赛打到哪儿了',环节:'当时在做什么',关键分:'这分有多关键',
 反斜线:'绕到另一侧斜着打',斜线:'斜着打',直线:'沿边线打',中路:'往中间打',深区:'靠近底线',高压:'从头顶往下扣',截击:'球还没落地就拦回去',挑高:'把球打高',前场:'靠近球网',防守:'追着救球'
}))
const say=x=>words.get(x)??x
const title=p=>say(p.title||p.cause)
const result=p=>!known(p)?'谁赢还不确定':p.winner+'得分'
const badge=p=>'<span class="badge w'+(known(p)?p.winner==='我'?1:2:0)+'">'+result(p)+'</span>'
const when=p=>moment(p)?seconds(p.time)+'.'+String(Math.floor(p.time*100+1e-6)%100).padStart(2,'0'):seconds(p.start)
const moment=p=>Number.isFinite(p.time)&&p.time>=p.start&&p.time<=p.end
const cue=p=>p.watch||p.feet||''
function photo(p){
 const clip=media(p.clip),image=media(p.cover)
 const action=clip?'▶ 看这球':image?'看大图':'看记录'
 const text=action+' · '+when(p)
 const label=text+' '+title(p)
 if(!image&&!clip)return btn('play',p.k,text,'noteOnly')
 return '<button class=photo aria-label="'+E(label)+'" data-play="'+E(p.k)+'">'+
   (image?'<img loading=lazy alt="" src="'+image+'">':'第 '+E(p.id)+' 球')+
   '<small>'+text+'</small></button>'
}
function refs(ids,m=current){
 const byId=new Map(points(m).map(p=>[p.id,p]))
 const list=(ids||[]).map(id=>byId.get(id)).filter(Boolean)
 if(!list.length)return ''
 return '<div class="examples'+(list.length===1?' single':'')+'">'+list.map(p=>
   '<figure>'+photo(p)+'<figcaption><strong>'+E(title(p))+'</strong>'+
   '<p>'+E(cue(p)||p.evidence)+'</p></figcaption></figure>').join('')+'</div>'
}
function summary(p){
 return '<p>'+E(p.evidence)+'</p>'+
  (p.next?'<div class=try><b>下次试试</b><p>'+E(p.next)+'</p></div>':'')+
  (p.intent?'<details><summary>当时可能怎么想的？</summary><p>'+E(p.intent)+'</p></details>':'')
}
function popup(html){$('inside').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>{$('inside').innerHTML='';queue=[]}
function player(){
 const p=queue[pos];if(!p)return
 const clip=media(p.clip),image=media(p.cover)
 const video='<div class=screening><video id=film playsinline controls autoplay aria-label="'+E(title(p))+'" src="'+clip+'"></video></div>'+
   '<div class="tools replay">'+(moment(p)?btn('replay','freeze','停在 '+when(p))+btn('replay','slow','慢看这一拍'):'')+
   btn('replay','normal','从头正常放')+btn('step',-1,'退一格')+btn('step',1,'进一格')+btn('replay','quarter','四分之一速')+download(clip,'下载这球')+'</div>'
 const still=(image?'<img class=still alt="'+E(title(p))+'" src="'+image+'">':'')+
   '<p>'+(image?'这里有照片。':'这里没有图片或视频。')+'看完整动作，请到原录像 '+seconds(p.start)+' 附近。</p>'
 popup('<h2>'+E(title(p))+'</h2>'+badge(p)+'　<small>'+E(say(p.source))+' · 原片 '+when(p)+(p.side?' · 好球来自'+E(p.side):'')+'</small>'+
   (cue(p)?'<p class=cue>'+E(cue(p))+'</p>':'')+(clip?video:still)+summary(p)+
   (p.watch&&p.feet?'<p>'+E(p.feet)+'</p>':'')+
   '<div class=tools>'+btn('pick',p.k,p.pick?'已选 ✓':'加入集锦')+
   ['我','对手','待定'].map(x=>btn('win',x,x==='待定'?'谁赢还不确定':x+'得分')).join('')+'</div>'+
   (queue.length>1?'<p>'+btn('skip',-1,'上一球')+' '+(pos+1)+' / '+queue.length+' '+btn('skip',1,'下一球')+'</p>':''))
 $('modal').scrollTop=0
 if(clip)$('film').onended=()=>{if(pos+1<queue.length){pos++;player()}}
}
function replay(v,p,mode,step){
 // The point's time is on the original recording. This player starts at p.start.
 const t=moment(p)?p.time-p.start:0
 const [n,b]=String(p.m.fps||'30/1').split('/')
 const frame=(Number(b)||1)/(Number(n)||30)
 const last=Number.isFinite(v.duration)?Math.max(0,v.duration-frame/2):p.end-p.start
 const seek=s=>{v.currentTime=Math.max(0,Math.min(s,last))}
 if(step||mode==='freeze'){v.pause();seek(step?v.currentTime+Number(step)*frame:t);return}
 if(mode==='slow')seek(t-1)
 if(mode==='normal')seek(0)
 v.playbackRate=mode==='normal'?1:.25
 v.play()
}
function groups(a){
 const g=new Map()
 for(const p of a.filter(known)){
  const keys=new Set()
  if(p.shots>0&&!p.cause.endsWith('双误'))keys.add(p.shots<=2?'1–2 拍':p.shots<=4?'3–4 拍':p.shots<=8?'5–8 拍':'9 拍以上')
  for(const k of ['来球','回球','发接','阶段','环节','关键分'])for(const t of p[k]||[])keys.add(k+' · '+t)
  for(const k of keys){if(!g.has(k))g.set(k,[]);g.get(k).push(p)}
 }
 return g
}
// A result can be confirmed even when the reason is unclear. Other known
// outcomes (including double faults) belong in none of the three lists.
function cls(p){
 if(!known(p)||!p.film||!p.cause||p.cause==='待定')return 2
 if(p.cause==='我非受迫')return 0
 if(p.cause==='我受迫')return 1
 return -1
}
const isDouble=p=>known(p)&&p.film&&p.cause==='我双误'
const bucketNames=['能打却丢了','很难接回来','还说不准']
function lesson(a){
 const goal=current.goals?.[0]
 const ids=goal?.ids?.length?goal.ids.slice(0,2):a.filter(p=>p.practice&&p.film).slice(0,2).map(p=>p.id)
 const focus=current.focus||goal?.title
 if(!focus&&!ids.length)return ''
 return '<section class="card lesson"><div class="line"><div><small>这场先看这一件事</small><h2>'+
   E(focus||'看看这几球')+'</h2></div>'+(goal?btn('tab',4,'跟着练','primary'):'')+'</div>'+
   refs(ids)+'</section>'
}
function review(a){
 const b=a.filter(p=>cls(p)>=0)
 const counts=bucketNames.map((_,i)=>b.filter(p=>cls(p)===i).length)
 const app=a.filter(p=>p.appUE),group=groups(a)
 const doubles=a.filter(isDouble).length
 const p=a.find(x=>x.id===selected)||b[0]||a[0]
 const bar='<div class=distribution>'+counts.map((n,i)=>'<i class=m'+i+' style="width:'+100*n/(b.length||1)+'%"></i>').join('')+'</div>'
 const stats='<article class=card><h2>哪些球值得再看？</h2><p>共 '+a.length+' 分，有 '+a.filter(known).length+' 分知道谁赢了。</p>'+
   '<div class=numbers>'+counts.map((n,i)=>'<button class="metric m'+i+'" data-group="'+i+'"><b>'+n+'</b><span>'+bucketNames[i]+'</span></button>').join('')+'</div>'+bar+
   '<p>有时间、有地方挥拍却打丢，才算第一种。被对手逼得很难接，放在第二种。看不清谁赢或怎么结束的，都放在第三种。</p>'+
   btn('group',5,'两次发球都没进 · '+doubles+' 分')+
   (app.length?'<p>'+btn('group',3,'软件标了 '+app.length+' 分，其中 '+app.filter(p=>cls(p)===0).length+' 分确实能打却丢了')+'</p>':'')+
   '<h4 class=band>点时间看这一球</h4><div class="dots times">'+b.map(x=>btn('at',x.id,seconds(x.start),'m'+cls(x)+(p===x?' picked':''))).join('')+'</div>'+
   btn('group',4,'从第一球开始看')+'<p>'+E(current.coverage)+'</p></article>'
 const detail='<article class=card id=detail>'+(p?'<div class=line><h3>'+E(title(p))+'</h3>'+badge(p)+'</div>'+
   (cue(p)?'<p class=cue>'+E(cue(p))+'</p>':'')+photo(p)+summary(p):'这场还没有逐球记录。')+'</article>'
 const breakdown=group.size?'<article class=card><h2>哪些球赢得多？</h2><p>比如 2/5 表示这类球里，知道结果的有 5 分，你赢了 2 分。同一分可以出现在好几行里。</p>'+
   [...group].map(([k,ps])=>{const n=ps.filter(x=>x.winner==='我').length;return '<div class=group>'+btn('tag',k,k.split(' · ').map(say).join(' · '))+'<progress aria-label="赢了几分" value="'+n+'" max="'+ps.length+'"></progress><small>'+n+'/'+ps.length+'</small></div>'}).join('')+'</article>':''
 return lesson(a)+'<div class=dashboard>'+stats+detail+'</div>'+breakdown
}
const filters=(type,opts,val)=>'<div class=filters2>'+opts.map(x=>btn(type,x,x,val===x?'selected':'')).join('')+'</div>'
function gallery(){
 const a=(cross?pool():points(current)).filter(p=>p.highlight||p.pick||p.practice)
 const b=a.filter(p=>(side==='全部'||p.side===side)&&(kind==='我的选择'?p.pick:kind==='精选'?p.m.top?.includes(p.id):kind==='对着练'?p.practice:p.highlight))
 const c=b.filter(p=>outcome==='全部'||result(p)===outcome)
 const n=a.filter(x=>x.pick).length
 return '<article class="card controls"><div class=line><h2>好球回放 · '+c.length+'</h2>'+btn('cross',1,cross?'查看本场':'一起看几场')+'</div>'+filters('outcome',['全部','我得分','对手得分','谁赢还不确定'],outcome)+filters('kind',['全部','我的选择','精选','对着练'],kind)+'<div class=tools>谁打得好 '+['全部','我','对手','双方'].map(x=>btn('side',x,x,side===x?'chosen':'')).join('')+download(current.reel,'本场精选合集')+'</div></article><div class=gallery>'+c.map(p=>'<article class=tile>'+photo(p)+'<div class=caption>'+ (cross?'<small>'+E(p.m.date)+'</small>':'')+'<div class=line>'+badge(p)+'<small>'+E(say(p.source))+'</small></div><h4>'+E(say(p.highlight||p.title||'我选的球'))+'</h4><div class=line><small>打得漂亮的是'+E(say(p.side||'待定'))+'</small>'+btn('pick',p.k,p.pick?'已选 ✓':'＋ 选入',p.pick?'chosen pick':'pick')+'</div></div></article>').join('')+'</div>'+(c.length?'':'<p>这里还没有符合条件的球。</p>')+(n?'<div class=dock>'+btn('playlist',1,'播放我的选择 · '+n,'primary')+'</div>':'')
}
function finding(x){
 const diagram=x.diagram==='low-ball'?'<img class=diagram alt="从侧面看，球比网顶低，先向前上方托才有空间过网。示意图，实际球路看录像。" src="low-ball.svg">':''
 const steps=x.steps?.length?'<ol class=steps>'+x.steps.map(s=>'<li>'+E(s)+'</li>').join('')+'</ol>':''
 const target=x.target?'<div class=try><b>怎样算练到了？</b><p>'+E(x.target)+'</p></div>':''
 return '<article class=card><small>'+E(say(x.tag))+'</small><h3>'+E(x.title)+'</h3>'+
  (x.text?'<p>'+E(x.text)+'</p>':'')+diagram+steps+target+refs(x.ids)+
  (x.links||[]).map(l=>link(l.url,l.title)).join('')+'</article>'
}
function progress(){
 const cards=['技术','战术','体能','心理'].map(tag=>current.progress?.find(x=>x.tag===tag)).filter(Boolean)
 return (cards.length?'<div class=blocks>'+cards.map(finding).join('')+'</div>':'<p>再攒一些相似的球，就能前后对着看了。</p>')+
  '<article class=card><h2>有机会打好却丢了几分？</h2><p>后面的数字是这场知道谁赢的总分数。只看了几段的比赛，不能和整场直接比。</p>'+
  all.map(x=>{const ps=points(x);return '<p>'+btn('match',x.match,x.date)+'　'+ps.filter(p=>cls(p)===0).length+' / '+ps.filter(known).length+'　'+E(x.coverage)+'</p>'}).join('')+'</article>'
}
function draw(){
 $('nav').innerHTML=labels.map((x,i)=>'<button data-tab="'+i+'" '+(tab===i?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="'+paths[i]+'"/></svg>'+x+'</button>').join('')
 if(!current){$('meta').innerHTML='<div class=overview><div><span class=eyebrow>单打记录</span><h1>我的球场记录</h1></div></div>'
 $('view').innerHTML='<article class="card empty"><h2>'+['从第一段录像开始','选出想回看的球','用两段录像看变化','记住上次交手','一次只练一个重点'][tab]+'</h2><p>'+['把录像发到原来的聊天里，再说一句「开场穿白衣服的是我」。看完后就能在这里点开具体的一球。','谁打得漂亮，谁赢了这分，分开看。选几球就能接着放。','把两次相似的球放在一起，看你哪里做得比以前好。','给对手取个昵称，下次交手就能找到过去的记录。','这次只练一件事。看一球，跟着做，再数数有几球做到了。'][tab]+'</p>'+btn('guide',1,'如何导入录像','primary')+'</article>';return}
 const m=current,a=points(m)
 $('meta').innerHTML='<div class=overview><div><div class="line left"><span class=eyebrow>单打记录</span>'+btn('tab',3,nickname(m)||'给对手起名','rival')+'</div><h1>'+E(m.score||'比分还没确认')+'</h1></div><div class=matchmenu><select id=match aria-label="比赛日期">'+all.map(x=>'<option value="'+x.match+'" '+(m===x?'selected':'')+'>'+E(x.date+' '+nickname(x))+'</option>').join('')+'</select></div></div>'
 $('match').onchange=e=>change(e.target.value)
 const blocks=x=>!x.length?'<article class=card>还没看清对手常怎么打，等多看几球再说。</article>':'<div class=blocks>'+x.map(finding).join('')+'</div>'
 $('view').innerHTML=[()=>review(a),gallery,progress,()=>'<article class="card band"><h2>上次怎么打的？</h2><div class=tagging><input aria-label="昵称" maxlength=36 id=nick placeholder="输入昵称" value="'+E(nickname(m))+'">'+btn('name',1,'保存','primary')+'</div><small>点日期看和这位球友的比赛。同名的记录会放在一起。</small><div class=archive>'+all.filter(x=>nickname(m)&&nickname(m)===nickname(x)).map(x=>btn('match',x.match,x.date)).join('')+'</div></article>'+blocks(m.tactics||[]),()=>m.goals?.length?'<div class=lessons>'+m.goals.map(finding).join('')+'</div>':'<article class=card>等看清哪种球反复让你吃亏，再选一件事练。</article>'][tab]()
}
function reset(){kind=side=outcome='全部';cross=false;selected=null}
function change(id){current=all.find(x=>x.match===id);reset();$('modal').close();draw()}
function guide(){popup('<h2>导入比赛</h2><p>回到原来的聊天里，发 SwingVision 链接或上传录像。告诉我你在画面哪一边，或者穿什么颜色。</p><p>知道比分和对手昵称也可以一起发。等收到更新完成的消息，再刷新这里。不用发密码。</p>')}
$('add').onclick=guide
$('history').onclick=()=>popup('<h2>历史记录</h2>'+ (all.map(m=>btn('match',m.match,m.date+'　'+nickname(m)+'　'+(m.score||'比分还没确认'),'historic')).join('')||'还没有比赛'))
$('sync').onclick=async()=>{const data=JSON.stringify(marks);try{await navigator.clipboard.writeText(data);$('flash').textContent='已复制，请粘贴到原来的聊天里。'}catch{popup('<p id=memo>'+E(data)+'</p>')}}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return
 const d=el.dataset
 if(d.guide)return guide()
 if(d.tab){tab=+d.tab;reset();location.hash=hashes[tab]}
 else if(d.match)return change(d.match)
 else if(d.at)selected=+d.at
 else if(d.name){marks['name:'+current.match]=$('nick').value.trim();save()}
 else if(d.kind)kind=d.kind
 else if(d.side)side=d.side
 else if(d.outcome)outcome=d.outcome
 else if(d.cross){cross=!cross;kind=side=outcome='全部'}
 else if(d.pick||d.win){
 const p=d.pick?pool().find(x=>x.k===d.pick):queue[pos]
 if(d.pick)marks['p:'+p.k]=!p.pick
 if(d.win)marks['w:'+p.k]=d.win
 save();draw()
 if($('modal').open){queue=queue.map(q=>points(q.m).find(x=>x.id===q.id));player()}
 return
 }else if(d.step||d.replay){
 return replay($('film'),queue[pos],d.replay,d.step)
 }else if(d.skip){pos=(pos+Number(d.skip)+queue.length)%queue.length;return player()}
 else if(d.group||d.play||d.tag||d.playlist){
 const a=points(current)
 if(d.play)queue=pool().filter(x=>x.k===d.play)
 else if(d.playlist)queue=(cross?pool():a).filter(x=>x.pick)
 else if(d.tag)queue=groups(a).get(d.tag)||[]
 else if(d.group==='4')queue=a
 else if(d.group==='3')queue=a.filter(x=>x.appUE)
 else if(d.group==='5')queue=a.filter(isDouble)
 else queue=a.filter(x=>cls(x)===Number(d.group))
 pos=0;return queue.length?player():popup('<p>这里还没有球。</p>')
 }else return
 draw()
 if(d.at)$('detail')?.scrollIntoView?.({block:'nearest'})
 if(d.tab)$('nav')?.scrollIntoView?.({block:'start'})
})
if(typeof window!=='undefined')window.addEventListener('hashchange',()=>{
 const index=hashes.indexOf(location.hash.slice(1))
 if(index>=0&&index!==tab){tab=index;reset();$('modal').close();draw()}
})
fetch('matches.json',{cache:'no-store'}).then(r=>r.json()).then(x=>{all=x;current=x[0];draw()}).catch(()=>$('view').textContent='比赛没打开。请刷新再试，还是打不开就回到原来的聊天里告诉我。')
