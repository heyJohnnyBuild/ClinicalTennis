const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert')
let html=fs.readFileSync(__dirname+'/../assets/desk.js','utf8').split("fetch('matches.json'")[0]
let els={},ctx={assert,document:{getElementById:id=>els[id]??={close(){},showModal(){}},addEventListener(){}},localStorage:{getItem:()=>null},location:{hash:'',pathname:'/'}}
vm.runInNewContext(html+`
for(tab=0;tab<5;tab++){draw();assert($('view').innerHTML.includes('如何导入录像'))}
let m={match:'fixture1',date:'2026-12-01',coverage:'已核',points:[{id:1,start:0,winner:'对手',cause:'我非受迫',source:'录像',film:true,shots:8,highlight:'穿越',side:'对手',evidence:'<img onerror="bad">'}]}
all=[m];current=m;
for(tab=0;tab<5;tab++){draw();assert($('view').innerHTML.length>30);assert(!$('view').innerHTML.includes('onerror="bad"'))}
tab=1;draw();assert($('view').innerHTML.includes('对手得分'))
marks['w:fixture1:1']='我';draw();assert($('view').innerHTML.includes('w1">我得分'));assert(points(m)[0].cause==='待定')
`,ctx)
console.log("5 empty and populated tabs, override PASS")
