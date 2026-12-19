'use strict'
const $=id=>document.getElementById(id),E=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const labels=['失误分析','集锦候选','进步趋势','对手档案','训练目标'],hashes=['review','clips','progress','opponents','goals']
const paths=['M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6M6 12h12','M3 8l17-5 1 5H3v13h18V8M9 6l3 3m3-5 3 3','M1 12h6l3-9 4 18 3-9h6','M3 21c0-11 13-11 13 0m-3-14a4 4 0 1 1-8 0 4 4 0 1 1 8 0m3-4q7 4 0 8m1 2q5 2 5 8','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0m-5 0a5 5 0 1 1-10 0 5 5 0 1 1 10 0M11 12h2']
const btn=(action,value,title,cls='')=>'<button class="'+cls+'" data-'+action+'="'+E(value)+'">'+E(title)+'</button>'
const link=(uri,text)=>/^https:\/\//.test(uri)?'<a target="_blank" rel="noreferrer" class="resource" href="'+E(uri)+'">'+E(text)+'</a>':''
const seconds=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const media=u=>/^media\/[\w-]+\/[\w-]+\.(jpg|mp4)$/.test(u||'')?u:''
const download=(u,t)=>media(u)?'<a download href="'+media(u)+'">'+E(t)+'</a>':''
let all=[],current,tab=Math.max(0,hashes.indexOf(location.hash.slice(1))),cross=false,kind='全部',side='全部',outcome='全部',selected,queue=[],pos=0,marks={}
const key='rally-v1:'+location.pathname
try{marks=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(marks))}catch{$('flash').textContent='本机无法保存，请复制改判并交给助手。'}}
const nickname=m=>marks['name:'+m.match]??m.opponent??''
function points(m){
 return m.points.filter(p=>!p.skip).map(p=>{
 const k=m.match+':'+p.id,w=marks['w:'+k],change=w&&w!==p.winner
 return {...p,k,m,pick:marks['p:'+k]??!!p.pick,winner:w||p.winner,source:w?'本人确认':p.source,cause:change?'待定':p.cause,conflict:w?false:p.conflict}
 })
}
const pool=()=>all.flatMap(points)
const known=p=>!p.conflict&&p.winner!=='待定'&&['录像','本人确认'].includes(p.source)
const result=p=>!known(p)?'胜负待核':p.winner+'得分'
const badge=p=>'<span class="badge w'+(known(p)?p.winner==='我'?1:2:0)+'">'+result(p)+'</span>'
const photo=p=>'<button class=photo data-play="'+p.k+'">'+(media(p.cover)?'<img loading=lazy alt="" src="'+media(p.cover)+'">':'回合 '+p.id)+'<small>▶ '+E(p.m.date.slice(5))+' · '+seconds(p.start)+'</small></button>'
const refs=ids=>'<div class=pair>'+points(current).filter(p=>ids?.includes(p.id)).map(photo).join('')+'</div>'
const summary=p=>'<p>'+E(p.evidence)+'</p><small>可能的意图</small><p>'+E(p.intent||'画面不足')+'</p><b>'+E(p.next||'')+'</b>'
function popup(html){$('inside').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>{$('inside').innerHTML='';queue=[]}
function player(){
 const p=queue[pos];if(!p)return
 popup('<h2>'+seconds(p.start)+' · '+E(p.title||p.cause)+'</h2>'+badge(p)+'　<small>'+E(p.source)+' · 精彩方 '+E(p.side||'待定')+'</small>'+(media(p.clip)?'<div class=screening><video id=film playsinline controls autoplay src="'+media(p.clip)+'"></video></div><div class=tools>'+btn('step',-1,'上一帧')+btn('step',1,'下一帧')+btn('slow',1,'¼ 速')+download(p.clip,'下载单球')+'</div>':'<p>当前仅有时间定位，请回原片核对。</p>')+summary(p)+'<p>'+E(p.feet)+'</p><div class=tools>'+btn('pick',p.k,p.pick?'已选 ✓':'加入集锦')+['我','对手','待定'].map(x=>btn('win',x,x==='待定'?'胜负待核':x+'得分')).join('')+'</div>'+(queue.length>1?'<p>'+btn('skip',-1,'上一个')+' '+(pos+1)+' / '+queue.length+' '+btn('skip',1,'下一个')+'</p>':''))
 if($('film'))$('film').onended=()=>{if(pos+1<queue.length){pos++;player()}}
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
const cls=p=>known(p)&&p.film&&p.cause==='我非受迫'?0:known(p)&&p.film&&p.cause==='我受迫'?1:2
function review(a){
 const b=a.filter(p=>p.appUE||['我非受迫','我受迫'].includes(p.cause)||!known(p)||p.cause==='待定')
 const buckets=['非受迫','受迫','待核'].map((t,i)=>b.filter(p=>cls(p)===i&&!(i===2&&known(p)&&p.film&&p.cause!=='待定')))
 const counts=buckets.map(x=>x.length),total=counts.reduce((x,y)=>x+y,0)
 const app=a.filter(p=>p.appUE),group=groups(a)
 const p=a.find(x=>x.id===selected)||b[0]||a[0]
 const bar='<div class=distribution>'+counts.map((n,i)=>'<i class=m'+i+' style="width:'+100*n/(total||1)+'%"></i>').join('')+'</div>'
 return '<div class=dashboard><article class=card><div class=line><h2>失误复核</h2><small>已判 '+a.filter(known).length+' / '+a.length+' 分</small></div><div class=numbers>'+counts.map((n,i)=>'<button class="metric m'+i+'" data-group="'+i+'"><b>'+n+'</b><span>'+['非受迫','受迫','待核'][i]+'</span></button>').join('')+'</div>'+bar+'<small>双误 '+a.filter(p=>known(p)&&p.film&&p.cause==='我双误').length+' · 待核包含胜负或原因未明</small>'+(app.length?'<p>'+btn('group',3,'原标失误 '+app.length+' · 确认 '+app.filter(p=>cls(p)===0).length)+'</p>':'')+'<h4 class=band>按时间查看</h4><div class="dots times">'+b.map(x=>btn('at',x.id,seconds(x.start),'m'+cls(x)+(p===x?' picked':''))).join('')+'</div>'+btn('group',4,'全部回合')+'<p>'+E(current.coverage)+'</p></article><article class=card>'+(p?'<div class=line><h3>'+E(p.title||p.cause)+'</h3>'+badge(p)+'</div><div class=band>'+photo(p)+'</div>'+summary(p):'还没有逐分记录')+'</article></div><section class=focus><div><small>下次先练</small><h3>'+E(current.focus||'等待更多录像')+'</h3></div>'+btn('tab',4,'查看练法')+'</section><article class=card><h2>哪些球吃亏</h2><p>赢分 / 已判分 · 同一分可能包含多种线路</p>'+[...group].map(([k,ps])=>{const n=ps.filter(x=>x.winner==='我').length;return '<div class=group>'+btn('tag',k,k)+'<progress value="'+n+'" max="'+ps.length+'"></progress><small>'+n+'/'+ps.length+'</small></div>'}).join('')+'</article>'
}
const filters=(type,opts,val)=>'<div class=filters2>'+opts.map(x=>btn(type,x,x,val===x?'selected':'')).join('')+'</div>'
function gallery(){
 const a=(cross?pool():points(current)).filter(p=>p.highlight||p.pick||p.practice)
 const b=a.filter(p=>(side==='全部'||p.side===side)&&(kind==='我的选择'?p.pick:kind==='精选八球'?p.m.top?.includes(p.id):kind==='练习对照'?p.practice:p.highlight))
 const c=b.filter(p=>outcome==='全部'||result(p)===outcome)
 const n=a.filter(x=>x.pick).length
 return '<article class="card controls"><div class=line><h2>集锦候选 · '+c.length+'</h2>'+btn('cross',1,cross?'查看本场':'跨场查看')+'</div>'+filters('outcome',['全部','我得分','对手得分','胜负待核'],outcome)+filters('kind',['全部','我的选择','精选八球','练习对照'],kind)+'<div class=tools>精彩方 '+['全部','我','对手','双方'].map(x=>btn('side',x,x,side===x?'chosen':'')).join('')+download(current.reel,'本场精选合集')+'</div></article><div class=gallery>'+c.map(p=>'<article class=tile>'+photo(p)+'<div class=caption><div class=line>'+badge(p)+'<small>'+E(p.source)+'</small></div><h4>'+E(p.highlight||p.title||'自选回合')+'</h4><div class=line><small>精彩方 · '+E(p.side||'待定')+'</small>'+btn('pick',p.k,p.pick?'已选 ✓':'＋ 选入',p.pick?'chosen pick':'pick')+'</div></div></article>').join('')+'</div>'+(c.length?'':'<p>这个筛选条件下没有候选。</p>')+(n?'<div class=dock>'+btn('playlist',1,'播放我的选择 · '+n,'primary')+'</div>':'')
}
function finding(x){return '<article class=card><small>'+E(x.tag)+'</small><h3>'+E(x.title)+'</h3><p>'+E(x.text)+'</p>'+refs(x.ids)+(x.links||[]).map(l=>link(l.url,l.title)).join('')+'</article>'}
function draw(){
 $('nav').innerHTML=labels.map((x,i)=>'<button data-tab="'+i+'" '+(tab===i?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="'+paths[i]+'"/></svg>'+x+'</button>').join('')
 if(!current){$('meta').innerHTML='<div class=overview><div><span class=eyebrow>单打复盘</span><h1>我的球场记录</h1></div></div>'
 $('view').innerHTML='<article class="card empty"><h2>'+['从第一段录像开始','选出想回看的球','用两段录像看变化','记住上次交手','一次只练一个重点'][tab]+'</h2><p>'+['在原对话发送比赛链接或录像，说明你是哪一位。助手看过画面后，失误和得分都会标明时间。','精彩方和得分方会分开标记。可自选并连播。','有可比画面后，再看体能、战术、心理和技术变化。','给对手取个昵称，下次交手就能找到过去的记录。','根据比赛中反复出现的问题，找到练法和检验办法。'][tab]+'</p>'+btn('guide',1,'如何导入录像','primary')+'</article>';return}
 const m=current,a=points(m)
 $('meta').innerHTML='<div class=overview><div><div class="line left"><span class=eyebrow>单打复盘</span>'+btn('tab',3,nickname(m)||'标记对手','rival')+'</div><h1>'+E(m.score||'比分待核')+'</h1></div><div class=matchmenu><select id=match aria-label="比赛日期">'+all.map(x=>'<option value="'+x.match+'" '+(m===x?'selected':'')+'>'+E(x.date+' '+nickname(x))+'</option>').join('')+'</select></div></div>'
 $('match').onchange=e=>change(e.target.value)
 const blocks=x=>!x.length?'<article class=card>还没有足够的录像证据，暂不下结论。</article>':'<div class=blocks>'+x.map(finding).join('')+'</div>'
 $('view').innerHTML=[()=>review(a),gallery,()=>blocks(['体能','战术','心理','技术'].map(tag=>m.progress?.find(x=>x.tag===tag)||{tag,title:'尚无可比片段'}))+'<article class=card><h2>近期比赛 · 已核非受迫 / 已判分</h2>'+all.map(x=>{const ps=points(x);return '<p>'+btn('match',x.match,x.date)+'　'+ps.filter(p=>cls(p)===0).length+' / '+ps.filter(known).length+'　'+E(x.coverage)+'</p>'}).join('')+'</article>',()=>'<article class="card band"><h2>对手档案</h2><div class=tagging><input aria-label="昵称" maxlength=36 id=nick placeholder="输入昵称" value="'+E(nickname(m))+'">'+btn('name',1,'保存','primary')+'</div><small>同昵称归档</small><div class=archive>'+all.filter(x=>nickname(m)&&nickname(m)===nickname(x)).map(x=>btn('match',x.match,x.date)).join('')+'</div></article>'+blocks(m.tactics||[]),()=>blocks(m.goals||[])][tab]()
}
function reset(){kind=side=outcome='全部';cross=false;selected=null}
function change(id){current=all.find(x=>x.match===id);reset();$('modal').close();draw()}
function guide(){popup('<h2>导入比赛</h2><p>回到建立此看板的 ChatGPT 对话，发送 SwingVision、可访问的视频链接或直接上传网球录像。说明你开场的位置或衣服颜色。</p><p>可以附比分、对手昵称及统计截图。助手完成复核后，在这里刷新。本页不收取账号密码，也不会在后台自动分析。</p>')}
$('add').onclick=guide
$('history').onclick=()=>popup('<h2>历史记录</h2>'+ (all.map(m=>btn('match',m.match,m.date+'　'+nickname(m)+'　'+(m.score||'待核'),'historic')).join('')||'还没有比赛'))
$('sync').onclick=async()=>{const data=JSON.stringify(marks);try{await navigator.clipboard.writeText(data);$('flash').textContent='已复制，请粘贴给原对话中的助手。'}catch{popup('<p id=memo>'+E(data)+'</p>')}}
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
 }else if(d.step||d.slow){
 const v=$('film');if(d.step){v.pause();const [n,b]=String(queue[pos].m.fps||'30/1').split('/');v.currentTime+=Number(d.step)*(Number(b)||1)/(Number(n)||30)}else{v.playbackRate=.25;v.play()}return
 }else if(d.skip){pos=(pos+Number(d.skip)+queue.length)%queue.length;return player()}
 else if(d.group||d.play||d.tag||d.playlist){
 const a=points(current)
 queue=d.play?pool().filter(x=>x.k===d.play):d.playlist?(cross?pool():a).filter(x=>x.pick):d.tag?groups(a).get(d.tag):a.filter(x=>d.group==='4'||(d.group==='3'?x.appUE:cls(x)===+d.group&&(+d.group!==2||!known(x)||x.cause==='待定'||!x.film)))
 pos=0;return queue.length?player():popup('<p>没有对应的回合。</p>')
 }else return
 draw()
})
fetch('matches.json',{cache:'no-store'}).then(r=>r.json()).then(x=>{all=x;current=x[0];draw()}).catch(()=>$('view').textContent='比赛数据读取失败，请让助手检查后重新发布。')
